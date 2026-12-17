import { getStore } from "@netlify/blobs"
import { AsyncLocalStorage } from "node:async_hooks"

// Bộ nhớ đọc theo TỪNG lượt chạy (1 request hoặc 1 nhịp hẹn giờ): cùng 1 key chỉ hỏi Durable Object 1 lần, các lần sau lấy bản trong lượt.
// 05/12/2026: mỗi nhịp 5 phút hỏi DO vài chục lần lẻ → ~20 nghìn lượt gọi/ngày, đủ làm cạn hạn mức 1 triệu/tháng của gói Paid.
// Phạm vi chỉ trong 1 lượt chạy nên không có chuyện máy này thấy dữ liệu cũ của máy khác. Luôn trả bản sao để code sửa object không làm bẩn bộ nhớ.
const readCache = new AsyncLocalStorage<Map<string, any>>()
export const withReadCache = <T,>(fn: () => Promise<T>): Promise<T> => readCache.run(new Map(), fn)
export const reqCache = () => readCache.getStore()
const copy = (v: any) => (v === undefined || v === null ? v : structuredClone(v))

export const envGet = (name: string): string | undefined =>
  (globalThis as any).__CF_ENV?.[name] ??
  (globalThis as any).Netlify?.env?.get?.(name) ??
  (typeof process !== "undefined" ? process.env?.[name] : undefined)

// Key phụ: hết quota KV thì bỏ qua (app vẫn chạy), không làm sập request
const SOFT_CACHE_KEYS = new Set(["snapshot", "session", "oui", "usage", "devices", "log"])
const isSoft = (k: string) => SOFT_CACHE_KEYS.has(k) || k.startsWith("seen-")
// KV báo vượt giới hạn theo 2 kiểu: "429 Too Many Requests" (ghi 1 key quá nhanh) và "limit exceeded for the day" (hết quota ngày gói Free)
export const isKvLimit = (e: any) => /429|limit exceeded/i.test(String(e?.message || e))

// Ghi KV; nếu hết quota ngày (gói Free 1.000 lần ghi) → lưu tạm sang Cache API để app vẫn chạy
async function safeKvPut(kv: any, key: string, val: string, opts?: any) {
  try {
    await kv.put(key, val, opts)
    if (!isSoft(key)) await cacheDel(FB(key)) // KV ghi lại được → bỏ bản tạm
  } catch (e: any) {
    if (!isKvLimit(e)) throw e
    if (isSoft(key)) return console.warn(`KV hết quota, bỏ qua key phụ "${key}"`)
    console.warn(`KV hết quota, lưu tạm "${key}" vào Cache API`)
    await cachePutRaw(FB(key), val, 2 * 86400)
  }
}
const FB = (k: string) => `kvfb:${k}`

export const store = () => {
  const kv = (globalThis as any).__CF_KV
  if (kv) {
    return {
      get: async (key: string, opts?: { type?: string }) => {
        if (!isSoft(key)) {
          const t = await cacheGet<any>(FB(key))
          if (t !== null) return opts?.type === "json" ? t : JSON.stringify(t)
        }
        return kv.get(key, opts?.type === "json" ? "json" : "text")
      },
      setJSON: (key: string, v: any, opts?: { metadata?: any }) =>
        safeKvPut(kv, key, JSON.stringify(v), opts?.metadata ? { metadata: opts.metadata } : undefined),
      getMetadata: async (key: string) => {
        const r = await kv.getWithMetadata(key, "text")
        return r?.metadata != null ? { metadata: r.metadata } : null
      },
    } as any
  }
  return getStore({ name: "wifi-admin", consistency: "strong" })
}

