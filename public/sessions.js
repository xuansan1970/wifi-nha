/* WiFi Nhà — thẻ "Đang chạy" cố định ở trang đầu (anh San chốt 29/11).
   Mọi việc có thời hạn (chặn & bóp máy có hẹn giờ, cho dùng thêm giờ, hẹn giờ bật/tắt mạng) hiện ở đây kèm đồng hồ đếm ngược.
   Dữ liệu lấy từ /api/view (tự tải lại 15 giây/lần) nên tài khoản nào bấm, mọi tài khoản đều thấy; đồng hồ chạy từng giây trên máy. */
"use strict";

function activeSessions() {
  const d = S.d || {}, now = Date.now(), out = [];
  const g = d.net?.grant;
  if (g && g.until > now) out.push({ ic: "clock", c: "#2FB85C", t: `Cho dùng thêm ${dur(g.minutes)}`, by: g.by, until: g.until, start: g.until - g.minutes * 60000 });
  for (const x of d.net?.timers || []) if (x.at > now) out.push({ ic: "timer", c: "#2F7BFF", t: `Hẹn giờ: ${SCENE_UI?.[x.scene]?.s || (x.scene === "on" ? "Bật mạng" : "Tắt mạng")}`, by: x.by, until: x.at });
  for (const x of d.temps || []) if (x.until > now) out.push({ ic: "lock", c: "#FF4D6A", t: `Chặn & bóp: ${x.label}`, by: x.by, until: x.until, start: x.at });
  return out.sort((a, b) => a.until - b.until);
}

const cdText = (ms) => {
  const s = Math.max(0, Math.round(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
  return h ? `${h}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}` : `${m}:${String(sec).padStart(2, "0")}`;
};

function sessionBar() {
  const L = activeSessions();
  if (!L.length) return "";
  const row = (x) => {
    const pct = x.start ? Math.min(100, Math.max(0, ((Date.now() - x.start) / (x.until - x.start)) * 100)) : null;
    return `<div class="ss-row"><span class="ss-ic" style="background:${x.c}">${I[x.ic] || I.clock}</span>
      <div class="ss-main"><div class="ss-t ell">${esc(x.t)}</div><div class="ss-m">${x.by ? `${esc(x.by)} · ` : ""}xong lúc ${new Date(x.until + 7 * 3600e3).toISOString().slice(11, 16)}</div>
      ${pct != null ? `<div class="ss-bar"><i data-cdbar="${x.start}:${x.until}" style="width:${pct}%;background:${x.c}"></i></div>` : ""}</div>
      <b class="ss-cd num" data-cd="${x.until}">${cdText(x.until - Date.now())}</b></div>`;
  };
  return `<div class="ss-card" role="region" aria-label="Tiến trình đang chạy"><div class="ss-h"><span class="ss-dot"></span>Đang chạy <span class="chip">${L.length}</span></div>${L.slice(0, 2).map(row).join("")}${L.length > 2 ? `<details class="ss-more"${S.ssOpen ? " open" : ""}><summary>+${L.length - 2} việc khác</summary>${L.slice(2).map(row).join("")}</details>` : ""}</div>`;
}

// Gắn thẻ ngay dưới tiêu đề trang đầu (mọi tài khoản)
function mountSessionBar(pg) {
  if (S.tab !== "home" && S.tab) return;
  const html = sessionBar();
  if (!html) return;
  const top = pg.querySelector(".top");
  if (top) top.insertAdjacentHTML("afterend", html); else pg.insertAdjacentHTML("afterbegin", html);
}

document.addEventListener("toggle", (e) => { if (e.target?.classList?.contains("ss-more")) S.ssOpen = e.target.open; }, true);

// Đồng hồ chạy từng giây; hết giờ thì tải lại để lấy trạng thái mới từ server
let _ssReload = 0;
setInterval(() => {
  if (document.hidden || !S.me) return;
  const els = document.querySelectorAll("[data-cd]");
  if (!els.length) return;
  const now = Date.now();
  let due = false;
  els.forEach((e) => { const u = Number(e.dataset.cd); e.textContent = cdText(u - now); if (u <= now) due = true; });
  document.querySelectorAll("[data-cdbar]").forEach((e) => { const [s, u] = e.dataset.cdbar.split(":").map(Number); e.style.width = Math.min(100, ((now - s) / (u - s)) * 100) + "%"; });
  if (due && now - _ssReload > 20000 && typeof load === "function") { _ssReload = now; load(); }
}, 1000);
