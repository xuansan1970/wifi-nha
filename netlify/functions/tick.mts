import type { Config } from "@netlify/functions"
import { tick } from "./lib/engine.mts"
import { loadBeat, saveBeat, selfChecks } from "./lib/health.mts"
import { runBackup, runDigest } from "./lib/backup.mts"
import { raise } from "./lib/notify.mts"
import { driftCheck } from "./lib/family.mts"
import { applyApps, configured } from "./lib/appblock.mts"
import { auditDue, auditOnce, expStep } from "./lib/audit.mts"
import { blockWatch } from "./lib/blockwatch.mts"
import { applyThrottle } from "./lib/throttle.mts"

// Chạy mỗi 5 phút (UTC) — lịch tự quy đổi sang giờ Việt Nam bên trong
// Audit 29/11: gói Free trần 50 lượt gọi mạng MỖI lần chạy; gộp hết vào 1 nhịp từng gây lỗi "Too many subrequests" (27–28/11: chặn game
// không ghi được + email cảnh báo không gửi được). Tách 2 nhịp, mỗi nhịp có trần riêng:
//   main  (phút 0,5,10...): lịch, backup, digest, nhịp tim
//   extra (phút 2,7,12...): chặn game NextDNS, kiểm tra lệch, canh chặn máy
// Không truyền phase (Netlify cũ, test) = chạy cả hai như trước.
export default async (phase?: "main" | "extra") => {
  const now = Date.now()
  if (phase === "extra") return void (await extraTick(now))
  // Lượt kiểm toán (1 lần mỗi AUDIT_ID) chạy riêng 1 nhịp để đủ lượt gọi mạng; lịch bị lỡ 5 phút sẽ được bù ở nhịp sau
  // Nhịp dành cho bước thử nghiệm: vẫn ghi "nhịp tim" để hệ thống giám sát không báo động giả
  if (await expStep().catch((e) => (console.error("exp", e), false))) return void (await saveBeat({ at: now, ok: true, ran: 0 }).catch(() => {}))
  if (await auditDue().catch(() => false)) return void (await auditOnce().catch((e) => console.error("audit", e)))
  const prev = await loadBeat().catch(() => null)
  try {
    const r = await tick()
    if (r.ran) console.log("tick ran", r.ran)
    await saveBeat({ at: now, ok: true, ran: r.ran })
  } catch (e: any) {
    console.error("tick error", e)
    const err = String(e?.message || e).slice(0, 160)
    await saveBeat({ at: now, ok: false, ran: 0, err }).catch(() => {})
    await raise("tick-error", "Bộ chạy lịch bị lỗi", `Lần chạy lịch lúc này thất bại: ${err}`, 3 * 3600e3).catch(() => {})
  }
  await runBackup(now).catch((e) => console.error("backup", e))
  await runDigest(now).catch((e) => console.error("digest", e))
  if (phase !== "main") await extraTick(now)
  await selfChecks(now, prev).catch((e) => console.error("selfChecks", e))
}

export const config: Config = { schedule: "*/5 * * * *" }

async function extraTick(now: number) {
  // Chặn game: bộ lọc không còn nhận ra mạng nhà (IP nhà đổi) hoặc không ghi được lên NextDNS thì phải báo, vì lúc đó KHÔNG chặn được gì
  const ap = await applyApps(now).catch((e) => void console.error("appblock", e))
  if (ap && configured() && ap.ip && ap.linked !== ap.ip)
    await raise("appblock-ip", "Chặn game đang không hoạt động: IP nhà đã đổi", `Bộ lọc chỉ nhận ra nhà mình theo IP. IP nhà hiện là ${ap.ip}, bộ lọc đang giữ ${ap.linked || "(trống)"}. Mở app WiFi Nhà bằng WiFi nhà một lần để app tự cập nhật.`, 3 * 3600e3).catch(() => {})
  if (ap?.err) await raise("appblock-err", "Chặn game: chưa áp dụng được thay đổi", `Lỗi khi ghi lên bộ lọc: ${ap.err}`, 3 * 3600e3).catch(() => {})
  await driftCheck(now).catch((e) => console.error("drift", e))
  await blockWatch(now).catch((e) => console.error("blockwatch", e))
  const th = await applyThrottle(now).catch((e) => ({ ok: false, err: String(e) }))
  console.log("throttle", JSON.stringify(th).slice(0, 400))
}
