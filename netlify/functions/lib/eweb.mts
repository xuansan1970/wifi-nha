// Bóp băng thông THẬT tại router trệt (cổng ra internet của cả nhà) qua eWeb → Flow Control → Custom Policy (anh San chốt 29/11).
// Vì sao: lệnh bóp theo máy của Ruijie Cloud (/enet/speed-limit/user-base) được nhận nhưng EW1200G-PRO KHÔNG thực thi (support=false,
// đo thật 29/11: máy "bị bóp" vẫn tải ~240 MB). Custom Policy của eWeb giới hạn theo IP ngay tại cổng ra nên VPN cũng không lách được.
// Cách vào eWeb không cần mật khẩu router: Ruijie Cloud mở đường hầm (openEweb, autoLogin) → trang đầu trả cookie <SN>=<sid> → API /api/cmd?auth=<sid>.
// Máy bị bóp VẪN thấy và nối WiFi bình thường, chỉ là mạng gần như đứng (1 Kbps) → không chơi game, không xem video được.
import * as R from "./ruijie.mts"
import { getJSON, setJSON } from "./store.mts"

export const GATEWAY_GID = 233092 // Router Tret — EW1200G-PRO, cổng ra internet duy nhất của 3 tầng
export const MIN_KBPS = 64 // = 8 kB/s, mức thấp nhất Ruijie cho đặt (sgMin 8 kB/s, đọc từ code Ruijie Cloud 29/11)
const PREFIX = "wn_" // mọi policy do app tạo đều bắt đầu bằng wn_ + MAC (không đụng policy anh tự tạo tay)
const MAX_POLICIES = 20 // eWeb giới hạn số policy tự đặt
const SESS_MS = 50 * 60000

type Sess = { base: string; sid: string; at: number }
export type Policy = { comment: string; ipRange: string; enable: string; upRate: string; downRate: string }
export type EwUser = { mac: string; ip: string; ssid: string; wired: boolean; up: number; down: number }

async function gatewaySn(): Promise<string> {
  const c = await getJSON<{ sn: string } | null>("eweb-gw", null)
  if (c?.sn) return c.sn
  const d = (await R.listDevices(GATEWAY_GID))[0]
  if (!d?.sn) throw new Error("Không tìm thấy router trệt trên Ruijie Cloud")
  await setJSON("eweb-gw", { sn: d.sn })
  return d.sn
}

async function login(): Promise<Sess> {
  const sn = await gatewaySn()
  const { url } = await R.openEweb(sn, 2)
  const res = await fetch(url, { redirect: "manual", signal: AbortSignal.timeout(15000) })
  const ck = res.headers.get("set-cookie") || ""
  const m = ck.match(new RegExp(`${sn}=([0-9a-f]{16,})`, "i"))
  if (!m) throw new Error("Không đăng nhập được eWeb router trệt (không nhận được phiên)")
  const s = { base: new URL(url).origin, sid: m[1], at: Date.now() }
  await setJSON("eweb-sess", s)
  return s
}

async function sess(force = false): Promise<Sess> {
  const s = force ? null : await getJSON<Sess | null>("eweb-sess", null)
  return s && Date.now() - s.at < SESS_MS ? s : login()
}

