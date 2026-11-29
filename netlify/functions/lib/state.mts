import { auditAdd, getJSON, setJSON } from "./store.mts"
import * as R from "./ruijie.mts"

export type Target = { kind: "device" | "person"; id: string }
export type Rule = {
  id: string
  type: "reboot" | "wifi" | "block" | "quota"
  name: string
  enabled: boolean
  days: number[] // 0=CN..6=T7, giờ VN
  at?: string
  gids?: number[]
  offAt?: string
  onAt?: string
  targets?: { gid: number; ssidIds: number[] }[]
  from?: string
  to?: string
  target?: Target
  minutes?: number // quota: số phút online/ngày
}
export type Temp = { key: string; label: string; macs: string[]; until: number; reason: string; by?: string; at?: number }
export type Person = { id: string; name: string; color: number }
export type State = { rules: Rule[]; temps: Temp[]; people: Person[]; lastTick?: number; lastSnap?: number }
export type Dev = {
  mac: string
  custom?: string
  owner?: string
  firstSeen: number
  lastSeen: number
  gid?: number
  floor?: string
  ssid?: string
  band?: string
  ip?: string
  alias?: string
  rawName?: string
  label?: string
  os?: string
  name?: string
  kind?: string
  vendor?: string
}
export type LogItem = { t: number; text: string; ok: boolean; by: string; role?: "admin" | "parent" | "system"; ip?: string; dev?: string; before?: string; after?: string }

export const loadState = async (): Promise<State> => {
  const s: any = await getJSON("state", {})
  return { rules: s.rules ?? [], temps: s.temps ?? [], people: s.people ?? [], lastTick: s.lastTick, lastSnap: s.lastSnap }
}
export const saveState = (s: State) => setJSON("state", s)

// Sửa state an toàn: luôn đọc bản mới nhất ngay trước khi ghi
export async function mutate<T>(fn: (s: State) => T | Promise<T>): Promise<T> {
  const s = await loadState()
  const r = await fn(s)
  await saveState(s)
  return r
}

export const loadDevices = () => getJSON<Record<string, Dev>>("devices", {})
// Tên tự đặt + chủ sở hữu: lưu riêng để không bị ghi đè bởi lần quét nền
export type Meta = Record<string, { custom?: string; owner?: string }>
export const loadMeta = () => getJSON<Meta>("meta", {})
export const saveMeta = (m: Meta) => setJSON("meta", m)
export const saveDevices = (d: Record<string, Dev>) => setJSON("devices", d)

export async function addLog(items: LogItem[]) {
  if (!items.length) return
  // Bản lưu vĩnh viễn, chỉ-thêm: lỗi ghi bản này không được làm hỏng việc chính
  await auditAdd(items).catch((e) => console.warn("audit lỗi", e?.message))
  const cur = await getJSON<LogItem[]>("log", [])
  await setJSON("log", [...items, ...cur].slice(0, 300))
}
export const getLog = () => getJSON<LogItem[]>("log", [])

// ---- Giờ Việt Nam (UTC+7, không DST) ----
export function vn(ms: number) {
  const d = new Date(ms + 7 * 3600_000)
  return {
    hm: `${String(d.getUTCHours()).padStart(2, "0")}:${String(d.getUTCMinutes()).padStart(2, "0")}`,
    dow: d.getUTCDay(),
    date: d.toISOString().slice(0, 10),
  }
}
// 00:00 ngày mai giờ VN, dạng epoch ms
export function nextMidnightVN(ms = Date.now()) {
  const d = new Date(ms + 7 * 3600_000)
  d.setUTCHours(24, 0, 0, 0)
  return d.getTime() - 7 * 3600_000
}

export function floorOf(name: string) {
  const n = name.toLowerCase()
  if (/tret|trệt|gf|ground/.test(n)) return { floor: "Tầng trệt", order: 0 }
  const m = n.match(/t(?:ầng|ang)?\s*(\d)/)
  if (m) return { floor: `Tầng ${m[1]}`, order: Number(m[1]) }
  return { floor: name, order: 9 }
}

// Danh sách MAC của 1 mục tiêu (thiết bị hoặc 1 người)
export function macsOf(t: Target, meta: Meta) {
  if (t.kind === "device") return [R.macKey(t.id)]
  return Object.entries(meta)
    .filter(([, m]) => m.owner === t.id)
    .map(([mac]) => mac)
}
// iPhone, Mac, Android đời mới dùng một địa chỉ MAC KHÁC NHAU cho từng tên WiFi. Thử thật 24/11: chặn MacBook trên Ninesouth13,
// 10 giây sau máy tự nhảy sang WiFi nhà khác đã lưu với địa chỉ mới và có mạng lại. Vì vậy chặn 1 máy phải chặn mọi địa chỉ
// mà máy đó từng dùng. Nhận ra "cùng một máy" bằng tên máy tự khai (hostname); tên chung chung (iPhone, MacBook Air…) thì không gộp.
const GENERIC_HOST = /^(\*|localhost|unknown|iphone|ipad|android.*|galaxy.*|macbook( air| pro)?|imac|wlan\d*|lwip\d*|espressif|esp[-_ ].*|lg_smart.*|h3c_.*)$/i
export const linkName = (raw: any) => {
  const n = String(raw ?? "").trim().toLowerCase()
  return n.length >= 3 && !GENERIC_HOST.test(n) ? n : ""
}
// Tên để nối các địa chỉ của cùng một máy: tên máy khai với router (rawName) và tên máy quét trong nhà đọc được (lan[mac].name)
export const namesOf = (mac: string, devices: Record<string, Dev>, lan: Record<string, { name?: string }> = {}) =>
  [linkName(devices[mac]?.rawName), linkName(lan[mac]?.name)].filter(Boolean)
