// 05/12/2026: trong 1 lượt chạy, cùng 1 key chỉ hỏi Durable Object 1 lần; ghi xong đọc lại thấy bản mới; ngoài lượt chạy thì không nhớ gì.
import { test } from "node:test"
import assert from "node:assert/strict"
import { getJSON, setJSON, delKey, withReadCache } from "../netlify/functions/lib/store.mts"

function fakeDO() {
  const m = new Map<string, any>([["family", { rules: [1] }]])
  const calls = { get: 0, put: 0 }
  const d = {
    async get(k: string) { calls.get++; return structuredClone(m.get(k)) },
    async put(k: string, v: any) { calls.put++; m.set(k, structuredClone(v)) },
    async del(k: string) { m.delete(k) },
  }
  ;(globalThis as any).__CF_DO = d
  ;(globalThis as any).__CF_KV = undefined
  return { calls, m }
}

test("cùng lượt chạy: đọc 1 key nhiều lần chỉ hỏi DO 1 lần", async () => {
  const { calls } = fakeDO()
  await withReadCache(async () => {
    for (let i = 0; i < 5; i++) assert.deepEqual(await getJSON("family", null), { rules: [1] })
  })
  assert.equal(calls.get, 1)
})

test("sửa object đã đọc không làm bẩn bộ nhớ; ghi rồi đọc lại thấy bản mới", async () => {
  const { calls, m } = fakeDO()
  await withReadCache(async () => {
    const f: any = await getJSON("family", null)
    f.rules.push(2)
    assert.deepEqual(await getJSON("family", null), { rules: [1] })
    await setJSON("family", f)
    assert.deepEqual(await getJSON("family", null), { rules: [1, 2] })
    await delKey("family")
    assert.equal(await getJSON("family", "trống"), "trống")
  })
  assert.equal(calls.put, 1)
  assert.equal(m.has("family"), false)
})

test("ghi lại y hệt giá trị đang có: không gọi DO", async () => {
  const { calls } = fakeDO()
  await withReadCache(async () => {
    const f: any = await getJSON("family", null)
    await setJSON("family", f)
    await setJSON("family", { rules: [1] })
    await setJSON("family", { rules: [9] })
  })
  assert.equal(calls.put, 1)
})

test("ngoài lượt chạy: không nhớ, mỗi lần đọc đều hỏi DO", async () => {
  const { calls } = fakeDO()
  await getJSON("family", null); await getJSON("family", null)
  assert.equal(calls.get, 2)
})

test("key chưa có: nhớ là trống, không hỏi lại", async () => {
  const { calls } = fakeDO()
  await withReadCache(async () => { await getJSON("khong-co", 0); await getJSON("khong-co", 0) })
  assert.equal(calls.get, 1)
})
