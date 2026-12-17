// Gộp "chặn game" + "chặn & bóp máy" thành MỘT cơ chế bóp băng thông (anh San chốt 29/11):
//  • Máy bị chặn (bấm Bóp / lịch / hết giờ) → bóp 1 Kbps tại router trệt, VẪN nối WiFi.
//  • Đang chặn game (bật tay hoặc theo giờ) → ngoài lọc NextDNS, bóp 1 Kbps MỌI máy trong mạng gia đình.
//  • Không bao giờ đụng: WiFi IoT + mọi thiết bị trong đó, đồ nhà thông minh, WiFi riêng OGA-528DBD, máy của Xuân San (exemptMacs),
//    và TV (để TV vẫn xem YouTube/Netflix — quy tắc 24/11).
// Chạy: ngay sau mỗi lần bấm, và mỗi 5 phút ở nhịp extra (tự sửa nếu máy đổi IP / router mất cấu hình).
import * as R from "./ruijie.mts"
import { syncThrottle, ewUsers, GATEWAY_GID } from "./eweb.mts"
import { desired, loadApps } from "./appblock.mts"
import { addLog, exemptMacs, isIotSsid, isPrivateSsid, loadDevices, loadState } from "./state.mts"
import { getJSON, setJSON } from "./store.mts"
import { raise } from "./notify.mts"

const GAME_IDS = ["lienquan", "roblox", "discord", "games"]
// Thiết bị mạng của Ruijie (router T1/T2 nối về router trệt, AP) — bóp nhầm là cả tầng mất mạng / router mất kết nối Cloud
const NEVER_OUI = ["c470ab", "10823d", "58696c", "800588", "00d0f8", "300d9e", "1414 4b".replace(" ", ""), "28d0f5", "5c3a45"]
const isNetGear = (m: string) => NEVER_OUI.some((o) => m.startsWith(o))
const NEVER_KINDS = ["tv", "iot", "camera", "fan", "light", "ac", "printer", "router"]

export async function gameActive(now = Date.now()) {
  const d = desired(await loadApps(), now)
  return GAME_IDS.some((id) => d[id])
}

export async function throttleTargets(now = Date.now()) {
  const [st, ex, devices, game] = await Promise.all([loadState(), exemptMacs(), loadDevices(), gameActive(now)])
  const set = new Set<string>()
  for (const t of st.temps) if (t.until > now) t.macs.forEach((m) => set.add(R.macKey(m)))
  // máy đang bị chặn "đến khi mở" không có hẹn giờ → lấy dấu bóp trên Ruijie Cloud (router trệt) làm nguồn chính
  for (const m of await R.listBlocked(GATEWAY_GID).catch(() => [] as string[])) set.add(m)
  if (game)
    for (const u of await ewUsers())
      if (!isNetGear(u.mac) && !isIotSsid({ name: u.ssid }) && !isPrivateSsid({ name: u.ssid }) && !NEVER_KINDS.includes((devices as any)[u.mac]?.kind || "")) set.add(u.mac)
  // máy được miễn luôn bị loại cuối cùng, dù được chọn bằng cách nào
  return { macs: [...set].filter((m) => !ex.has(m) && !isNetGear(m)), game }
}

// Chặn kiểu cũ (lọc MAC = đá khỏi WiFi) của các máy nay đã chuyển sang bóp → gỡ để máy nối lại WiFi
async function dropOldFilters(macs: Set<string>) {
  for (const gid of await R.listProjects().then((p: any[]) => p.map((x) => x.gid))) {
    const fil = await R.listFiltered(gid).catch(() => [] as string[])
    for (const m of fil)
      if (macs.has(m))
        await R.call(`/enet/conf/group/${gid}/mac_filter`, "DELETE", { querys: { group_id: gid, mac: R.macDot(m), type: "global" } }).catch(() => {})
  }
}

export async function applyThrottle(now = Date.now(), by = "Hệ thống") {
  const { macs, game } = await throttleTargets(now)
  try {
    const sl = await applySsidLimit(game).catch((e: any) => ({ changed: false, errs: [String(e?.message || e)] }))
    const r = await syncThrottle(macs)
    const prev = await getJSON<string>("throttle-sig", "")
    const sig = r.on.slice().sort().join(",")
    if (sig !== prev) {
      await setJSON("throttle-sig", sig)
      if (r.added || r.removed) await addLog([{ t: now, ok: true, by, role: "system", text: `Bóp mạng tại router trệt: ${r.on.length} máy${game ? " (đang chặn game)" : ""}${r.skipped.length ? ` — ${r.skipped.length} máy vượt giới hạn 20, chưa bóp` : ""}` }])
    }
    return { ok: true, ...r, game, ssid: sl }
  } catch (e: any) {
    await raise("throttle-err", "Bóp mạng chưa áp dụng được", `Lỗi khi ghi lên router trệt: ${String(e?.message || e).slice(0, 200)}. Hệ thống tự thử lại sau 5 phút.`, 3 * 3600e3).catch(() => {})
    return { ok: false, err: String(e?.message || e), game }
  }
}

// Chặn game → giới hạn tốc độ NGAY TRÊN WiFi gia đình của cả 3 tầng (anh San chốt 29/11): mỗi máy và cả WiFi chỉ còn 8 kB/s (64 Kbps,
// mức thấp nhất Ruijie cho đặt). Không đụng WiFi IoT và WiFi riêng OGA-528DBD. Tắt chặn game → gỡ giới hạn. Chỉ ghi khi trạng thái đổi.
export const SSID_MIN_KBS = "8"
export async function applySsidLimit(game: boolean) {
  const prev = await getJSON<{ on: boolean; at: number } | null>("ssid-limit", null)
  if (prev && prev.on === game) return { changed: false }
  const errs: string[] = []
  let n = 0
  const projects = await R.listProjects()
  if (!projects.length) errs.push("no projects")
  for (const gid of projects.map((x: any) => x.gid)) {
    let ssids: any[] = []
    try {
      ssids = await R.listSsids(gid)
    } catch (e: any) {
      errs.push(`router ${gid}: ${e?.message || e}`)
      continue
    }
    for (const ss of ssids) {
      if (isIotSsid(ss) || isPrivateSsid(ss)) continue
      try {
        await R.updateSsid(gid, ss.id, game
          ? { qosEnable: true, upRate: SSID_MIN_KBS, downRate: SSID_MIN_KBS, wlanQosEnable: true, wlanUpRate: SSID_MIN_KBS, wlanDownRate: SSID_MIN_KBS }
          : { qosEnable: false, upRate: "", downRate: "", wlanQosEnable: false, wlanUpRate: "", wlanDownRate: "" })
        n++
      } catch (e: any) { errs.push(`${ss.name}: ${e.message}`) }
    }
  }
  if (!errs.length) await setJSON("ssid-limit", { on: game, at: Date.now() })
  return { changed: true, n, errs }
}