export function siblingMacs(macs: string[], devices: Record<string, Dev>, lan: Record<string, { name?: string }> = {}): string[] {
  const out = new Set(macs.map((m) => R.macKey(m)))
  const names = new Set([...out].flatMap((m) => namesOf(m, devices, lan)))
  if (names.size)
    for (const m of new Set([...Object.keys(devices), ...Object.keys(lan)])) if (out.size < 12 && namesOf(m, devices, lan).some((n) => names.has(n))) out.add(m)
  return [...out]
}
export function labelOf(t: Target, s: State, devices: Record<string, Dev>, meta: Meta) {
  if (t.kind === "person") return s.people.find((p) => p.id === t.id)?.name ?? "Người dùng"
  const k = R.macKey(t.id)
  return meta[k]?.custom || devices[k]?.name || R.macColon(k)
}

export async function blockMacs(macs0: string[], gids: number[]) {
  const ex = await exemptMacs()
  const macs = macs0.filter((m) => !ex.has(R.macKey(m)))
  const errs: string[] = []
  await Promise.all(
    gids.map(async (gid) => {
      for (const mac of macs)
        try {
          await R.blockMac(gid, mac)
        } catch (e: any) {
          errs.push(e.message)
        }
    }),
  )
  if (macs.length && errs.length === macs.length * gids.length) throw new Error(errs[0])
  return errs
}
export async function unblockMacs(macs: string[], gids: number[]) {
  const errs: string[] = []
  await Promise.all(
    gids.map(async (gid) => {
      for (const mac of macs)
        try {
          await R.unblockMac(gid, mac)
        } catch (e: any) {
          errs.push(e.message)
        }
    }),
  )
  if (errs.length && errs.length >= gids.length) throw new Error(errs[0])
  return errs
}

export async function rebootGroups(gids: number[]) {
  const lists = await Promise.all(gids.map((g) => R.listDevices(g)))
  const sns = lists.flat().map((d: any) => d.sn)
  if (sns.length) await R.reboot(sns)
  return sns
}

// ---- IoT: WiFi ẩn / tên có "iot" và thiết bị nhà thông minh — giấu khỏi tài khoản Ba Mẹ
export const isIotSsid = (s: { name?: string; hidden?: boolean }) => /iot/i.test(s.name || "") || !!s.hidden
export const IOT_KINDS = ["iot", "camera", "fan", "light", "ac", "printer", "router"]
export function isIotDevice(d: { ssid?: string; kind?: string } | undefined, iotSsids: Set<string>) {
  if (!d) return false
  return IOT_KINDS.includes(d.kind || "") || (!!d.ssid && iotSsids.has(d.ssid))
}

// WiFi riêng của Xuân San: giấu khỏi Ba Mẹ, không bị bật/tắt bởi "Mạng gia đình" hay lịch của Ba Mẹ
export const PRIVATE_SSIDS = ["OGA-528DBD"]
export const isPrivateSsid = (s: { name?: string }) =>
  PRIVATE_SSIDS.some((n) => n.toLowerCase() === String(s.name || "").trim().toLowerCase())
// Ba Mẹ không thấy: WiFi IoT/ẩn + WiFi riêng của Xuân San
export const isParentHiddenSsid = (s: { name?: string; hidden?: boolean }) => isIotSsid(s) || isPrivateSsid(s)

// Miễn bóp mạng (anh San chốt 29/11): KHÔNG BAO GIỜ bóp/chặn thiết bị trên WiFi IoT, thiết bị nhà thông minh (camera, quạt, đèn…)
// và iPhone/iPad/MacBook của Xuân San (các máy dùng WiFi riêng OGA-528DBD). Danh sách được ghi dồn vào KV "exempt-macs":
// máy đã từng vào WiFi IoT hoặc WiFi riêng thì luôn được miễn, kể cả khi sau đó nối WiFi khác bằng đúng địa chỉ đó.
export const SAN_MACS = ["3e4161ae52b8", "4255bb3acac6"] // MacBook của Xuân San (cổng en0)
export async function exemptMacs(): Promise<Set<string>> {
  const [d, kept] = await Promise.all([loadDevices(), getJSON<string[]>("exempt-macs", [])])
  const set = new Set<string>([...SAN_MACS, ...kept])
  for (const [m, v] of Object.entries(d))
    if (isIotSsid({ name: v.ssid }) || isPrivateSsid({ name: v.ssid }) || IOT_KINDS.includes((v as any).kind || "")) set.add(m)
  if (set.size !== kept.length || [...set].some((m) => !kept.includes(m))) await setJSON("exempt-macs", [...set]).catch(() => {})
  return set
}
