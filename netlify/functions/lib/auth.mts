import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto"
import { bump, clearCount, envGet, getJSON, peek, setJSON } from "./store.mts"
import { raise } from "./notify.mts"

export type Role = "admin" | "parent"
export type User = { id: string; name: string; role: Role; salt: string; hash: string; len?: number }
export type Session = { uid: string; role: Role; name: string }

const COOKIE = "wn_sess"
// Phiên tự hết sau 15 phút không thao tác (mọi tài khoản). api.mts gia hạn lại mỗi khi người dùng còn thao tác.
export const IDLE_MS = 15 * 60000
const TTL: Record<Role, number> = { admin: IDLE_MS, parent: IDLE_MS }

function secret() {
  const s = envGet("APP_SECRET")
  if (!s || s.length < 16) throw new Error("Thiếu APP_SECRET")
  return s
}
const hmac = (v: string) => createHmac("sha256", secret()).update(v).digest("base64url")
const hashPin = (pin: string, salt: string) => scryptSync(pin, salt, 32).toString("base64url")

// Khởi tạo tài khoản lần đầu từ biến APP_USERS: "id:Tên:role:PIN;..."
export async function loadUsers(): Promise<User[]> {
  const cur = await getJSON<User[] | null>("users", null)
  if (cur?.length) {
    // Quyền (role) luôn lấy theo APP_USERS để đổi quyền chỉ cần sửa biến môi trường; PIN giữ nguyên
    const roles = new Map(
      (envGet("APP_USERS") || "").split(";").map((x) => x.split(":")).filter((p) => p.length === 4).map((p) => [p[0], p[2]]),
    )
    let changed = false
    for (const u of cur) {
      const r = roles.get(u.id) === "admin" ? "admin" : roles.has(u.id) ? "parent" : u.role
      if (r !== u.role) {
        u.role = r
        changed = true
      }
    }
    if (changed) await setJSON("users", cur)
    return cur
  }
  const seed = envGet("APP_USERS") || ""
  const users: User[] = seed
    .split(";")
    .map((x) => x.split(":"))
    .filter((p) => p.length === 4 && p[0] && p[3])
    .map(([id, name, role, pin]) => {
      const salt = randomBytes(12).toString("base64url")
      return { id, name, role: role === "admin" ? "admin" : "parent", salt, hash: hashPin(pin, salt) }
    })
  if (!users.some((u) => u.role === "admin")) throw new Error("Chưa cấu hình APP_USERS")
  await setJSON("users", users)
  return users
}
// Ô đăng nhập: admin hiện riêng; mọi tài khoản phụ huynh gộp thành 1 ô "Ba Mẹ" (PIN cho biết là ai)
export const PARENT_GROUP = "bame"
export const publicUsers = async () => {
  const us = await loadUsers()
  // len = số chữ số của PIN (chỉ lưu từ khi đổi PIN ở bản 25/12; chưa có thì là 4) để bàn phím biết lúc nào đủ số
  const out: { id: string; name: string; role: Role; len?: number }[] = us.filter((u) => u.role === "admin").map(({ id, name, role, len }) => ({ id, name, role, len: len || 4 }))
  if (us.some((u) => u.role === "parent")) out.push({ id: PARENT_GROUP, name: "Ba Mẹ", role: "parent" })
  return out
}
export const allUsers = async () => (await loadUsers()).map(({ id, name, role }) => ({ id, name, role }))

export async function setPin(uid: string, pin: string) {
  if (!/^\d{4,8}$/.test(pin)) throw new Error("PIN phải gồm 4–8 chữ số")
  const users = await loadUsers()
  const u = users.find((x) => x.id === uid)
  if (!u) throw new Error("Không có tài khoản này")
  // Ba Mẹ dùng chung một ô đăng nhập (PIN cho biết là ai) nên vẫn là 4 số; tài khoản quản trị đặt được 4–8 số.
  if (u.role !== "admin" && pin.length !== 4) throw new Error("PIN của Ba Mẹ gồm đúng 4 chữ số")
  u.len = pin.length
  u.salt = randomBytes(12).toString("base64url")
  u.hash = hashPin(pin, u.salt)
  await setJSON("users", users)
}

export function makeToken(u: { id: string; role: Role }) {
  const exp = Date.now() + TTL[u.role]
  const body = `${u.id}.${u.role}.${exp}`
  return `${body}.${hmac(body)}`
}
export async function readSession(req: Request): Promise<Session | null> {
  const c = req.headers.get("cookie") ?? ""
  const tok = c.match(new RegExp(`(?:^|;\\s*)${COOKIE}=([^;]+)`))?.[1]
  if (!tok) return null
  const parts = tok.split(".")
  if (parts.length !== 4) return null
  const [uid, role, exp, sig] = parts
  const a = Buffer.from(sig)
  const b = Buffer.from(hmac(`${uid}.${role}.${exp}`))
  if (a.length !== b.length || !timingSafeEqual(a, b) || Number(exp) < Date.now()) return null
  // Phiên kiểu cũ (sống 30–60 ngày, cấp trước khi có luật 15 phút) không còn giá trị → đăng nhập lại 1 lần
  if (Number(exp) > Date.now() + IDLE_MS + 60000) return null
  const u = (await loadUsers()).find((x) => x.id === uid)
  if (!u || u.role !== role) return null
  return { uid, role: u.role, name: u.name }
}
export const setCookie = (tok: string, role: Role) =>
  `${COOKIE}=${tok}; Path=/; HttpOnly; Secure; SameSite=None; Partitioned; Max-Age=${TTL[role] / 1000}`
