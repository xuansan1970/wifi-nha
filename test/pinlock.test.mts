// 25/12/2026 (audit): chống dò PIN có khoá tăng dần với máy lạ, máy người nhà không bị khoá oan; PIN quản trị 4–8 số
import { test } from "node:test"
import assert from "node:assert/strict"
import { login, loadUsers, publicUsers, setPin } from "../netlify/functions/lib/auth.mts"

const mem = new Map<string, any>()
;(globalThis as any).__CF_DO = {
  get: async (k: string) => mem.get(k),
  put: async (k: string, v: any) => void mem.set(k, structuredClone(v)),
  bump: async (k: string, w: number) => {
    const c = mem.get(k)
    const cur = c && Date.now() - c.start <= w ? { n: c.n + 1, start: c.start } : { n: 1, start: Date.now() }
    mem.set(k, cur)
    return cur
  },
  peek: async (k: string, w: number) => {
    const c = mem.get(k)
    return c && Date.now() - c.start <= w ? c : { n: 0, start: 0 }
  },
  clear: async (k: string) => void mem.delete(k),
  auditAdd: async () => {},
}
process.env.APP_SECRET = "test-secret-0123456789abcdef"
process.env.APP_USERS = "san:Xuân San:admin:1111;ba:Ba:parent:2222;me:Mẹ:parent:3333"
const realNow = Date.now
const at = (t: number) => { Date.now = () => t }
const T0 = Date.UTC(2026, 11, 25, 3, 0, 0)
const reset = async () => { mem.clear(); at(T0); await loadUsers() }
const wrongFrom = async (uid: string, ips: string[], each: number) => { let last: any; for (const ip of ips) for (let i = 0; i < each; i++) last = await login(uid, "0000", ip); return last }
test.after(() => { Date.now = realNow })

test("mỗi IP sai 5 lần thì IP đó bị khoá 15 phút, IP khác vẫn vào được bằng PIN đúng", async () => {
  await reset()
  const r = await wrongFrom("san", ["9.9.9.9"], 5)
  assert.match(r.error, /khoá 15 phút/)
  assert.match((await login("san", "1111", "9.9.9.9")).error!, /thử lại sau/)
  assert.ok((await login("san", "1111", "8.8.8.8")).user)
  at(T0 + 16 * 60000)
  assert.ok((await login("san", "1111", "9.9.9.9")).user, "hết 15 phút thì vào lại được")
})

test("máy lạ sai tổng 20 lần → khoá tài khoản với máy lạ; máy người nhà đã từng đăng nhập vẫn vào được", async () => {
  await reset()
  assert.ok((await login("san", "1111", "14.1.1.1")).user, "mạng nhà đăng nhập đúng trước đó")
  const r = await wrongFrom("san", ["5.0.0.1", "5.0.0.2", "5.0.0.3", "5.0.0.4"], 5)
  assert.match(r.error, /tạm khoá với máy lạ 15 phút/)
  assert.match((await login("san", "1111", "6.6.6.6")).error!, /tạm khoá với máy lạ/, "máy lạ có PIN đúng cũng chưa vào được")
  assert.ok((await login("san", "1111", "14.1.1.1")).user, "máy người nhà không bị khoá oan")
  assert.ok((await login("bame", "2222", "6.6.6.6")).user, "tài khoản khác không bị ảnh hưởng")
  at(T0 + 16 * 60000)
  assert.ok((await login("san", "1111", "6.6.6.6")).user, "hết khoá thì máy lạ vào được")
})

test("dò lại trong 24 giờ thì khoá dài dần: 15 phút, 1 giờ, 4 giờ, 24 giờ", async () => {
  await reset()
  const spans: string[] = []
  let t = T0
  for (let round = 0; round < 5; round++) {
    at(t)
    const ips = [0, 1, 2, 3].map((i) => `7.${round}.0.${i}`)
    const r = await wrongFrom("san", ips, 5)
    spans.push(/máy lạ (.+)$/.exec(r.error)![1])
    const lock = mem.get("pin-lock-san")
    t = lock.until + 1000
  }
  assert.deepEqual(spans, ["15 phút", "1 giờ", "4 giờ", "24 giờ", "24 giờ"])
})

test("người nhà gõ nhầm ở máy quen không tính vào tổng của tài khoản và không làm khoá chung", async () => {
  await reset()
  assert.ok((await login("bame", "3333", "14.1.1.1")).user)
  for (let round = 0; round < 6; round++) {
    at(T0 + round * 16 * 60000)
    await wrongFrom("bame", ["14.1.1.1"], 4)
  }
  assert.equal(mem.get("pin-lock-bame"), undefined)
  assert.equal(mem.get("pin-all-bame"), undefined)
  assert.ok((await login("bame", "2222", "77.7.7.7")).user)
})

test("PIN quản trị đặt được 4–8 số và màn đăng nhập biết số chữ số; PIN Ba Mẹ vẫn đúng 4 số", async () => {
  await reset()
  assert.deepEqual((await publicUsers()).map((u: any) => [u.id, u.len]), [["san", 4], ["bame", undefined]])
  await setPin("san", "24681357")
  assert.equal((await publicUsers())[0].len, 8)
  assert.ok((await login("san", "24681357", "1.1.1.1")).user)
  assert.ok((await login("san", "1111", "1.1.1.2")).error)
  await assert.rejects(() => setPin("ba", "123456"), /đúng 4 chữ số/)
  await setPin("ba", "4321")
  assert.ok((await login("bame", "4321", "1.1.1.3")).user)
  await assert.rejects(() => setPin("san", "123"), /4–8/)
})