// ---- Nơi lưu chính: Durable Object (1 bản duy nhất cho mọi thiết bị, gói Free 100.000 lần ghi/ngày) ----
// Trước 16/11/2026 dữ liệu nằm ở KV (gói Free chỉ 1.000 lần ghi/ngày, hết thì lưu tạm từng data center → mỗi máy thấy 1 kiểu).
// Lần đầu đọc 1 key chưa có trong Durable Object: lấy bản mới nhất từ KV/bản tạm rồi chép sang.
const DO = () => (globalThis as any).__CF_DO as { get(k: string): Promise<any>; put(k: string, v: any): Promise<void> } | undefined
type Counter = { n: number; start: number }
const DOX = () => (globalThis as any).__CF_DO as { bump(k: string, w: number): Promise<Counter>; peek(k: string, w: number): Promise<Counter>; clear(k: string): Promise<void> }
export const bump = (key: string, windowMs: number) => DOX().bump(key, windowMs)
export const peek = (key: string, windowMs: number) => DOX().peek(key, windowMs)
export const clearCount = (key: string) => DOX().clear(key)
type AuditDO = { auditAdd(rows: any[]): Promise<void>; auditList(limit: number, beforeId: number): Promise<any[]> }
type VerDO = { versions(k: string, withData?: boolean): Promise<any[]>; versionGet(id: number): Promise<{ k: string; value: any } | null>; del(k: string): Promise<void> }
export const listVersions = (key: string, withData = false) => ((globalThis as any).__CF_DO as VerDO).versions(key, withData)
export const getVersion = (id: number) => ((globalThis as any).__CF_DO as VerDO).versionGet(id)
export const delKey = (key: string) => (readCache.getStore()?.delete(key), ((globalThis as any).__CF_DO as VerDO).del(key))
export const auditAdd = async (rows: any[]) => void (await ((globalThis as any).__CF_DO as AuditDO | undefined)?.auditAdd(rows))
export const auditList = (limit: number, beforeId = 0) => ((globalThis as any).__CF_DO as AuditDO).auditList(limit, beforeId)
async function legacyGet<T>(key: string): Promise<T | null> {
  const kv = (globalThis as any).__CF_KV
  if (!kv) return null
  if (!isSoft(key)) {
    const t = await cacheGet<T>(FB(key))
    if (t !== null) return t
  }
  return ((await kv.get(key, "json")) as T) ?? null
}

export async function getJSON<T>(key: string, fb: T): Promise<T> {
  const d = DO()
  if (d) {
    const rc = readCache.getStore()
    if (rc?.has(key)) { const c = rc.get(key); return (c === undefined || c === null ? fb : copy(c)) as T }
    const v = await d.get(key)
    rc?.set(key, copy(v))
    if (v !== undefined && v !== null) return v as T
    const old = await legacyGet<T>(key).catch(() => null)
    if (old !== null) {
      await d.put(key, old)
      rc?.set(key, copy(old))
      return old
    }
    return fb
  }
  const kv = (globalThis as any).__CF_KV
  if (kv) {
    if (!isSoft(key)) {
      const t = await cacheGet<T>(FB(key))
      if (t !== null) return t
    }
    return (((await kv.get(key, "json")) as T) ?? fb) as T
  }
  return (((await store().get(key, { type: "json" })) as T) ?? fb) as T
}

export async function setJSON(key: string, v: any) {
  const d = DO()
  if (d) {
    const rc = readCache.getStore()
    // Trong lượt chạy đã biết giá trị hiện tại mà ghi lại y hệt: bỏ qua, khỏi tốn 1 lượt gọi Durable Object
    if (rc?.has(key) && JSON.stringify(rc.get(key)) === JSON.stringify(v)) return
    rc?.set(key, copy(v))
    return d.put(key, v)
  }
  const kv = (globalThis as any).__CF_KV
  if (kv) {
    await safeKvPut(kv, key, JSON.stringify(v))
    return
  }
  await store().setJSON(key, v)
}

// ---- Cache API của Cloudflare: lưu tạm miễn phí, không tính quota KV (mỗi data center 1 bản) ----
const CACHE_URL = (key: string) => `https://wifi-nha.cache/${encodeURIComponent(key)}`
export async function cacheGet<T>(key: string): Promise<T | null> {
  try {
    const c = (globalThis as any).caches?.default
    if (!c) return null
    const r = await c.match(CACHE_URL(key))
    return r ? ((await r.json()) as T) : null
  } catch {
    return null
  }
}
export async function cachePut(key: string, v: any, ttlSec = 900) {
  try {
    const c = (globalThis as any).caches?.default
    if (!c) return
    await c.put(CACHE_URL(key), new Response(JSON.stringify(v), { headers: { "Content-Type": "application/json", "Cache-Control": `max-age=${ttlSec}` } }))
  } catch {}
}
async function cachePutRaw(key: string, body: string, ttlSec: number) {
  try {
    const c = (globalThis as any).caches?.default
    if (c) await c.put(CACHE_URL(key), new Response(body, { headers: { "Content-Type": "application/json", "Cache-Control": `max-age=${ttlSec}` } }))
  } catch {}
}
async function cacheDel(key: string) {
  try {
    const c = (globalThis as any).caches?.default
    if (c) await c.delete(CACHE_URL(key))
  } catch {}
}