export const clearCookie = `${COOKIE}=; Path=/; HttpOnly; Secure; SameSite=None; Partitioned; Max-Age=0`

// Chống dò PIN:
//  • mỗi (tài khoản + IP) sai 5 lần trong 15 phút → IP đó bị khoá 15 phút (như cũ);
//  • máy lạ (IP chưa từng đăng nhập đúng tài khoản này trong 30 ngày) sai tổng cộng 20 lần trong 15 phút → khoá tài khoản với MÁY LẠ,
//    lần đầu 15 phút, tái diễn trong 24 giờ thì 1 giờ, 4 giờ rồi 24 giờ, kèm email khẩn;
//  • IP đã từng đăng nhập đúng (mạng nhà, máy người nhà) không bị khoá chung này và lần gõ nhầm của họ không tính vào tổng,
//    nên người dò không khoá được người nhà ra ngoài.
const WIN = 15 * 60000
const DAY = 24 * 3600e3
const KNOWN_MS = 30 * DAY
const LOCK_STEPS = [WIN, 3600e3, 4 * 3600e3, DAY]
type Known = Record<string, number>
type Lock = { until: number; level: number }
export async function login(uid: string, pin: string, ip = "?"): Promise<{ user?: User; error?: string }> {
  const users = await loadUsers()
  const group = uid === PARENT_GROUP ? users.filter((x) => x.role === "parent") : users.filter((x) => x.id === uid)
  if (!group.length) return { error: "Chọn tài khoản" }
  const bucket = uid === PARENT_GROUP || group.every((x) => x.role === "parent") ? PARENT_GROUP : uid
  const kIp = `pin-ip-${bucket}-${ip}`
  const kAll = `pin-all-${bucket}`
  const kKnown = `pin-known-${bucket}`
  const kLock = `pin-lock-${bucket}`
  const now = Date.now()
  const [ci, known, lock] = await Promise.all([peek(kIp, WIN), getJSON<Known>(kKnown, {}), getJSON<Lock | null>(kLock, null)])
  const isKnown = (known[ip] || 0) > now - KNOWN_MS
  if (ci.n >= 5) return { error: `Sai quá nhiều lần, thử lại sau ${Math.max(1, Math.ceil((ci.start + WIN - now) / 60000))} phút` }
  if (!isKnown && lock && lock.until > now) {
    const left = Math.ceil((lock.until - now) / 60000)
    return { error: `Tài khoản đang tạm khoá với máy lạ vì có người nhập sai nhiều lần. Thử lại sau ${left >= 120 ? Math.round(left / 60) + " giờ" : Math.max(1, left) + " phút"}, hoặc mở bằng Face ID.` }
  }
  for (const u of group) {
    const a = Buffer.from(hashPin(String(pin), u.salt))
    const b = Buffer.from(u.hash)
    if (a.length === b.length && timingSafeEqual(a, b)) {
      if (ci.n) await clearCount(kIp)
      if ((known[ip] || 0) < now - DAY) {
        const next: Known = { ...known, [ip]: now }
        const keep = Object.entries(next).filter(([, t]) => t > now - KNOWN_MS).sort((x, y) => y[1] - x[1]).slice(0, 40)
        await setJSON(kKnown, Object.fromEntries(keep))
      }
      return { user: u }
    }
  }
  const ni = await bump(kIp, WIN)
  if (!isKnown) {
    const na = await bump(kAll, WIN)
    if (na.n >= 20) {
      // Mức khoá tăng khi bị dò lại trong vòng 24 giờ kể từ lúc khoá trước hết hạn; yên 24 giờ thì về mức đầu.
      const esc = { n: lock && now - lock.until < DAY ? lock.level + 1 : 1 }
      const ms = LOCK_STEPS[Math.min(esc.n, LOCK_STEPS.length) - 1]
      await setJSON(kLock, { until: now + ms, level: esc.n } satisfies Lock)
      await clearCount(kAll)
      const span = ms >= 3600e3 ? `${Math.round(ms / 3600e3)} giờ` : `${Math.round(ms / 60000)} phút`
      await raise(`${kAll}-${esc.n}`, "KHẨN: có người đang dò PIN WiFi Nhà", `Tài khoản "${bucket}" bị máy lạ nhập sai PIN 20 lần trong 15 phút (lần gần nhất từ IP ${ip}). Đã khoá đăng nhập tài khoản này với máy lạ ${span}; máy người nhà đã từng đăng nhập và Face ID vẫn dùng bình thường. Nếu không phải người nhà, hãy đổi PIN dài hơn.`, 0, true)
      return { error: `Sai quá nhiều lần — tài khoản tạm khoá với máy lạ ${span}` }
    }
  }
  return { error: ni.n >= 5 ? "Sai 5 lần — khoá 15 phút" : `Sai mã PIN (còn ${5 - ni.n} lần thử)` }
}
