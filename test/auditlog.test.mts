// 25/12/2026 (audit): thêm, đổi tên, xoá người dùng phải có dòng nhật ký; /health công khai không còn lộ cấu hình
import { test } from "node:test"
import assert from "node:assert/strict"
import api from "../netlify/functions/api.mts"
import { loadUsers, makeToken } from "../netlify/functions/lib/auth.mts"

const mem = new Map<string, any>()
;(globalThis as any).__CF_DO = {
  get: async (k: string) => mem.get(k),
  put: async (k: string, v: any) => void mem.set(k, structuredClone(v)),
  bump: async () => ({ n: 1, start: Date.now() }),
  peek: async () => ({ n: 0, start: 0 }),
  clear: async () => {},
  auditAdd: async () => {},
}
process.env.APP_SECRET = "test-secret-0123456789abcdef"
process.env.APP_USERS = "san:Xuân San:admin:1111;ba:Ba:parent:2222"
const cookieOf = async (uid: string) => `wn_sess=${makeToken((await loadUsers()).find((x) => x.id === uid)!)}`
const call = (path: string, cookie = "", o: { body?: any; method?: string } = {}) =>
  api(new Request("https://wifi.test/api" + path, { method: o.method || (o.body ? "POST" : "GET"), headers: { ...(cookie ? { cookie } : {}), "x-active": "1", ...(o.body ? { "content-type": "application/json" } : {}) }, body: o.body ? JSON.stringify(o.body) : undefined }), {} as any)

test("thêm, đổi tên, xoá người dùng đều ghi nhật ký", async () => {
  const c = await cookieOf("san")
  const made = await (await call("/people", c, { body: { name: "Bé Na" } })).json()
  assert.ok(made.person?.id)
  await call("/people", c, { body: { id: made.person.id, name: "Na" } })
  await call(`/people/${made.person.id}`, c, { method: "DELETE" })
  const texts = (mem.get("log") || []).map((l: any) => l.text)
  assert.ok(texts.some((t: string) => t === "Thêm người dùng Bé Na"), texts.join(" | "))
  assert.ok(texts.some((t: string) => t === "Đổi tên người dùng thành Na"))
  assert.ok(texts.some((t: string) => t.startsWith("Xoá người dùng Na")))
})

test("/health không đăng nhập chỉ trả tình trạng; quản trị đăng nhập mới thấy phần cấu hình", async () => {
  const pub = await (await call("/health")).json()
  assert.deepEqual(Object.keys(pub).sort(), ["ok", "tickAgeMin", "watchdogAgeMin"])
  const adm = await (await call("/health", await cookieOf("san"))).json()
  assert.ok("secret" in adm && "users" in adm && "ruijie" in adm)
  const par = await (await call("/health", await cookieOf("ba"))).json()
  assert.equal("secret" in par, false)
})