// Gọi 1 lệnh eWeb; phiên hết hạn (trả HTML / lỗi xác thực) thì đăng nhập lại 1 lần
export async function ew(method: string, module: string, data?: any): Promise<any> {
  const once = async (s: Sess) => {
    const params: any = { module, device: "pc" }
    if (data !== undefined) params.data = data
    const r = await fetch(`${s.base}/cgi-bin/luci/api/cmd?auth=${s.sid}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ method, params }), signal: AbortSignal.timeout(15000) })
    const t = await r.text()
    try { return JSON.parse(t) } catch { return null }
  }
  let j = await once(await sess())
  if (!j || (j.code !== 0 && /auth|login|sid|expire/i.test(String(j.error?.message ?? j.error ?? "")))) j = await once(await sess(true))
  if (!j) throw new Error(`eWeb router trệt không trả lời (${module})`)
  if (j.code !== 0) throw new Error(`eWeb lỗi ${module}: ${JSON.stringify(j.error ?? j.code).slice(0, 120)}`)
  const inner = j.data
  if (inner && typeof inner === "object" && "code" in inner && inner.code !== 0 && inner.code !== "0" && inner.error) throw new Error(`eWeb lỗi ${module}: ${JSON.stringify(inner.error).slice(0, 120)}`)
  return inner
}

export async function ewUsers(): Promise<EwUser[]> {
  const d = await ew("devSta.get", "user_list")
  return (d?.list ?? []).map((u: any) => ({ mac: R.macKey(u.mac || ""), ip: u.userIp || "", ssid: u.ssid || "", wired: u.connectType !== "wireless", up: Number(u.up) || 0, down: Number(u.down) || 0 }))
}

export async function ewPolicies(): Promise<Policy[]> {
  const d = await ew("devSta.get", "flowctrl_udp")
  return (d?.list ?? []).filter((p: any) => String(p.comment || "").startsWith(PREFIX))
}

// Flow Control phải bật thì Custom Policy mới có tác dụng; băng thông WAN đặt cao (500 Mbps) để không bóp nhầm cả nhà
async function ensureFlowctrl() {
  const fc = await ew("devConfig.get", "flowctrl")
  const w = fc?.list?.[0]
  if (w?.enable === "on" && fc?.tcSwitch === "on") return
  await ew("devConfig.set", "flowctrl", {
    up_res_proportion: fc?.up_res_proportion ?? "0.2", down_res_proportion: fc?.down_res_proportion ?? "0.15", version: fc?.version ?? "1.0.0",
    list: [{ enable: "on", downloadBand: "500", uploadBand: "500", ifname: w?.ifname || "br-wan" }],
    p2pSwtich: fc?.p2pSwtich ?? "off", tcSwitch: "on", reserve_switch: fc?.reserve_switch ?? "off", wanNum: "1",
  })
}

const policyOf = (mac: string, ip: string) => ({
  intf: "br-wan", ipRange: ip, mode: "share", enable: "on", comment: PREFIX + mac, tcPri: "7", appList: [], type: "web", user_group_list: [],
  upRate: String(MIN_KBPS), downRate: String(MIN_KBPS), upRateG: String(MIN_KBPS), downRateG: String(MIN_KBPS),
})

// Đưa router về đúng danh sách máy cần bóp: macs = máy cần bóp (đã trừ máy miễn). Máy chưa online (chưa có IP) thì bỏ qua, nhịp sau tự thêm.
export async function syncThrottle(macs: string[]): Promise<{ on: string[]; added: number; removed: number; skipped: string[] }> {
  const users = await ewUsers()
  const ipOf = new Map(users.filter((u) => u.ip).map((u) => [u.mac, u.ip]))
  const want = new Map<string, string>()
  const skipped: string[] = []
  for (const m of [...new Set(macs.map(R.macKey))]) {
    const ip = ipOf.get(m)
    if (!ip) continue
    if (want.size >= MAX_POLICIES) { skipped.push(m); continue }
    want.set(m, ip)
  }
  const cur = await ewPolicies()
  const curMap = new Map(cur.map((p) => [p.comment.slice(PREFIX.length), p]))
  // IP trùng giữa 2 MAC (máy đổi IP) → coi như sai, xoá rồi thêm lại
  const del = cur.filter((p) => {
    const m = p.comment.slice(PREFIX.length), ip = want.get(m)
    return !ip || p.ipRange.split("-")[0] !== ip || p.enable !== "on" || p.downRate !== String(MIN_KBPS)
  }).map((p) => p.comment)
  const add = [...want].filter(([m]) => !curMap.has(m) || del.includes(PREFIX + m)).map(([m, ip]) => policyOf(m, ip))
  if (want.size) await ensureFlowctrl()
  if (del.length) await ew("devConfig.del", "flowctrl_udp", { rulename: del })
  if (add.length) await ew("devConfig.add", "flowctrl_udp", { list: add })
  return { on: [...want.keys()], added: add.length, removed: del.length, skipped }
}

// Đo tốc độ thật của các máy (byte qua cổng ra), dùng để kiểm chứng
export async function measure(macs: string[], ms = 8000) {
  const a = new Map((await ewUsers()).map((u) => [u.mac, u]))
  await new Promise((r) => setTimeout(r, ms))
  const b = await ewUsers()
  return b.filter((u) => macs.includes(u.mac) && a.has(u.mac)).map((u) => ({ mac: u.mac, kbps: Math.round(((u.down - a.get(u.mac)!.down + u.up - a.get(u.mac)!.up) * 8) / ms) }))
}
