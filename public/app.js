/* WiFi Nhà — giao diện. Vanilla JS, không phụ thuộc thư viện. */
"use strict";
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const P = (d) => `<svg class="i" viewBox="0 0 24 24">${d}</svg>`;
const I = {
  home: P('<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>'),
  devices: P('<rect x="3" y="4" width="13" height="10" rx="1.5"/><path d="M1 18h17"/><rect x="18" y="8" width="5" height="12" rx="1.2"/>'),
  family: P('<circle cx="9" cy="8" r="3.2"/><path d="M3 20a6 6 0 0 1 12 0"/><circle cx="17.5" cy="9" r="2.5"/><path d="M16 14.2a5 5 0 0 1 6 4.8"/>'),
  wifi: P('<path d="M5 12.55a11 11 0 0 1 14 0M1.42 9a16 16 0 0 1 21.16 0M8.53 16.11a6 6 0 0 1 6.95 0"/><circle cx="12" cy="20" r=".8"/>'),
  clock: P('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  db: P('<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v6c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 11v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/>'),
  log: P('<path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01"/>'),
  gear: P('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'),
  router: P('<rect x="3" y="13" width="18" height="7" rx="2"/><path d="M7 16.5h.01M11 16.5h.01M8 13l-2-6M16 13l2-6M9.5 8.5a3.5 3.5 0 0 1 5 0"/>'),
  power: P('<path d="M12 3v9M18.4 6.6a9 9 0 1 1-12.8 0"/>'),
  lock: P('<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>'),
  unlock: P('<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.8-1.2"/>'),
  plus: P('<path d="M12 5v14M5 12h14"/>'),
  trash: P('<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/>'),
  edit: P('<path d="M12 20h9M16.5 3.5a2.1 2.1 0 1 1 3 3L7 19l-4 1 1-4z"/>'),
  refresh: P('<path d="M21 12a9 9 0 1 1-3-6.7L21 8M21 3v5h-5"/>'),
  x: P('<path d="M18 6 6 18M6 6l12 12"/>'),
  chev: P('<path d="m9 18 6-6-6-6"/>'),
  alert: P('<path d="M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/>'),
  out: P('<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>'),
  dl: P('<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>'),
  eye: P('<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
  user: P('<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>'),
  bell: P('<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.94 1.94 0 0 0 3.4 0"/>'),
  sun: P('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>'),
  moon: P('<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>'),
  globe: P('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>'),
  // loại thiết bị
  phone: P('<rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M11 18h2"/>'),
  tablet: P('<rect x="4" y="2" width="16" height="20" rx="2.5"/><path d="M11 18h2"/>'),
  laptop: P('<rect x="4" y="4" width="16" height="11" rx="1.5"/><path d="M2 19h20"/>'),
  pc: P('<rect x="3" y="3" width="18" height="13" rx="1.5"/><path d="M8 21h8M12 16v5"/>'),
  tv: P('<rect x="2" y="5" width="20" height="13" rx="2"/><path d="M8 21h8"/>'),
  camera: P('<path d="M15 10l5-3v10l-5-3z"/><rect x="2" y="6" width="13" height="12" rx="2"/>'),
  speaker: P('<rect x="5" y="2" width="14" height="20" rx="2"/><circle cx="12" cy="14" r="4"/><path d="M12 6h.01"/>'),
  watch: P('<circle cx="12" cy="12" r="6"/><path d="M9 3h6l1 3H8zM8 18l1 3h6l1-3"/>'),
  console: P('<path d="M6 11h4M8 9v4M15 12h.01M18 10h.01"/><rect x="2" y="6" width="20" height="12" rx="6"/>'),
  iot: P('<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>'),
  fan: P('<circle cx="12" cy="12" r="2"/><path d="M12 10c0-4 1-7 4-7s3 4-2 7M14 12c4 0 7 1 7 4s-4 3-7-2M12 14c0 4-1 7-4 7s-3-4 2-7M10 12c-4 0-7-1-7-4s4-3 7 2"/>'),
  light: P('<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z"/>'),
  ac: P('<rect x="2" y="5" width="20" height="9" rx="2"/><path d="M6 18c0 1 1 2 2 2M12 17v3M18 18c0 1-1 2-2 2M6 10h12"/>'),
  printer: P('<path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>'),
  unknown: P('<circle cx="12" cy="12" r="9"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01"/>'),
  volOn: P('<path d="M11 5 6 9H2v6h4l5 4zM15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>'),
  volOff: P('<path d="M11 5 6 9H2v6h4l5 4zM22 9l-6 6M16 9l6 6"/>'),
  snap: P('<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>'),
  rec: P('<circle cx="12" cy="12" r="7" fill="currentColor"/>'),
  stop: P('<rect x="6" y="6" width="12" height="12" rx="1.5" fill="currentColor"/>'),
};
const kindIc = (k) => I[k] || (k === "router" ? I.router : I.unknown);
const FLOOR_C = { "Tầng trệt": "var(--f0)", "Tầng 1": "var(--f1)", "Tầng 2": "var(--f2)" };
const floorC = (f) => FLOOR_C[f] || "var(--f3)";
const PEOPLE_C = ["#3366ff", "#f97316", "#10b981", "#8b5cf6", "#ec4899", "#0ea5e9"];
const DAYS = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
const ini = (n) => String(n || "?").trim().split(/\s+/).map((w) => w[0]).slice(-2).join("").toUpperCase();

/* ---------- Trạng thái ---------- */
// Mốc thao tác cuối lưu theo máy: tải lại trang / mở lại app KHÔNG tính là "đang dùng" nên không tự gia hạn phiên.
const actGet = () => { try { return +localStorage.getItem("wn_act") || 0; } catch { return 0; } };
const actSet = () => { S.lastAct = Date.now(); try { localStorage.setItem("wn_act", String(S.lastAct)); } catch {} };
const S = { me: null, d: null, tab: "home", q: "", floor: "all", iotOpen: {}, _tabChanged: true, busy: false, log: [], inv: null, at: 0, err: null, lastHidden: 0, lastAct: actGet(), cam: { loading: false, gatewayUrl: "", streams: [], pcs: {}, recs: {}, muted: {}, error: null, alarmOn: false } };
// Công tắc chức năng xem camera: false = tạm gỡ (giữ nguyên code). Bật lại: đổi thành true và đặt biến CAM_ENABLED=1 ở backend
const CAMERA_ON = false;
const noCam = (a) => (CAMERA_ON ? a : a.filter((t) => (Array.isArray(t) ? t[0] : t) !== "cameras"));
const ADMIN_TABS = noCam([["home", "Tổng quan", "home"], ["devices", "Thiết bị", "devices"], ["wifi", "WiFi", "wifi"], ["cameras", "Camera", "camera"], ["insight", "Hoạt động", "clock"], ["log", "Nhật ký", "log"], ["news", "Tính năng mới", "spark"], ["settings", "Cài đặt", "gear"]]);
// Mục cũ đã gộp: Gia đình → Thiết bị (Các con), Hẹn giờ → WiFi & Hẹn giờ, Dữ liệu → mở từ Nhật ký
const TAB_ALIAS = { family: "devices", rules: "wifi" };
const PARENT_TABS = noCam([["home", "Điều khiển", "power"], ["family", "Các con", "family"], ["devices", "Thiết bị", "devices"], ["cameras", "Camera", "camera"], ["news", "Tính năng mới", "spark"], ["settings", "Tài khoản", "user"]]);
// Điện thoại: 5 tab, mỗi tab một việc — Mạng (bật/tắt, bấm 1 lần + chặn game nhanh, hẹn giờ) · WiFi (từng WiFi, modem, router, giờ nghỉ) · Chặn (game, máy đang chặn, các con) · Thiết bị · Thêm (hoạt động, nhật ký, tin mới, cài đặt)
const MOBILE_TABS = [["home", "Tổng quan", "power"], ["wifi", "WiFi", "wifi"], ["block", "Chặn", "lock"], ["devices", "Thiết bị", "devices"], ["more", "Thêm", "gear"]];
const MOBILE_ADMIN = MOBILE_TABS.map((t) => t[0]);
const EMBED = document.documentElement.classList.contains("embed");
const PHONE_MQ = matchMedia(EMBED ? "(max-width:639px)" : "(max-width:719px)");
const isPhone = () => PHONE_MQ.matches;
// Ba Mẹ ngang quyền Xuân San: cùng giao diện, cùng chức năng. isOwner chỉ còn dùng cho eWeb + kho dữ liệu thô.
const isOwner = () => S.me?.role === "admin";
const isAdmin = () => !!S.me;
// Quản lý các con / thiết bị / giờ nghỉ / giới hạn giờ: Xuân San và Ba Mẹ đều dùng được
const canFamily = () => !!S.me;
const tabs = () => (isAdmin() ? ADMIN_TABS : PARENT_TABS);
// Số đỏ trên mục: Thiết bị = số máy đang chặn; Tính năng mới = số cập nhật chưa xem
const tabBadge = (k, blockedN) => { const n = k === "devices" || k === "block" ? blockedN : k === "news" && typeof newsUnseen === "function" ? newsUnseen() : 0; return n ? `<span class="badge">${n}</span>` : ""; };

/* ---------- API ---------- */
async function api(path, opt = {}) {
  const ctl = new AbortController();
  const to = setTimeout(() => ctl.abort(), opt.timeout || 30000);
  try {
    const r = await fetch("/api" + path, {
      method: opt.method || (opt.body ? "POST" : "GET"),
      headers: { ...(opt.body ? { "Content-Type": "application/json" } : {}), ...(Date.now() - S.lastAct < 60000 ? { "x-active": "1" } : {}) },
      body: opt.body ? JSON.stringify(opt.body) : undefined,
      credentials: "same-origin",
      signal: ctl.signal,
    });
    let j = {};
    try { j = await r.json(); } catch {}
    if (r.status === 401 && !path.startsWith("/login") && !path.startsWith("/webauthn/login") && path !== "/me" && path !== "/session") {
      clearInterval(S.poll);
      S.me = null; S.d = null; S.accounts = null; S.fidKeys = null; S._unread = null; S._news = null;
      closeSheet(); destroyCamPcs(); toggleWebSiren(false);
      renderLogin();
      throw new Error("Phiên đăng nhập đã hết");
    }
    if (!r.ok) throw new Error(j.error || "Lỗi " + r.status);
    return j;
  } catch (e) {
    if (e.name === "AbortError") throw new Error("Máy chủ phản hồi chậm, thử lại nhé");
    if (e instanceof TypeError) throw new Error("Mất kết nối mạng");
    throw e;
  } finally { clearTimeout(to); }
}
function toast(m, err) {
  const t = $("#toast"); t.textContent = m; t.className = "toast show" + (err ? " err" : "");
  clearTimeout(t._t); t._t = setTimeout(() => (t.className = "toast"), err ? 4500 : 2400);
}
async function act(btn, fn, ok) {
  const old = btn ? btn.innerHTML : ""; if (btn) { btn.disabled = true; btn.innerHTML = '<span class="spin"></span>'; }
  try { const r = await fn(); if (ok) toast(ok); return r; }
  catch (e) { toast(e.message, 1); throw e; }
  finally { if (btn && btn.isConnected) { btn.disabled = false; btn.innerHTML = old; } }
}

/* ---------- Tiện ích hiển thị ---------- */
function ago(ms) { if (!ms) return "—"; const s = Math.round((Date.now() - ms) / 1000); if (s < 45) return "vừa xong"; const m = Math.round(s / 60); if (m < 60) return m + " phút trước"; const h = Math.round(m / 60); if (h < 24) return h + " giờ trước"; return Math.round(h / 24) + " ngày trước"; }
function dur(min) { min = Math.max(0, Math.round(min)); return min >= 60 ? `${Math.floor(min / 60)}h${String(min % 60).padStart(2, "0")}` : `${min}′`; }
const left = (ms) => dur((ms - Date.now()) / 60000);
function bytes(b) { if (!b) return "0 B"; const u = ["B", "KB", "MB", "GB", "TB"]; let i = 0; while (b >= 1024 && i < 4) { b /= 1024; i++; } return b.toFixed(b < 10 && i ? 1 : 0) + " " + u[i]; }
function sig(r) { if (r == null) return ""; const n = r >= -55 ? 4 : r >= -65 ? 3 : r >= -75 ? 2 : 1; return `<span class="sig" title="${r} dBm">${[1, 2, 3, 4].map((i) => `<i class="${i <= n ? "f" : ""}"></i>`).join("")}</span>`; }
const fmtMac = (m) => (String(m || "").toUpperCase().match(/.{2}/g) || [String(m || "—")]).join(":");
const timeVN = (t) => new Date(t).toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", hour: "2-digit", minute: "2-digit", day: "2-digit", month: "2-digit" });

/* ---------- Dữ liệu suy ra ---------- */
function clients() { const out = []; (S.d?.routers || []).forEach((r) => r.clients.forEach((c) => out.push({ ...c, floor: r.floor, gid: r.gid }))); return out; }
const blockedSet = () => new Set((S.d?.blocked || []).map((b) => b.mac));
const person = (id) => (S.d?.people || []).find((p) => p.id === id);
const pColor = (p) => PEOPLE_C[(p?.color ?? 0) % PEOPLE_C.length];
function devName(mac) { const c = clients().find((x) => x.mac === mac); if (c) return c.name; const k = (S.d?.known || []).find((x) => x.mac === mac); return k?.name || fmtMac(mac); }
function personDevices(pid) { const on = clients().filter((c) => c.owner === pid); const onSet = new Set(on.map((c) => c.mac)); const off = (S.d?.known || []).filter((k) => k.owner === pid && !onSet.has(k.mac)); return { on, off, all: [...on.map((c) => c.mac), ...off.map((k) => k.mac)] }; }
function personBlocked(pid) { const { all } = personDevices(pid); const b = blockedSet(); return all.length > 0 && all.every((m) => b.has(m)); }
function tempOf(key) { return (S.d?.temps || []).find((t) => t.key === key); }
const usedMin = (macs) => macs.reduce((a, m) => Math.max(a, S.d?.usage?.[m] || 0), 0);
function quotaOf(pid) { return (S.d?.rules || []).find((r) => r.type === "quota" && r.enabled && r.target?.kind === "person" && r.target.id === pid); }

/* ---------- Tải dữ liệu (nhanh trước, mới sau) ---------- */
let inflight = null, _loadSeq = 0, _lastPing = Date.now(), _logoutP = null, _locking = false;
async function load(mode) {
  if (inflight && (!mode || mode === "fast")) return inflight;
  const seq = ++_loadSeq;
  const path = mode === "fast" ? "/view?fast=1" : mode === "force" ? "/refresh" : "/view";
  const p = (async () => {
    try {
      const d = await api(path, mode === "force" ? { method: "POST", timeout: 45000 } : {});
      if (seq < _loadSeq) return;
      S.d = d; S.me = d.me; S.err = null; S.at = Date.now();
      if (Date.now() - S.lastAct < 60000) _lastPing = Date.now();
    } catch (e) { if (seq < _loadSeq) return; S.err = e.message; if (!S.d) throw e; }
    finally { if (inflight === p) inflight = null; }
    if (!S.me || seq < _loadSeq) return;
    if (S.tab === "cameras") {
      const sub = $(".top .sub");
      if (sub) {
        const stale = !S.d || Date.now() - S.d.at > 90000;
        sub.innerHTML = `<span class="live ${stale || S.err ? "stale" : ""}"></span>${S.err ? esc(S.err) : S.d ? `Cập nhật ${ago(S.d.at)}` : "Đang tải…"}`;
      }
      syncBlockedBadge();
    } else {
      render();
    }
    if (S.d?.routers) { const on = S.d.routers.filter((r) => r.online).length, n = S.d.routers.length, bl = S.d.blocked?.length || 0; toHub(`${on}/${n} router online · ${S.d.routers.reduce((a, r) => a + (r.clients?.length || 0), 0)} thiết bị`, on === n ? "ok" : "warn", on < n ? `${n - on} router mất kết nối` : bl ? `${bl} thiết bị đang chặn` : ""); }
  })();
  inflight = p;
  return p;
}
function startPolling() {
  clearInterval(S.poll);
  S.poll = setInterval(() => {
    if (document.hidden || !S.me) return;
    if ($("#scrim").classList.contains("show")) {
      if (Date.now() - S.lastAct < 60000 && Date.now() - _lastPing > 4 * 60000) {
        _lastPing = Date.now();
        api("/me").catch(() => {});
      }
      return;
    }
    load();
  }, 15000);
}
// Tự thoát sau 15 phút không thao tác (mọi tài khoản). Server cũng tự hết phiên — xem api.mts.
const IDLE_MS = 15 * 60000;
const idleTooLong = () => Date.now() - S.lastAct > IDLE_MS;
["pointerdown", "keydown", "touchstart"].forEach((ev) => document.addEventListener(ev, actSet, { capture: true, passive: true }));
setInterval(() => { if (S.me && idleTooLong()) lockNow(); }, 30000);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) { S.lastHidden = Date.now(); return; }
  if (!S.me) return;
  if (idleTooLong()) { lockNow(); return; }
  if (Date.now() - S.at > 10000) load();
});
async function lockNow() {
  if (_locking) return;
  _locking = true;
  try {
    clearInterval(S.poll);
    closeSheet(); destroyCamPcs(); toggleWebSiren(false);
    const uid = S.me ? (S.me.role === "admin" ? S.me.uid : "bame") : null;
    S.me = null; S.d = null; S.accounts = null; S.fidKeys = null; S._unread = null; S._news = null;
    _logoutP = api("/logout", { method: "POST" }).catch(() => {});
    renderLogin(uid);
  } finally { _locking = false; }
}

/* ---------- Đăng nhập ---------- */
let _loginKb = null, _loginSeq = 0;
async function renderLogin(pre) {
  const seq = ++_loginSeq;
  if (_loginKb) { document.removeEventListener("keydown", _loginKb); _loginKb = null; }
  toHub("Chưa đăng nhập", "idle");
  clearInterval(S.poll);
  let users = [];
  try { users = (await api("/users")).users; } catch (e) { users = []; }
  if (seq !== _loginSeq || S.me) return;
  let uid = pre || localStorage.getItem("wn_uid") || users[0]?.id || "";
  if (!users.some((u) => u.id === uid)) uid = users[0]?.id || "";
  let pin = "", loggingIn = false;
  // Số chữ số của tài khoản đang chọn: quản trị đặt được 4–8 số, ô Ba Mẹ là 4 số. Đủ số là tự đăng nhập.
  const need = () => Math.min(8, Math.max(4, Number(users.find((u) => u.id === uid)?.len) || 4));
  const root = $("#root");
  const draw = () => {
    root.innerHTML = `<div class="login"><div class="card">
      <img src="/icon.svg" width="56" height="56" alt="" style="border-radius:16px">
      <h1>WiFi Nhà</h1><div class="sub">Chọn tài khoản và nhập mã PIN</div>
      <div class="who">${users.map((u, i) => `<button type="button" data-u="${u.id}" class="${u.id === uid ? "on" : ""}"><span class="av round" style="background:${PEOPLE_C[i % 6]}">${esc(ini(u.name))}</span>${esc(u.name)}</button>`).join("") || '<div class="err" role="alert">Không tải được danh sách tài khoản</div>'}</div>
      <div class="pinbox" id="pb" aria-label="Mã PIN, ${pin.length}/${need()} chữ số">${Array.from({ length: need() }, (_, i) => i).map((i) => `<i class="${i < pin.length ? "f" : ""}"></i>`).join("")}</div>
      <div class="err" id="le" role="alert"></div>
      <div class="keypad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<button type="button" data-k="${n}">${n}</button>`).join("")}<button type="button" class="k-ghost" data-k="c">Xoá</button><button type="button" data-k="0">0</button><button type="button" class="k-ghost" data-k="b" aria-label="Xoá một số">⌫</button></div>
      ${typeof fidLoginBtn === "function" ? fidLoginBtn() : ""}
    </div></div>`;
    $$("[data-u]").forEach((b) => (b.onclick = () => { if (loggingIn) return; uid = b.dataset.u; pin = ""; draw(); }));
    $$("[data-k]").forEach((b) => (b.onclick = () => key(b.dataset.k)));
    if (typeof fidBindLogin === "function") fidBindLogin((me) => done(me, me.role === "admin" ? me.uid : "bame"), draw);
  };
  const done = (me, u) => {
    localStorage.setItem("wn_uid", u); actSet(); S.me = me; S.tab = "home"; S._unread = null; S._news = null; S.accounts = null; S.fidKeys = null;
    if (_loginKb) { document.removeEventListener("keydown", _loginKb); _loginKb = null; }
    boot();
  };
  const key = async (k) => {
    if (loggingIn || S.me) return;
    if (k === "c") pin = ""; else if (k === "b") pin = pin.slice(0, -1); else if (pin.length < need()) pin += k;
    const pb = $("#pb");
    if (pb) pb.setAttribute("aria-label", `Mã PIN, ${pin.length}/${need()} chữ số`);
    $$("#pb i").forEach((x, i) => x.classList.toggle("f", i < pin.length));
    if (pin.length === need()) {
      loggingIn = true;
      try {
        if (_logoutP) await _logoutP;
        const r = await api("/login", { body: { uid, pin } });
        done(r.me, uid);
      } catch (e) {
        if ($("#le")) $("#le").textContent = e.message;
        const box = $("#pb");
        if (box) { box.classList.remove("shake"); void box.offsetWidth; box.classList.add("shake"); }
        pin = "";
        setTimeout(() => { if ($("#pb")) $("#pb").setAttribute("aria-label", `Mã PIN, 0/${need()} chữ số`); $$("#pb i").forEach((x) => x.classList.remove("f")); }, 300);
      } finally { loggingIn = false; }
    }
  };
  const kb = (e) => { if (S.me || !$("#pb") || seq !== _loginSeq) return; if (/^\d$/.test(e.key)) key(e.key); else if (e.key === "Backspace") key("b"); };
  _loginKb = kb;
  document.addEventListener("keydown", kb);
  draw();
}

/* ---------- Khung app ---------- */
function shell() {
  const T = tabs();
  const blockedN = S.d?.blocked?.length || 0;
  const mob = isAdmin() ? MOBILE_TABS : T;
  const moreOn = isAdmin() && !MOBILE_ADMIN.includes(S.tab);
  $("#root").innerHTML = `<div class="shell ${isAdmin() ? "" : "simple"}">
    <aside class="side">
      <div class="brand"><img src="/icon.svg" alt=""><div><b>WiFi Nhà</b><small>3 tầng · Ruijie</small></div></div>
      ${T.map(([k, l, ic]) => `<button class="nav ${S.tab === k ? "on" : ""}" data-tab="${k}" data-tip="${l}" title="${l}" aria-label="${l}">${I[ic]}<span>${l}</span>${tabBadge(k, blockedN)}</button>`).join("")}
      <div class="grow"></div>
      ${isOwner() ? `<button class="nav" id="bell" data-tip="Thông báo" title="Thông báo" aria-label="Thông báo">${I.bell}<span>Thông báo</span>${S.d?.notif?.unread ? `<span class="badge">${S.d.notif.unread}</span>` : ""}</button>` : ""}
      <button class="nav" id="themeBtn" data-tip="Giao diện" title="Đổi giao diện" aria-label="Đổi giao diện">${getTheme() === "dark" ? I.sun : I.moon}<span>${getTheme() === "dark" ? "Giao diện Sáng" : "Giao diện Tối"}</span></button>
      <div class="me"><span class="av round" style="background:var(--pri);color:var(--pri-ink)">${esc(ini(S.me.name))}</span><div><b>${esc(S.me.name)}</b><small>${isOwner() ? "Quản trị" : "Ba Mẹ · toàn quyền"}</small></div><button class="btn ghost sm icon" id="lo" title="Đăng xuất" aria-label="Đăng xuất">${I.out}</button></div>
    </aside>
    <div>
      <header class="mtop" id="mtop"><img src="/icon.svg" alt=""><b id="mt">WiFi Nhà</b><button class="btn ghost icon" id="themeBtn2" aria-label="Đổi giao diện">${getTheme() === "dark" ? I.sun : I.moon}</button>${isOwner() ? `<button class="btn ghost icon" id="bell2" aria-label="Thông báo" style="position:relative">${I.bell}${S.d?.notif?.unread ? `<span class="badge" style="position:absolute;top:2px;right:2px;min-width:18px;height:18px;font-size:11px">${S.d.notif.unread}</span>` : ""}</button>` : ""}<button class="btn ghost icon" id="rf2" aria-label="Làm mới">${I.refresh}</button><button class="btn ghost icon" id="lo2" aria-label="Đăng xuất" title="Đăng xuất">${I.out}</button></header>
      <nav class="tnav" aria-label="Mục">
        <div class="tnav-tabs">${T.map(([k, l, ic]) => `<button class="tn ${S.tab === k ? "on" : ""}" data-tab="${k}" title="${l}" aria-label="${l}">${I[ic]}<span>${l}</span>${tabBadge(k, blockedN)}</button>`).join("")}</div>
        <div class="tnav-act">${isOwner() ? `<button class="btn ghost icon" id="bell3" aria-label="Thông báo">${I.bell}${S.d?.notif?.unread ? `<span class="badge">${S.d.notif.unread}</span>` : ""}</button>` : ""}<button class="btn ghost icon" id="themeBtn3" aria-label="Đổi giao diện">${getTheme() === "dark" ? I.sun : I.moon}</button><button class="btn ghost icon" id="lo3" aria-label="Đăng xuất" title="Đăng xuất">${I.out}</button></div>
      </nav>
      <main class="main"><div class="page" id="page"></div></main>
    </div>
    <nav class="tabbar" aria-label="Thanh điều hướng">${mob.map(([k, l, ic]) => `<button class="${S.tab === k || (k === "more" && moreOn) ? "on" : ""}" data-tab="${k}" aria-label="${l}">${I[ic]}<span>${l}</span>${tabBadge(isAdmin() && k === "devices" ? "" : k, blockedN)}</button>`).join("")}</nav>
  </div>`;
  $$("[data-tab]").forEach((b) => (b.onclick = () => go(b.dataset.tab)));
  const askLogout = async () => { if (await confirmBox("Đăng xuất khỏi WiFi Nhà?", "Phiên hiện tại sẽ đóng lại. Lần sau mở lại bằng Face ID hoặc mã PIN.", "Đăng xuất", true)) lockNow(); };
  window._askLogout = askLogout;
  $("#lo").onclick = askLogout;
  if ($("#lo2")) $("#lo2").onclick = askLogout;
  if ($("#bell")) $("#bell").onclick = notifSheet;
  ["#bell2", "#bell3"].forEach((id) => { if ($(id)) $(id).onclick = notifSheet; });
  ["#themeBtn", "#themeBtn2", "#themeBtn3"].forEach((id) => { if ($(id)) $(id).onclick = () => toggleTheme(); });
  $("#lo3").onclick = askLogout;
  $("#rf2").onclick = () => refresh($("#rf2"));
  const scroller = $("#sa-scroll");
  (scroller || window).onscroll = () => $("#mtop")?.classList.toggle("scrolled", (scroller ? scroller.scrollTop : scrollY) > 4);
}
function go(t) {
  if (t === "more") return moreSheet();
  if (t === "cameras" && !CAMERA_ON) t = "home";
  // Gộp tab chỉ áp dụng cho Xuân San; Ba Mẹ vẫn có tab "Các con" riêng
  if (isAdmin()) {
    if (t === "family") S.devTab = "people";
    t = TAB_ALIAS[t] || t;
  }
  if (S.tab === "cameras" && t !== "cameras") destroyCamPcs();
  S.tab = t; S._tabChanged = true; shell(); render(); scrollTo({ top: 0 });
  if (t === "log") loadLog();
  if (t === "news") newsOpened();
  if (t === "data" && !S.inv) loadInv();
  if (t === "insight") loadInsight();
  if (t === "cameras") loadCameras();
}
function moreSheet() {
  sheet(`<div class="grab"></div><div class="sheet-h"><div class="t"><h3>Thêm</h3></div><button class="btn ghost icon" type="button" data-close aria-label="Đóng">${I.x}</button></div><div class="list">${ADMIN_TABS.filter((t) => !MOBILE_ADMIN.includes(t[0])).map(([k, l, ic]) => `<button class="row" data-go="${k}"><span class="av soft">${I[ic]}</span><span class="nm">${l}</span>${I.chev}</button>`).join("")}</div>`);
  $$("[data-close]", $("#sheet")).forEach((b) => (b.onclick = closeSheet));
  $$("[data-go]").forEach((b) => (b.onclick = () => { closeSheet(); go(b.dataset.go); }));
}
async function refresh(btn) { await act(btn, async () => { await load("force"); if (S.tab === "cameras") await loadCameras(); }, "Đã cập nhật dữ liệu mới nhất").catch(() => {}); }

function header(title, extra = "") {
  const stale = !S.d || Date.now() - S.d.at > 90000;
  return `<div class="top"><div><h1>${title}</h1><div class="sub"><span class="live ${stale || S.err ? "stale" : ""}"></span>${S.err ? esc(S.err) : S.d ? `Cập nhật ${ago(S.d.at)}` : "Đang tải…"}</div></div><div class="grow"></div>${extra}<button class="btn hide-m" id="rf">${I.refresh}Làm mới</button></div>`;
}

function syncBlockedBadge() {
  const n = S.d?.blocked?.length || 0;
  $$('[data-tab="devices"],[data-tab="block"]').forEach((tab) => {
    if (isAdmin() && tab.closest(".tabbar") && tab.dataset.tab === "devices") return;
    let bg = $(".badge", tab);
    if (n > 0) {
      if (!bg) { bg = document.createElement("span"); bg.className = "badge"; tab.appendChild(bg); }
      bg.textContent = n;
    } else bg?.remove();
  });
}

function render() {
  if (!S.me) return;
  if (!$("#page")) shell();
  const pg = $("#page");
  if (!S.d) { pg.innerHTML = header("Đang tải") + `<div class="grid g3"><div class="skel"></div><div class="skel"></div><div class="skel"></div></div>`; return; }
  const V = isAdmin()
    ? { home: () => (isPhone() ? vHomePhone() : vHome()), block: vBlock, devices: vDevices, cameras: vCameras, wifi: vWifiAll, data: vData, insight: vInsight, log: vLog, news: vNews, settings: vSettings }
    : { home: vParentHome, family: vFamily, devices: vParentDevices, cameras: vCameras, news: vNews, settings: vSettings };
  const fn = V[S.tab] || V.home;
  const qEl = document.activeElement?.id === "q" ? document.activeElement : null;
  const keepQ = qEl ? [qEl.selectionStart, qEl.selectionEnd] : null;
  pg.toggleAttribute("data-no-list-anim", !S._tabChanged);
  pg.innerHTML = fn();
  S._tabChanged = false;
  if (typeof mountSessionBar === "function") mountSessionBar(pg);
  const rf = $("#rf"); if (rf) rf.onclick = () => refresh(rf);
  bind(pg);
  if (keepQ) { const q = $("#q"); if (q) { q.focus(); q.setSelectionRange(keepQ[0], keepQ[1]); } }
  // cập nhật badge chặn + chuông (không vẽ lại #page để tránh đứt luồng đang xem)
  syncBlockedBadge();
  const u = S.d.notif?.unread || 0;
  if (isOwner() && S._unread !== u) {
    S._unread = u;
    ["#bell", "#bell3"].forEach((id) => { const b1 = $(id); if (b1) { let bg = $(".badge", b1); if (u) { if (!bg) { bg = document.createElement("span"); bg.className = "badge"; b1.appendChild(bg); } bg.textContent = u; } else bg?.remove(); } });
    const b2 = $("#bell2"); if (b2) { let bg = $(".badge", b2); if (u) { if (!bg) { bg = document.createElement("span"); bg.className = "badge"; bg.style.cssText = "position:absolute;top:2px;right:2px;min-width:18px;height:18px;font-size:11px"; b2.appendChild(bg); } bg.textContent = u; } else bg?.remove(); }
  }
}

/* ---------- Trang: Tổng quan (admin) ---------- */
function vHome() {
  const R = S.d.routers, cl = clients();
  const on = R.filter((r) => r.online).length;
  const err = S.d.errors?.length ? `<div class="alert bad">${I.alert}<div><b>Một số dữ liệu chưa tải được</b><br>${esc(S.d.errors[0])}</div></div>` : "";
  return header("Tổng quan") + err + `<div class="dash">
  <div class="d-full d-kpi"><div class="grid g4">
    ${kpi(I.router, "Bộ phát hoạt động", `${on}/${R.length}`, on === R.length ? "Tất cả hoạt động" : "Có bộ phát mất kết nối", on === R.length ? "var(--ok)" : "var(--bad)")}
    ${kpi(I.devices, "Thiết bị kết nối", cl.length, `${cl.filter((c) => c.kind !== "iot" && c.kind !== "camera").length} máy dùng · ${cl.filter((c) => c.kind === "iot" || c.kind === "camera").length} IoT`, "var(--pri)")}
    ${kpi(I.lock, "Đang chặn", S.d.blocked.length, S.d.temps.length ? `${S.d.temps.length} chặn tạm thời` : "thiết bị", "var(--bad)")}
    ${kpi(I.clock, "Hẹn giờ", S.d.rules.filter((r) => r.enabled).length, "lịch đang bật", "var(--f2)")}
  </div></div>
  <div class="d-8">${netHero()}</div><div class="d-8">${sceneKeys()}</div><div class="d-4 d-tall">${timerCard()}</div>
  ${dashPair(`<div class="d-stack">${appBlockCard()}${liveCard()}</div>`, `<div class="d-stack">${wifiHomeCard()}${familyHomeCard()}</div>`)}
  <div class="d-full"><div class="grid g3 routers">${R.map(routerCard).join("")}</div></div>
  </div>`;
}
// Điện thoại · tab Mạng: điều khiển mạng (bật/tắt + cho thêm giờ, bấm 1 lần kèm nút chặn/mở game nhanh, hẹn giờ)
function vHomePhone() {
  const err = S.d.errors?.length ? `<div class="alert bad">${I.alert}<div><b>Một số dữ liệu chưa tải được</b><br>${esc(S.d.errors[0])}</div></div>` : "";
  return header("Tổng quan") + err + `<div class="m-stack">${netHero()}${sceneKeys()}${timerCard()}</div>`;
}
// Tab Chặn: chặn game & nội dung + máy đang bị chặn + các con
function vBlock() {
  return header("Chặn") + `<div class="m-stack">${blockHub()}${familyMini() || ""}</div>`;
}
// Gom 1 chỗ (anh San chốt 29/11): chặn game (NextDNS) + bóp mạng từng máy + danh sách máy đang truy cập kèm trạng thái
function blockHub() {
  return `<div class="lbl" style="margin:2px 4px 8px">Chặn game & bóp mạng</div>${appBlockCard()}${liveCard()}`;
}
function liveCard() {
  const bs = new Set(S.d.blocked.map((b) => b.mac)), ex = new Set(S.d.exempt || []), seen = new Set();
  // Thiết bị IoT (camera, đồ thông minh, máy trên WiFi IoT) không hiện ở đây (anh San chốt 29/11) — vẫn luôn được miễn bóp ở server
  const iot = (c) => ["iot", "camera", "fan", "light", "ac", "printer", "router"].includes(c.kind) || /iot/i.test(c.ssid || "");
  const cl = clients().filter((c) => !iot(c) && !seen.has(c.mac) && seen.add(c.mac));
  // máy đang bị bóp nhưng không online vẫn hiện để trả mạng được
  S.d.blocked.forEach((b) => { if (!seen.has(b.mac) && !iot(b)) { seen.add(b.mac); cl.push({ mac: b.mac, name: b.name, kind: b.kind, kindVi: S.d.kinds?.[b.kind] || "", floor: b.floor, off: true }); } });
  const rank = (c) => (bs.has(c.mac) ? 0 : ex.has(c.mac) ? 2 : 1);
  cl.sort((a, b) => rank(a) - rank(b) || String(a.name).localeCompare(String(b.name), "vi"));
  const nB = cl.filter((c) => bs.has(c.mac)).length, nOn = cl.filter((c) => !c.off).length;
  const row = (c) => {
    const b = bs.has(c.mac), e = !b && ex.has(c.mac);
    const kk = (S.d.kicked || []).includes(c.mac);
    const chip = b ? (kk ? '<span class="chip bad">Đã đá khỏi mạng</span>' : '<span class="chip bad">Đang bóp</span>') : e ? '<span class="chip">Miễn bóp</span>' : '<span class="chip ok">Bình thường</span>';
    const t = b ? S.d.blocked.find((x) => x.mac === c.mac)?.temp : null;
    const meta = [c.kindVi, c.floor, c.off ? "không online" : c.wired ? "Có dây" : c.ssid, t ? `tự trả sau ${left(t.until)}` : ""].filter(Boolean).map(esc).join(" · ");
    const kickBtn = !e && !kk ? `<button class="btn sm ghost" data-kick="${c.mac}" data-name="${esc(c.name)}" aria-label="Đá ${esc(c.name)} khỏi mạng" title="Đá khỏi mạng" style="color:var(--bad)">${I.x}<span class="lbl">Đá</span></button>` : "";
    const btn = b ? `<button class="btn sm green" data-unblock-dev="${c.mac}" aria-label="Trả mạng ${esc(c.name)}">${I.unlock}<span class="lbl">Trả mạng</span></button>${kickBtn}` : e ? "" : `<button class="btn sm red" data-pdev="${c.mac}" data-name="${esc(c.name)}" aria-label="Bóp mạng ${esc(c.name)}">${I.lock}<span class="lbl">Bóp</span></button>${kickBtn}`;
    return `<div class="row live-row" data-dev="${c.mac}"><span class="av" style="background:${b ? "var(--bad)" : e ? "var(--mute, #8a94a6)" : floorC(c.floor)}">${kindIc(c.kind)}</span><div style="min-width:0"><div class="nm"><span class="ell">${esc(c.name)}</span></div><div class="meta" style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-top:3px">${chip}<span class="ell" style="min-width:0">${meta}</span></div></div><div class="rr">${btn}</div></div>`;
  };
  return `<div class="card"><div class="card-h"><h2>Thiết bị đang truy cập</h2><div class="grow"></div><span class="chip">${nOn} online</span><span class="chip ${nB ? "bad" : ""}">${nB} đang bóp</span></div>
    <div class="meta" style="margin:-4px 0 8px">Bóp = máy đó vẫn nối WiFi nhưng mạng còn 1 Kbps. Chặn game = lọc tên miền game và giảm tốc cả WiFi gia đình còn 64 Kbps (trừ TV). Đá = văng khỏi WiFi, chỉ dùng khi nói không nghe. Máy của Xuân San được miễn; camera và đồ thông minh không hiện ở đây và không bao giờ bị bóp.</div>
    ${cl.length ? `<div class="list">${cl.map(row).join("")}</div>` : `<div class="empty"><b>Chưa thấy máy nào</b>Danh sách cập nhật mỗi 5 phút.</div>`}</div>`;
}
// Xoay/thu phóng qua ngưỡng điện thoại ↔ màn lớn: vẽ lại khung cho đúng bố cục
PHONE_MQ.addEventListener("change", () => { if (!S.me) return; if (!isPhone() && S.tab === "block") S.tab = "home"; shell(); render(); });
// 2 thẻ đứng cạnh nhau (mỗi thẻ nửa bề ngang); thiếu 1 thẻ thì thẻ còn lại chiếm trọn hàng
const dashPair = (a, b) => (a && b ? `<div class="d-6">${a}</div><div class="d-6">${b}</div>` : a || b ? `<div class="d-full">${a || b}</div>` : "");
const kpi = (ic, l, n, d, c) => `<div class="kpi"><div class="l"><span style="color:${c}">${ic}</span>${l}</div><div class="n">${n}</div><div class="d">${d}</div></div>`;
function routerCard(r) {
  const d = r.device || {};
  const ssOn = r.ssids.filter((s) => onAir(s)).length;
  return `<div class="card rt">
    <div class="rt-h"><div class="floor-ic" style="background:${floorC(r.floor)}">${I.router}</div><div class="t"><b>${esc(r.floor)}</b><div class="meta nowrap">${esc(r.name)} · ${esc(d.model || "—")}</div></div>
      <span class="chip ${r.online ? "ok" : "bad"}"><span class="dot"></span>${r.online ? "Online" : "Offline"}</span></div>
    <div class="stats"><div><b>${r.clients.length}</b><span>thiết bị</span></div><div><b>${ssOn}/${r.ssids.length}</b><span>WiFi bật</span></div><div><b>${r.blocked.length}</b><span>bị chặn</span></div></div>
    <div class="meta">LAN ${esc(d.localIp || "—")} · WAN ${esc(d.wanIp || "—")}${!r.online && d.lastOnline ? ` · online lần cuối ${ago(d.lastOnline)}` : ""}</div>
    ${d.newFirmware ? `<div><span class="chip warn">Có firmware mới ${esc(d.newFirmware.replace("ReyeeOS ", ""))}</span></div>` : ""}
    ${r.errors?.length ? `<div class="meta" style="color:var(--bad)">${esc(r.errors[0])}</div>` : ""}
    <div class="list rt-ss">${r.ssids.map((s) => `<div class="row" style="cursor:default;grid-template-columns:minmax(0,1fr) auto;padding:6px 0"><div style="min-width:0"><div class="nm"><span class="ell">${esc(s.name)}</span>${s.private ? '<span class="chip pri" style="height:18px">Riêng</span>' : s.iot || s.hidden ? '<span class="chip" style="height:18px">IoT</span>' : ""}</div></div><button class="sw ${onAir(s) ? "on" : ""}${offBySched(s) ? " sched" : ""}" role="switch" aria-checked="${onAir(s)}" aria-label="Bật/tắt ${esc(s.name)}" data-sched="${offBySched(s) ? 1 : 0}" data-wt="${s.id}" data-gid="${r.gid}" data-name="${esc(s.name)}" data-iot="${s.iot || s.hidden ? 1 : 0}"></button></div>`).join("")}</div>
    <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn sm" data-go="wifi" style="flex:1">${I.wifi}WiFi</button><button class="btn sm" ${isOwner() ? "" : "hidden"} data-eweb="${r.gid}" data-label="${esc(r.floor)}" style="flex:1" ${r.online ? "" : "disabled"}>${I.globe}eWeb</button><button class="btn sm red" ${isOwner() ? "" : "hidden"} data-reboot="${r.gid}" data-label="${esc(r.floor)}" style="flex:1">${I.power}Khởi động lại</button></div>
  </div>`;
}
function blockedCard() {
  const B = S.d.blocked;
  return `<div class="card"><div class="card-h"><h2>Đang bị bóp mạng</h2><div class="grow"></div><span class="chip ${B.length ? "bad" : ""}">${B.length}</span></div>
    ${B.length ? `<div class="list fade-list">${B.map((b) => `<div class="row" data-dev="${b.mac}"><span class="av" style="background:var(--bad)">${kindIc(b.kind)}</span><div style="min-width:0"><div class="nm">${esc(b.name)}</div><div class="meta">${b.temp ? `Tự mở sau <b class="num">${left(b.temp.until)}</b>` : "Chặn đến khi mở"}${b.owner && person(b.owner) ? ` · ${esc(person(b.owner).name)}` : ""}</div></div><div class="rr"><button class="btn sm green" data-unblock-dev="${b.mac}">${I.unlock}<span class="lbl">Mở</span></button></div></div>`).join("")}</div>`
    : `<div class="empty"><b>Không có máy nào bị bóp mạng</b>Bấm vào một thiết bị để bóp mạng hoặc giới hạn giờ.</div>`}</div>`;
}
// Thẻ Gia đình ở trang đầu: dùng chung cho tài khoản Xuân San và Ba Mẹ
const familyHomeCard = () => familyMini() || `<div class="card"><div class="card-h"><h2>Gia đình</h2></div><div class="empty">Chưa có thành viên</div></div>`;
function familyMini() {
  const ps = S.d.people;
  if (!ps.length) return isAdmin() ? `<div class="card"><div class="card-h"><h2>Gia đình</h2></div><div class="empty"><b>Chưa có thành viên</b>Thêm các em và gán thiết bị để khoá mạng theo người.<br><br><button class="btn pri sm" data-go="family">${I.plus}Thêm thành viên</button></div></div>` : "";
  return `<div class="card"><div class="card-h"><h2>Gia đình</h2><div class="grow"></div><button class="btn ghost sm" data-go="family">Xem ${I.chev}</button></div><div class="list">${ps.map((p) => { const pd = personDevices(p.id); const bl = personBlocked(p.id); return `<button class="row" data-go="family"><span class="av round" style="background:${pColor(p)}">${esc(ini(p.name))}</span><div style="min-width:0"><div class="nm">${esc(p.name)}</div><div class="meta">${pd.on.length} online · hôm nay ${dur(usedMin(pd.all))}</div></div><span class="chip ${bl ? "bad" : pd.on.length ? "ok" : ""}">${bl ? "Đang khoá" : pd.on.length ? "Online" : "Offline"}</span></button>`; }).join("")}</div></div>`;
}

function devRow(c, bs) {
  const p = person(c.owner);
  const iot = c.kind === "iot" || c.kind === "camera";
  return `<button class="row" data-dev="${c.mac}">
    <span class="av" style="background:${bs.has(c.mac) ? "var(--bad)" : iot ? "#94a3b8" : floorC(c.floor)}">${kindIc(c.kind)}</span>
    <div style="min-width:0"><div class="nm"><span class="ell">${esc(c.name)}</span>${c.guess ? '<span class="chip" style="height:20px">đoán</span>' : ""}</div>
      <div class="meta nowrap">${p ? `<b style="color:${pColor(p)}">${esc(p.name)}</b> · ` : ""}${esc(c.kindVi)}${c.vendor ? " · " + esc(c.vendor) : ""} · ${c.wired ? "Có dây" : `${esc(c.ssid)} ${esc(c.band)} ${sig(c.rssi)}`}</div></div>
    <div class="rr">${bs.has(c.mac) ? '<span class="chip bad">Bóp mạng</span>' : `<span class="meta hide-m num">${bytes(c.traffic)}</span>`}${I.chev}</div></button>`;
}

/* ---------- Sheet chi tiết thiết bị ---------- */
function devSheet(mac) {
  const c = clients().find((x) => x.mac === mac);
  const k = (S.d.known || []).find((x) => x.mac === mac);
  const b = S.d.blocked.find((x) => x.mac === mac);
  const name = c?.name || b?.name || k?.name || fmtMac(mac);
  const kind = c?.kind || b?.kind || k?.kind || "unknown";
  const owner = c?.owner ?? b?.owner ?? k?.owner ?? null;
  const used = S.d.usage?.[mac] || 0;
  const tmp = tempOf("device:" + mac);
  sheet(`<div class="grab"></div><div class="sheet-h"><span class="av" style="background:${b ? "var(--bad)" : floorC(c?.floor || k?.floor)};width:48px;height:48px">${kindIc(kind)}</span><div class="t"><h3>${esc(name)}</h3><p>${c ? `<span class="chip ok"><span class="dot"></span>Online · ${esc(c.floor)}</span>` : `<span class="chip">Offline</span>`} ${b ? `<span class="chip bad">${tmp ? "Mở sau " + left(tmp.until) : "Đang chặn"}</span>` : ""}</p></div><button class="btn ghost icon" type="button" data-close aria-label="Đóng">${I.x}</button></div>
    ${canFamily() ? `<div class="field two"><div><label class="lbl">Tên thiết bị</label><input class="inp" id="dn" maxlength="40" value="${esc(c?.guess ? "" : name)}" placeholder="${esc(name)}"></div>
      <div><label class="lbl">Của ai</label><select class="inp" id="do"><option value="">— Chưa gán —</option>${S.d.people.map((p) => `<option value="${p.id}" ${owner === p.id ? "selected" : ""}>${esc(p.name)}</option>`).join("")}</select></div></div>
      <button class="btn sm" id="ds" style="margin:-4px 0 16px">Lưu tên & chủ sở hữu</button>` : ""}
    <dl class="kv">
      <dt>Loại</dt><dd>${esc(c?.kindVi || S.d.kinds?.[kind] || "—")}${c?.vendor || k?.vendor ? " · " + esc(c?.vendor || k?.vendor) : ""}${c?.random ? " · MAC riêng tư" : ""}</dd>
      ${c ? `<dt>Kết nối</dt><dd>${c.wired ? "Có dây" : `${esc(c.ssid)} · ${esc(c.band)} · ${c.rssi} dBm`}</dd><dt>IP</dt><dd>${esc(c.ip)}</dd><dt>Dữ liệu</dt><dd>${bytes(c.traffic)} · online từ ${c.since ? timeVN(c.since) : "—"}</dd>` : `<dt>Thấy lần cuối</dt><dd>${k ? ago(k.lastSeen) + " · " + esc(k.floor) : "—"}</dd>`}
      <dt>Online hôm nay</dt><dd>${dur(used)}</dd>
      <dt>MAC</dt><dd class="num">${fmtMac(mac)}</dd>
    </dl>
    ${c?.random && isAdmin() ? `<div class="alert">${I.alert}<div>Máy này dùng <b>MAC riêng tư</b> nên không đọc được hãng. Mẹo: tắt WiFi trên máy nghi ngờ → thiết bị biến mất khỏi danh sách là đúng máy. Trên iPhone tắt "Địa chỉ Wi-Fi riêng tư" cho mạng nhà để nhận diện ổn định.</div></div>` : ""}
    <div class="lbl">${b ? "Đang bị bóp mạng (1 Kbps)" : "Bóp mạng: vẫn thấy WiFi, mạng gần như đứng (VPN không lách được)"}</div>
    ${b ? `<button class="btn green lg block" id="dub">${I.unlock}Trả mạng lại ngay</button>` : blockOpts()}
    ${!(S.d.exempt || []).includes(mac) && !(S.d.kicked || []).includes(mac) ? `<button class="btn sm ghost" id="dkick" style="margin-top:10px;color:var(--bad)">${I.x}Đá khỏi mạng (khi nói không nghe)</button>` : ""}
    ${canFamily() ? `<div class="lbl" style="margin-top:18px">Giới hạn thông minh</div><div class="opts"><button class="btn sm" id="dq">${I.clock}Giới hạn giờ/ngày</button><button class="btn sm" id="dw">${I.lock}Giờ nghỉ hằng ngày</button></div>` : ""}`);
  if ($("#dkick")) $("#dkick").onclick = () => kickSheet(mac, name || mac);
  $("[data-close]").onclick = closeSheet;
  if ($("#ds")) $("#ds").onclick = () => act($("#ds"), async () => { await api("/device", { body: { mac, name: $("#dn").value.trim(), owner: $("#do").value || null } }); await load("fresh"); closeSheet(); }, "Đã lưu");
  if ($("#dub")) $("#dub").onclick = () => act($("#dub"), async () => { await api("/unblock", { body: { target: { kind: "device", id: mac } } }); await load("fresh"); closeSheet(); }, `Đã mở chặn ${name}`);
  bindBlockOpts({ kind: "device", id: mac }, name);
  if ($("#dq")) $("#dq").onclick = () => ruleSheet({ type: "quota", target: { kind: owner ? "person" : "device", id: owner || mac }, minutes: 120 });
  if ($("#dw")) $("#dw").onclick = () => ruleSheet({ type: "block", target: { kind: owner ? "person" : "device", id: owner || mac }, from: "22:00", to: "06:00" });
}
const BLOCK_OPTS = [[30, "30 phút"], [60, "1 giờ"], [120, "2 giờ"], ["mid", "Đến 0h"], [0, "Đến khi mở"]];
function blockOpts() { return `<div class="qa">${BLOCK_OPTS.map(([m, l]) => `<button class="btn red" data-bm="${m}">${l}</button>`).join("")}</div>`; }
function bindBlockOpts(target, label, kick = false) {
  $$("[data-bm]").forEach((b) => (b.onclick = async () => {
    let m = b.dataset.bm;
    if (m === "mid") { const d = new Date(); const vnNow = new Date(Date.now() + 7 * 3600e3); m = Math.max(1, Math.round((24 * 60) - (vnNow.getUTCHours() * 60 + vnNow.getUTCMinutes()))); }
    m = Number(m);
    await act(b, async () => { await api("/block", { body: { target, minutes: m, kick } }); await load("fresh"); closeSheet(); }, `${kick ? "Đã đá khỏi mạng" : "Đã bóp mạng"} ${label}${m ? " · tự trả lại sau " + dur(m) : ""}`).catch(() => {});
  }));
}

/* ---------- Trang: Gia đình ---------- */
function vFamily(extra = "") {
  const ps = S.d.people;
  const add = canFamily() ? `<button class="btn pri" id="padd">${I.plus}<span>Thêm người</span></button>` : "";
  const routers = ""; // khởi động lại router chỉ Xuân San (ảnh hưởng cả WiFi riêng + IoT)
  return header(isAdmin() ? "Thiết bị" : "Các con", add) + extra + (ps.length ? `<div class="grid g3 fade-list">${ps.map(personCard).join("")}</div>`
    : `<div class="empty"><b>Chưa có thành viên</b>${canFamily() ? "Thêm từng em, rồi gán điện thoại / laptop / máy chơi game cho em đó. Sau đó có thể khoá mạng theo người, đặt giờ nghỉ, giới hạn số giờ mỗi ngày." : "Xuân San chưa thêm thành viên nào."}</div>`) + routers;
}
function personCard(p) {
  const pd = personDevices(p.id); const bl = personBlocked(p.id); const t = tempOf("person:" + p.id);
  const used = usedMin(pd.all); const q = quotaOf(p.id);
  const pct = q ? Math.min(100, (used / q.minutes) * 100) : 0;
  return `<div class="card person">
    <div class="person-h"><span class="av round" style="background:${pColor(p)};width:48px;height:48px;font-size:17px">${esc(ini(p.name))}</span><div class="t"><b>${esc(p.name)}</b><div class="meta">${pd.all.length} thiết bị · ${pd.on.length} đang online</div></div>
      ${canFamily() ? `<button class="btn ghost sm icon" data-pedit="${p.id}" aria-label="Sửa">${I.edit}</button>` : ""}</div>
    <div><div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:6px"><span class="meta">Online hôm nay</span><b class="num">${dur(used)}${q ? ` / ${dur(q.minutes)}` : ""}</b></div>${q ? `<div class="bar"><i style="width:${pct}%;background:${pct >= 100 ? "var(--bad)" : pct > 80 ? "var(--warn)" : "var(--pri)"}"></i></div>` : ""}</div>
    ${bl ? `<div class="alert bad" style="margin:0">${I.lock}<div><b>Đang khoá mạng</b>${t ? ` · tự mở sau ${left(t.until)}${t.reason ? ` (${esc(t.reason)})` : ""}` : ""}</div></div>` : ""}
    ${pd.all.length ? `<div class="meta">${[...pd.on, ...pd.off].slice(0, 4).map((x) => esc(x.name)).join(" · ")}${pd.all.length > 4 ? ` +${pd.all.length - 4}` : ""}</div>` : `<div class="meta" style="color:var(--warn)">Chưa gán thiết bị — vào Thiết bị để gán</div>`}
    ${bl ? `<button class="btn green lg block" data-punblock="${p.id}">${I.unlock}Mở mạng cho ${esc(p.name)}</button>`
      : `<div class="qa" style="grid-template-columns:repeat(3,minmax(0,1fr))">${[[30, "30′"], [60, "1 giờ"], [0, "Khoá"]].map(([m, l]) => `<button class="btn red" data-pblock="${p.id}" data-m="${m}" ${pd.all.length ? "" : "disabled"}>${l}</button>`).join("")}</div>`}
  </div>`;
}
function personSheet(p) {
  const pd = p ? personDevices(p.id) : null;
  sheet(`<div class="grab"></div><div class="sheet-h"><div class="t"><h3>${p ? "Sửa thành viên" : "Thêm thành viên"}</h3><p>Gán thiết bị trong trang Thiết bị (bấm vào thiết bị → Của ai).</p></div><button class="btn ghost icon" type="button" data-close aria-label="Đóng">${I.x}</button></div>
    <div class="field"><label class="lbl">Tên</label><input class="inp" id="pn" maxlength="30" value="${esc(p?.name || "")}" placeholder="vd: Bé Na"></div>
    ${p ? `<div class="lbl">Thiết bị của ${esc(p.name)}</div><div class="list" style="margin-bottom:8px">${[...pd.on, ...pd.off].map((x) => `<button class="row" data-dev="${x.mac}"><span class="av soft">${kindIc(x.kind)}</span><div class="nm">${esc(x.name)}</div>${I.chev}</button>`).join("") || '<div class="meta">Chưa có</div>'}</div>
      <div class="opts"><button class="btn sm" id="pq">${I.clock}Giới hạn giờ/ngày</button><button class="btn sm" id="pw">${I.lock}Giờ nghỉ</button></div>` : ""}
    <div class="foot">${p ? `<button class="btn red" id="pdel">${I.trash}Xoá</button>` : ""}<button class="btn pri" id="psave">Lưu</button></div>`);
  $("[data-close]").onclick = closeSheet;
  $$("[data-dev]", $("#sheet")).forEach((b) => (b.onclick = () => devSheet(b.dataset.dev)));
  $("#psave").onclick = () => act($("#psave"), async () => { await api("/people", { body: { id: p?.id, name: $("#pn").value } }); await load("fresh"); closeSheet(); }, "Đã lưu");
  if (p) {
    $("#pdel").onclick = async () => { if (await confirmBox(`Xoá ${esc(p.name)}?`, "Thiết bị sẽ bỏ gán và các lịch theo người này cũng bị xoá.", "Xoá", true)) act($("#pdel"), async () => { await api("/people/" + p.id, { method: "DELETE" }); await load("fresh"); closeSheet(); }, "Đã xoá").catch(() => {}); };
    $("#pq").onclick = () => ruleSheet({ type: "quota", target: { kind: "person", id: p.id }, minutes: 120 });
    $("#pw").onclick = () => ruleSheet({ type: "block", target: { kind: "person", id: p.id }, from: "22:00", to: "06:00" });
  }
}

/* ---------- Trang: WiFi (admin) ---------- */
// Tab "WiFi & Hẹn giờ" (Xuân San): bật/tắt + giờ dùng → cấu hình từng router → hẹn giờ nâng cao
// Modem VNPT (không nằm trong Ruijie Cloud) — chỉ Quản trị thấy; chưa điều khiển từ xa được
const VNPT_WIFI = ["Gia Dinh Xuan Tung_VNPT", "Gia Dinh Xuan Tung_VNPT_5G"];
function vModem() {
  if (!isOwner()) return "";
  return `<div class="card" style="margin-bottom:16px"><div class="card-h"><h2>Modem VNPT</h2></div>${VNPT_WIFI.map((n) => `<div class="row" style="cursor:default"><span class="av round" style="background:var(--pri);color:var(--pri-ink)">${I.wifi || ""}</span><div><div class="nm">${esc(n)}</div><div class="meta">Do modem nhà mạng phát — chưa bật/tắt từ xa được</div></div><span></span></div>`).join("")}<a class="btn block" href="http://192.168.1.1" target="_blank" rel="noopener" style="margin-top:12px">Mở trang modem (chỉ khi đang ở mạng nhà)</a></div>`;
}
function vWifiAll() { return header("WiFi & Hẹn giờ", `<button class="btn pri" id="wadd">${I.plus}<span>Tạo WiFi</span></button>`) + `<div class="dash" style="margin-bottom:16px">${dashPair(wifiHomeCard(), vModem()).replaceAll('class="d-6"', 'class="d-full"')}</div>` + `<div class="card-h" style="margin:4px 0 10px"><h2>Cấu hình từng router</h2></div>` + vWifi() + vRules(); }
function vWifi() {
  return `
  <div class="alert">${I.eye}<div>WiFi <b>ẩn</b> (IoT cho camera, hub…) vẫn hoạt động bình thường, chỉ không hiện khi dò WiFi. Tắt nhầm WiFi IoT sẽ làm camera mất kết nối.</div></div>
  <div class="grid g3">${S.d.routers.map((r) => `<div class="card"><div class="card-h"><span class="floor-ic" style="background:${floorC(r.floor)};width:36px;height:36px;border-radius:11px">${I.router}</span><div><h2>${esc(r.floor)}</h2><small>${esc(r.name)}</small></div></div>
    <div class="list">${r.ssids.map((s) => `<div class="row" style="cursor:default;grid-template-columns:minmax(0,1fr) auto auto"><div style="min-width:0"><div class="nm">${esc(s.name)}</div><div class="meta">${s.bands.join(" · ")}${s.hidden ? " · <b>ẩn</b>" : ""}${s.iot ? " · IoT" : ""}${s.private ? ` · <span class="chip pri" style="height:20px">Riêng của bạn</span>` : ""} · ${r.clients.filter((c) => c.ssid === s.name).length} máy</div></div>
      <div style="display:flex"><button class="btn ghost sm icon" data-wedit="${s.id}" data-gid="${r.gid}" aria-label="Cài đặt">${I.gear}</button><button class="btn ghost sm icon" data-wdel="${s.id}" data-gid="${r.gid}" data-name="${esc(s.name)}" aria-label="Xoá">${I.trash}</button></div>
      <button class="sw ${onAir(s) ? "on" : ""}${offBySched(s) ? " sched" : ""}" role="switch" aria-checked="${onAir(s)}" aria-label="Bật/tắt ${esc(s.name)}" data-sched="${offBySched(s) ? 1 : 0}" data-wt="${s.id}" data-gid="${r.gid}" data-name="${esc(s.name)}" data-iot="${s.iot ? 1 : 0}"></button>${s.schedule ? `<div style="grid-column:1/-1;margin-top:-4px">${schLine(s)}</div>` : ""}</div>`).join("") || '<div class="empty">Không đọc được WiFi</div>'}</div>
    ${isOwner() ? `<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"><button class="btn sm" data-eweb="${r.gid}" data-label="${esc(r.floor)}" style="flex:1" ${r.online ? "" : "disabled"}>${I.globe}eWeb</button><button class="btn sm red" data-reboot="${r.gid}" data-label="${esc(r.floor)}" style="flex:1">${I.power}Khởi động lại</button></div>` : ""}</div>`).join("")}</div>`;
}
function wifiCreateSheet() {
  sheet(`<div class="grab"></div><div class="sheet-h"><div class="t"><h3>Tạo WiFi mới</h3><p>Router áp dụng trong khoảng 30–60 giây.</p></div><button class="btn ghost icon" type="button" data-close aria-label="Đóng">${I.x}</button></div>
    <div class="field"><label class="lbl">Tên WiFi</label><input class="inp" id="wn" maxlength="32" placeholder="vd: Nha Khach"></div>
    <div class="field"><label class="lbl">Mật khẩu (8–63 ký tự)</label><input class="inp" id="wp" maxlength="63" autocomplete="new-password"></div>
    <div class="field"><label class="lbl">Băng tần</label><div class="opts" id="wb"><button class="opt on" data-b="2.4G">2.4G</button><button class="opt on" data-b="5G">5G</button></div><div class="hint">Thiết bị IoT (camera, quạt…) thường chỉ chạy 2.4G.</div></div>
    <div class="field"><label class="lbl">Router</label>${S.d.routers.map((r) => `<label class="chk"><input type="checkbox" data-wg="${r.gid}" checked>${esc(r.floor)}<small>${esc(r.name)}</small></label>`).join("")}</div>
    <label class="chk"><input type="checkbox" id="wh">Ẩn WiFi (không hiện khi dò)</label>
    <label class="chk"><input type="checkbox" id="wi">Cách ly thiết bị (khách không thấy nhau)</label>
    <div class="foot"><button class="btn" data-close>Huỷ</button><button class="btn pri" id="wc">Tạo WiFi</button></div>`);
  $$("[data-close]", $("#sheet")).forEach((b) => (b.onclick = closeSheet));
  $$("#wb .opt").forEach((b) => (b.onclick = () => b.classList.toggle("on")));
  $("#wc").onclick = () => act($("#wc"), async () => {
    await api("/wifi/create", { timeout: 60000, body: { name: $("#wn").value.trim(), password: $("#wp").value, bands: $$("#wb .opt.on").map((b) => b.dataset.b), gids: $$("[data-wg]:checked").map((c) => Number(c.dataset.wg)), hidden: $("#wh").checked, isolation: $("#wi").checked } });
    closeSheet(); await load("fresh");
  }, "Đã tạo WiFi").catch(() => {});
}

const DAYK = [["mon", "T2"], ["tue", "T3"], ["wed", "T4"], ["thu", "T5"], ["fri", "T6"], ["sat", "T7"], ["sun", "CN"]];
/* ---------- Time limit có sẵn trên router (cài trong eWeb) ---------- */
const DKEY = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
function vnNow(ms = Date.now()) { const d = new Date(ms + 7 * 3600000); return { dow: d.getUTCDay(), hm: `${String(d.getUTCHours()).padStart(2, "0")}:${String(d.getUTCMinutes()).padStart(2, "0")}` }; }
function schWin(sch, k) { return (sch?.[k] || []).filter((w) => Array.isArray(w) && w.length === 2); }
// Tóm tắt: gom các ngày cùng khung giờ → "07:00–21:00 hằng ngày" / "T2–T6 07:00–21:00 · T7, CN 07:00–23:00"
function schSummary(sch) {
  if (!sch) return "";
  const groups = [];
  DAYK.forEach(([k, l]) => { const v = schWin(sch, k).map((w) => w.join("–")).join(", ") || "tắt cả ngày"; const g = groups.find((x) => x.v === v); g ? g.d.push(l) : groups.push({ v, d: [l] }); });
  if (groups.length === 1) return `${groups[0].v} hằng ngày`;
  return groups.map((g) => `${g.d.length > 2 && DAYK.findIndex(([, l]) => l === g.d[g.d.length - 1]) - DAYK.findIndex(([, l]) => l === g.d[0]) === g.d.length - 1 ? g.d[0] + "–" + g.d[g.d.length - 1] : g.d.join(", ")} ${g.v}`).join(" · ");
}
// Trạng thái lúc này + lần đổi kế tiếp (giờ Việt Nam). "23:59" coi như hết ngày.
function schState(sch, ms = Date.now()) {
  if (!sch) return null;
  const { dow, hm } = vnNow(ms);
  const inWin = (d, t) => schWin(sch, DKEY[d]).some(([a, b]) => t >= a && (t < b || (b === "23:59" && t <= b)));
  const air = inWin(dow, hm);
  for (let i = 0; i < 8; i++) {
    const d = (dow + i) % 7; const ws = schWin(sch, DKEY[d]);
    const times = [...new Set(ws.flat())].filter((t) => t !== "23:59").sort();
    for (const t of times) { const on = inWin(d, t); if ((i > 0 || t > hm) && on !== air) return { air, next: { hm: t, on, day: i } }; }
  }
  return { air, next: null };
}
function dayLbl(i) { return i === 0 ? "hôm nay" : i === 1 ? "ngày mai" : DAYS[(vnNow().dow + i) % 7]; }
// WiFi "đang phát thật": được bật VÀ đang trong giờ phát của router (time limit eWeb)
function offBySched(s) { return !!(s.enable && s.schedule && !schState(s.schedule.days).air); }
function onAir(s) { return !!s.enable && !offBySched(s); }
function schLine(s) {
  if (!s.schedule) return "";
  const st = schState(s.schedule.days);
  const now = st.air ? `<span style="color:var(--ok)">trong giờ phát</span>` : `<span style="color:var(--warn)">ngoài giờ · router tự tắt</span>`;
  const nx = st.next ? ` · ${st.next.on ? "mở" : "tắt"} ${st.next.hm} ${dayLbl(st.next.day)}` : "";
  return `<div class="meta sch">${I.clock}<span>${esc(schSummary(s.schedule.days))} · ${now}${nx}</span></div>`;
}
// Các WiFi dùng chung có time limit (bỏ IoT/ẩn/riêng), gộp cùng tên giữa các tầng
function sharedSchedules() {
  const m = new Map();
  (S.d?.routers || []).forEach((r) => r.ssids.forEach((s) => {
    if (!s.schedule || s.iot || s.hidden || s.private) return;
    const sum = schSummary(s.schedule.days); const k = s.name + "|" + sum;
    const g = m.get(k) || { name: s.name, sum, days: s.schedule.days, floors: [] }; g.floors.push(r.floor); m.set(k, g);
  }));
  return [...m.values()];
}
function routerSchedCard() {
  const L = sharedSchedules(); const all = [];
  (S.d?.routers || []).forEach((r) => r.ssids.forEach((s) => s.schedule && (s.iot || s.hidden || s.private) && all.push({ name: s.name, sum: schSummary(s.schedule.days), days: s.schedule.days, floors: [r.floor] })));
  const rows = [...L, ...all];
  if (!rows.length) return "";
  return `<div class="card" style="margin-bottom:16px"><div class="card-h">${I.clock}<h2>Time limit trên router</h2><div class="grow"></div><small>Cài trong eWeb · router tự áp dụng</small></div>
  <div class="list">${rows.map((g) => { const st = schState(g.days); return `<div class="row" style="cursor:default;grid-template-columns:minmax(0,1fr) auto"><div style="min-width:0"><div class="nm">${esc(g.name)}</div><div class="meta">${esc(g.floors.join(", "))}</div><div class="meta num" style="margin-top:2px">${esc(g.sum)}</div></div><span class="chip ${st.air ? "ok" : "warn"}">${st.air ? "Đang phát" : "Ngoài giờ"}${st.next ? ` · ${st.next.on ? "mở" : "tắt"} ${st.next.hm}` : ""}</span></div>`; }).join("")}</div>
  <div class="hint" style="margin-top:10px">Ngoài khung giờ, router tự tắt WiFi đó. Lịch "Hẹn giờ" và công tắc Mạng gia đình của app chạy thêm bên trên, không xoá lịch router.</div></div>`;
}
function wifiEditSheet(gid, id) {
  const r = S.d.routers.find((x) => x.gid === gid); const w = r?.ssids.find((x) => x.id === id);
  if (!w) return toast("Không tìm thấy WiFi", 1);
  const sw = (k, on, label, hint) => `<label class="chk"><input type="checkbox" data-k="${k}" ${on ? "checked" : ""}><div><div>${label}</div>${hint ? `<div class="meta">${hint}</div>` : ""}</div></label>`;
  const sch = w.schedule?.days;
  sheet(`<div class="grab"></div><div class="sheet-h"><span class="floor-ic" style="background:${floorC(r.floor)};width:44px;height:44px">${I.wifi}</span><div class="t"><h3>${esc(w.name)}</h3><p>${esc(r.floor)} · ${w.enable ? "đang bật" : "đang tắt"}${w.hidden ? " · ẩn" : ""}</p></div><button class="btn ghost icon" type="button" data-close aria-label="Đóng">${I.x}</button></div>
    <div class="field"><label class="lbl">Tên WiFi</label><input class="inp" id="en" maxlength="32" value="${esc(w.name)}"></div>
    <div class="field"><label class="lbl">Mật khẩu mới</label><div style="display:flex;gap:8px"><input class="inp" id="ep" maxlength="63" autocomplete="new-password" placeholder="Để trống = giữ mật khẩu cũ"><button class="btn" id="eshow" type="button">${I.eye}<span class="hide-m">Xem hiện tại</span></button></div><div class="hint" id="ecur"></div></div>
    <div class="field"><label class="lbl">Băng tần</label><div class="opts" id="eb">${["2.4G", "5G"].map((b) => `<button class="opt ${w.bands.includes(b) ? "on" : ""}" data-b="${b}">${b}</button>`).join("")}</div></div>
    <div class="lbl">Nâng cao</div>
    ${sw("hidden", w.hidden, "Ẩn WiFi", "Không hiện khi dò WiFi — dùng cho mạng IoT")}
    ${sw("isolation", w.isolation2, "Cách ly thiết bị", "Các máy trong mạng không thấy nhau (hợp với khách / IoT)")}
    ${sw("bandSteering", w.bandSteering, "Band steering", "Tự đẩy máy mạnh lên 5G")}
    ${sw("fastRoaming", w.fastRoaming, "Chuyển vùng nhanh (802.11r)", "Đi giữa các tầng ít bị rớt — một số máy cũ không hỗ trợ")}
    ${sw("gaming", w.gaming, "Ưu tiên chơi game", "Giảm trễ cho game, có thể ảnh hưởng xem video")}
    <div class="field" style="margin-top:12px"><div><label class="lbl">Tối đa số máy</label><input class="inp" id="eul" type="number" min="0" max="256" inputmode="numeric" value="${w.usersLimit || ""}" placeholder="0 = không giới hạn"></div></div>
    <div class="field two"><div><label class="lbl">Mỗi máy · tải xuống (kbps)</label><input class="inp" id="edr" inputmode="numeric" value="${esc(w.downRate)}" placeholder="Không giới hạn"></div><div><label class="lbl">Mỗi máy · tải lên (kbps)</label><input class="inp" id="eur" inputmode="numeric" value="${esc(w.upRate)}" placeholder="Không giới hạn"></div></div>
    <div class="field two"><div><label class="lbl">Cả mạng · tải xuống (kbps)</label><input class="inp" id="ewdr" inputmode="numeric" value="${esc(w.wlanDownRate)}" placeholder="Không giới hạn"></div><div><label class="lbl">Cả mạng · tải lên (kbps)</label><input class="inp" id="ewur" inputmode="numeric" value="${esc(w.wlanUpRate)}" placeholder="Không giới hạn"></div></div>
    ${sch ? `<div class="lbl">Lịch phát WiFi có sẵn trên router</div><div class="tbl-wrap" style="margin-bottom:8px"><table class="tbl"><tbody>${DAYK.map(([k, l]) => `<tr><td><b>${l}</b></td><td>${(sch[k] || []).map((x) => x.join("–")).join(", ") || "—"}</td></tr>`).join("")}</tbody></table></div><div class="hint" style="margin-bottom:8px">Ngoài các khung giờ này router tự tắt WiFi. Muốn khung giờ mới, dùng mục Hẹn giờ.</div>` : ""}
    <div class="foot"><button class="btn" data-close>Huỷ</button><button class="btn pri" id="esave">Lưu thay đổi</button></div>`);
  $$("[data-close]", $("#sheet")).forEach((b) => (b.onclick = closeSheet));
  $$("#eb .opt").forEach((b) => (b.onclick = () => b.classList.toggle("on")));
  $("#eshow").onclick = () => act($("#eshow"), async () => { const r2 = await api("/wifi/secret", { body: { gid, ssidId: id } }); $("#ecur").innerHTML = `Mật khẩu hiện tại: <b style="user-select:all">${esc(r2.password || "(không có)")}</b>`; });
  $("#esave").onclick = async () => {
    const body = { gid, ssidId: id, oldName: w.name };
    const nm = $("#en").value.trim(); if (nm !== w.name) body.name = nm;
    const pw = $("#ep").value; if (pw) body.password = pw;
    const bands = $$("#eb .opt.on").map((b) => b.dataset.b); if (bands.join() !== w.bands.join()) body.bands = bands;
    const cur = { hidden: w.hidden, isolation: w.isolation2, bandSteering: w.bandSteering, fastRoaming: w.fastRoaming, gaming: w.gaming };
    $$("[data-k]", $("#sheet")).forEach((c) => { if (c.checked !== cur[c.dataset.k]) body[c.dataset.k] = c.checked; });
    const ul = Number($("#eul").value || 0); if (ul !== (w.usersLimit || 0)) body.usersLimit = ul;
    [["edr", "downRate"], ["eur", "upRate"], ["ewdr", "wlanDownRate"], ["ewur", "wlanUpRate"]].forEach(([el, k]) => { const v = $("#" + el).value.trim(); if (v !== (w[k] || "")) body[k] = v; });
    if (Object.keys(body).length === 3) return toast("Chưa thay đổi gì");
    const risky = body.name || body.password || body.bands || body.hidden !== undefined;
    if (risky && !(await confirmBox("Lưu thay đổi WiFi?", `${body.name || body.password ? "Mọi thiết bị đang dùng mạng này sẽ phải <b>kết nối lại</b>" + (body.password ? " bằng mật khẩu mới" : "") + ". " : ""}${w.iot ? "<b>Đây là WiFi IoT</b> — camera, hub cũng phải cài lại nếu đổi tên/mật khẩu." : ""} Router áp dụng sau ~30–60 giây.`, "Lưu", true))) return wifiEditSheet(gid, id);
    try { await api("/wifi/update", { body, timeout: 60000 }); toast("Đã lưu — router áp dụng sau ~30–60 giây"); closeSheet(); await load("fresh"); }
    catch (e) { toast(e.message, 1); }
  };
}

/* ---------- Trang: Hẹn giờ (admin) ---------- */
const RT = { wifi: ["Tắt/bật WiFi", "wifi", "var(--f3)"], block: ["Giờ nghỉ (khoá mạng)", "lock", "var(--f2)"], quota: ["Giới hạn giờ/ngày", "clock", "var(--f0)"], reboot: ["Khởi động lại", "power", "var(--bad)"] };
function tgtName(t) { if (!t) return "—"; return t.kind === "person" ? person(t.id)?.name || "(đã xoá)" : devName(t.id); }
function ruleTime(r) { return r.type === "reboot" ? r.at : r.type === "wifi" ? `${r.offAt} → ${r.onAt}` : r.type === "block" ? `${r.from} → ${r.to}` : `${dur(r.minutes)}/ngày`; }
function ruleDesc(r) {
  if (r.type === "reboot") return (r.gids || []).map((g) => S.d.routers.find((x) => x.gid === g)?.floor || g).join(", ");
  if (r.type === "wifi") return (r.targets || []).map((t) => { const rt = S.d.routers.find((x) => x.gid === t.gid); return t.ssidIds.map((id) => rt?.ssids.find((s) => s.id === id)?.name || "WiFi").join(", ") + " · " + (rt?.floor || ""); }).join(" | ");
  return tgtName(r.target);
}
function vRules() {
  const R = S.d.rules;
  return `<div class="card-h" style="margin:20px 0 10px"><h2>Hẹn giờ nâng cao</h2><div class="grow"></div><button class="btn pri sm" id="radd">${I.plus}<span>Thêm lịch</span></button></div>` + `<div class="alert" style="background:var(--pri-soft);color:var(--text2)">${I.clock}<div>Lịch chạy trên máy chủ mỗi phút theo giờ Việt Nam — vẫn chạy khi điện thoại, MacBook tắt.</div></div>
  ${routerSchedCard()}${R.length ? `<div class="grid g2 fade-list">${R.map((r) => { const [l, ic, c] = RT[r.type]; return `<div class="card" style="opacity:${r.enabled ? 1 : .55};display:flex;gap:14px;align-items:flex-start"><span class="floor-ic" style="background:${c}">${I[ic]}</span><div style="flex:1;min-width:0"><div style="font-size:22px;font-weight:800;letter-spacing:-.02em" class="num">${esc(ruleTime(r))}</div><div class="meta" style="margin:2px 0 8px">${esc(r.name)} · ${esc(ruleDesc(r))}</div><div class="days">${[1, 2, 3, 4, 5, 6, 0].map((d) => `<span class="${r.days.includes(d) ? "on" : ""}">${DAYS[d]}</span>`).join("")}</div></div>
    <div style="display:flex;flex-direction:column;align-items:flex-end;gap:10px"><button class="sw ${r.enabled ? "on" : ""}" role="switch" aria-checked="${r.enabled}" aria-label="Bật/tắt ${esc(r.name)}" data-rt="${r.id}"></button><div style="display:flex"><button class="btn ghost sm icon" data-re="${r.id}" aria-label="Sửa">${I.edit}</button><button class="btn ghost sm icon" data-rd="${r.id}" aria-label="Xoá">${I.trash}</button></div></div></div>`; }).join("")}</div>`
    : `<div class="empty"><b>Chưa có lịch nào</b>Ví dụ: tắt WiFi phòng các em 23:00 → 6:00, khoá mạng giờ học, giới hạn 2 giờ chơi mỗi ngày, khởi động lại router 4:00 sáng.</div>`}`;
}
function ruleSheet(init) {
  const R = S.d.routers;
  const f = Object.assign({ type: "block", name: "", days: [0, 1, 2, 3, 4, 5, 6], enabled: true, offAt: "23:00", onAt: "06:00", at: "04:00", from: "22:00", to: "06:00", minutes: 120, gids: R.map((r) => r.gid), targets: [], target: null }, JSON.parse(JSON.stringify(init || {})));
  const known = new Map(); (S.d.known || []).forEach((k) => known.set(k.mac, k.name)); clients().forEach((c) => known.set(c.mac, c.name));
  const draw = () => {
    const tsel = (g, id) => f.targets.some((t) => t.gid === g && t.ssidIds.includes(id));
    const tv = f.target ? `${f.target.kind}:${f.target.id}` : "";
    sheet(`<div class="grab"></div><div class="sheet-h"><div class="t"><h3>${f.id ? "Sửa lịch" : "Thêm lịch"}</h3><p>Giờ Việt Nam. Giờ kết thúc nhỏ hơn giờ bắt đầu = kéo qua sáng hôm sau.</p></div><button class="btn ghost icon" type="button" data-close aria-label="Đóng">${I.x}</button></div>
      <div class="field"><div class="opts" id="ty">${Object.entries(RT).filter(([k]) => isOwner() || k === "block" || k === "quota").map(([k, [l]]) => `<button class="opt ${f.type === k ? "on" : ""}" data-t="${k}">${l}</button>`).join("")}</div></div>
      ${f.type === "block" || f.type === "quota" ? `<div class="field"><label class="lbl">Áp dụng cho</label><select class="inp" id="tg"><option value="">— Chọn người hoặc thiết bị —</option>${S.d.people.length ? `<optgroup label="Người">${S.d.people.map((p) => `<option value="person:${p.id}" ${tv === "person:" + p.id ? "selected" : ""}>${esc(p.name)} (tất cả thiết bị)</option>`).join("")}</optgroup>` : ""}<optgroup label="Thiết bị">${[...known].sort((a, b) => a[1].localeCompare(b[1], "vi")).map(([m, n]) => `<option value="device:${m}" ${tv === "device:" + m ? "selected" : ""}>${esc(n)}</option>`).join("")}</optgroup></select></div>` : ""}
      ${f.type === "block" ? `<div class="field two"><div><label class="lbl">Khoá lúc</label><input class="inp" type="time" id="t1" value="${f.from}"></div><div><label class="lbl">Mở lúc</label><input class="inp" type="time" id="t2" value="${f.to}"></div></div>` : ""}
      ${f.type === "quota" ? `<div class="field"><label class="lbl">Tối đa mỗi ngày</label><div class="opts" id="qm">${[30, 60, 90, 120, 180, 240].map((m) => `<button class="opt ${f.minutes === m ? "on" : ""}" data-m="${m}">${dur(m)}</button>`).join("")}</div><div class="hint">Tính theo thời gian thiết bị kết nối WiFi. Hết giờ sẽ tự khoá đến 0h, sáng mai tự mở.</div></div>` : ""}
      ${f.type === "wifi" ? `<div class="field two"><div><label class="lbl">Tắt lúc</label><input class="inp" type="time" id="t1" value="${f.offAt}"></div><div><label class="lbl">Bật lại lúc</label><input class="inp" type="time" id="t2" value="${f.onAt}"></div></div><div class="field"><label class="lbl">Chọn WiFi</label>${R.map((rt) => rt.ssids.map((s) => `<label class="chk"><input type="checkbox" data-tg="${rt.gid}" data-id="${s.id}" ${tsel(rt.gid, s.id) ? "checked" : ""}>${esc(s.name)}<small>${esc(rt.floor)}${s.iot ? " · IoT" : ""}</small></label>`).join("")).join("")}</div>` : ""}
      ${f.type === "reboot" ? `<div class="field"><label class="lbl">Giờ khởi động lại</label><input class="inp" type="time" id="t1" value="${f.at}"></div><div class="field"><label class="lbl">Router</label>${R.map((rt) => `<label class="chk"><input type="checkbox" data-g="${rt.gid}" ${f.gids.includes(rt.gid) ? "checked" : ""}>${esc(rt.floor)}</label>`).join("")}</div>` : ""}
      <div class="field"><label class="lbl">Ngày lặp lại</label><div class="opts" id="dy">${[1, 2, 3, 4, 5, 6, 0].map((d) => `<button class="opt ${f.days.includes(d) ? "on" : ""}" data-d="${d}" style="min-width:48px">${DAYS[d]}</button>`).join("")}</div></div>
      <div class="field"><label class="lbl">Tên lịch (tuỳ chọn)</label><input class="inp" id="nm" maxlength="60" value="${esc(f.name)}" placeholder="vd: Giờ ngủ của Na"></div>
      <div class="foot"><button class="btn" data-close>Huỷ</button><button class="btn pri" id="rs">Lưu lịch</button></div>`);
    const sync = () => {
      f.name = $("#nm").value; const a = $("#t1")?.value, b = $("#t2")?.value;
      if ($("#tg")) { const v = $("#tg").value; f.target = v ? { kind: v.split(":")[0], id: v.split(":")[1] } : null; }
      if (f.type === "block") { f.from = a; f.to = b; }
      if (f.type === "wifi") { f.offAt = a; f.onAt = b; const m = {}; $$("[data-tg]:checked").forEach((c) => (m[c.dataset.tg] = m[c.dataset.tg] || []).push(Number(c.dataset.id))); f.targets = Object.entries(m).map(([g, ids]) => ({ gid: Number(g), ssidIds: ids })); }
      if (f.type === "reboot") { f.at = a; f.gids = $$("[data-g]:checked").map((c) => Number(c.dataset.g)); }
    };
    $$("[data-close]", $("#sheet")).forEach((b) => (b.onclick = closeSheet));
    $("#ty").onclick = (e) => { const b = e.target.closest("[data-t]"); if (!b) return; sync(); f.type = b.dataset.t; draw(); };
    $("#dy").onclick = (e) => { const b = e.target.closest("[data-d]"); if (!b) return; const d = Number(b.dataset.d); f.days = f.days.includes(d) ? f.days.filter((x) => x !== d) : [...f.days, d]; b.classList.toggle("on"); };
    if ($("#qm")) $("#qm").onclick = (e) => { const b = e.target.closest("[data-m]"); if (!b) return; f.minutes = Number(b.dataset.m); $$("#qm .opt").forEach((x) => x.classList.toggle("on", x === b)); };
    $("#rs").onclick = () => { sync(); if (!f.days.length) return toast("Chọn ít nhất 1 ngày", 1); act($("#rs"), async () => { await api("/rules", { body: f }); await load("fresh"); closeSheet(); }, "Đã lưu lịch").catch(() => {}); };
  };
  draw();
}

/* ---------- Trang: Dữ liệu (admin) ---------- */
async function loadInv() { try { S.inv = await api("/inventory", { timeout: 60000 }); } catch (e) { S.inv = { error: e.message }; } if (S.tab === "data") render(); }
function vData() {
  const K = S.d.known || [];
  const byFloor = {}; K.forEach((k) => (byFloor[k.floor || "Khác"] = byFloor[k.floor || "Khác"] || []).push(k));
  const inv = S.inv;
  return header("Dữ liệu hệ thống", `<button class="btn" id="exj">${I.dl}<span>JSON</span></button><button class="btn" id="exc">${I.dl}<span>CSV</span></button>`) + `
  <div class="grid g4" style="margin-bottom:16px">${kpi(I.router, "Router", S.d.routers.length, "3 tầng", "var(--pri)")}${kpi(I.wifi, "Mạng WiFi", S.d.routers.reduce((a, r) => a + r.ssids.length, 0), `${S.d.routers.reduce((a, r) => a + r.ssids.filter((s) => s.hidden).length, 0)} mạng ẩn`, "var(--f3)")}${kpi(I.devices, "Thiết bị từng kết nối", K.length, "lưu từ khi bật hệ thống", "var(--f1)")}${kpi(I.family, "Đã gán chủ", K.filter((k) => k.owner).length, `${S.d.people.length} thành viên`, "var(--f2)")}</div>
  ${!inv ? `<div class="skel" style="min-height:120px;margin-bottom:16px"></div>` : inv.error ? `<div class="alert bad">${I.alert}${esc(inv.error)}</div>` : inv.routers.map((r) => { const hw = r.hardware?.[0] || {}; const ss = r.wifi?.ssidList || []; return `<div class="card" style="margin-bottom:16px"><div class="card-h"><span class="floor-ic" style="background:${floorC(r.floor)};width:36px;height:36px;border-radius:11px">${I.router}</span><div><h2>${esc(r.floor)} · ${esc(r.project?.name || r.name || "")}</h2><small>${esc(hw.productClass || "")} · SN ${esc(hw.serialNumber || "")}</small></div></div>
    <dl class="kv kv-wide"><dt>Firmware</dt><dd>${esc(String(hw.softwareVersion || "").split(";")[0])}</dd><dt>Phần cứng</dt><dd>${esc(hw.hardwareVersion || "")}</dd><dt>MAC</dt><dd>${esc(hw.mac || "")}</dd><dt>IP LAN/WAN</dt><dd>${esc(hw.localIp || "")} / ${esc(hw.cpeIp || "")}</dd><dt>Chế độ</dt><dd>${esc(hw.devMode || "")}</dd><dt>Múi giờ</dt><dd>${esc(r.project.timezone || hw.timezone || "")}</dd></dl>
    <div class="tbl-wrap"><table class="tbl"><thead><tr><th>WiFi</th><th>Bật</th><th>Ẩn</th><th>Băng tần</th><th>Bảo mật</th><th>VLAN</th><th>Chuẩn</th><th>Cách ly</th><th>Band steering</th></tr></thead><tbody>${ss.map((s) => `<tr><td><b>${esc(s.ssidName)}</b></td><td>${s.enable === "true" || s.enable === true ? "✓" : "—"}</td><td>${s.ishidden === "true" || s.ishidden === true ? "✓" : "—"}</td><td>${esc(String(s.relatedRadio || "").split(",").map((x) => ({ 1: "2.4G", 2: "5G", 3: "6G" })[x] || x).join(" · "))}</td><td>${esc(s.encryptionModeDesc || s.encryptionMode || "")}</td><td>${esc(s.vlanId ?? "")}</td><td>${esc(s.wirelessModeType || "")}</td><td>${s.l2iso === true || s.l2iso === "true" ? "✓" : "—"}</td><td>${s.bandSelectEnable === true || s.bandSelectEnable === "true" ? "✓" : "—"}</td></tr>`).join("")}</tbody></table></div></div>`; }).join("")}
  <div class="card"><div class="card-h"><h2>Tất cả thiết bị theo tầng</h2><small>${K.length} thiết bị</small></div>${Object.entries(byFloor).map(([fl, arr]) => `<div class="lbl" style="margin-top:10px;color:${floorC(fl)}">${esc(fl)} · ${arr.length}</div><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Tên</th><th>Loại</th><th>Hãng</th><th>Của ai</th><th>WiFi</th><th>MAC</th><th>Lần đầu</th><th>Lần cuối</th></tr></thead><tbody>${arr.map((k) => `<tr data-dev="${k.mac}" style="cursor:pointer"><td><b>${esc(k.name)}</b></td><td>${esc(S.d.kinds?.[k.kind] || k.kind)}</td><td>${esc(k.vendor)}</td><td>${esc(person(k.owner)?.name || "")}</td><td>${esc(k.ssid)}</td><td class="num">${fmtMac(k.mac)}</td><td>${timeVN(k.firstSeen)}</td><td>${ago(k.lastSeen)}</td></tr>`).join("")}</tbody></table></div>`).join("") || '<div class="empty">Chưa có dữ liệu</div>'}</div>`;
}
function download(name, text, type) { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); }

/* ---------- Nhật ký / Cài đặt ---------- */
async function loadLog() { try { S.log = (await api("/log")).log; } catch (e) { toast(e.message, 1); } if (S.tab === "log") render(); }
function vSettings() {
  return header(isAdmin() ? "Cài đặt" : "Tài khoản") + setCols(`<div class="card"><div class="card-h"><h2>Tài khoản đang dùng</h2></div><div class="row" style="cursor:default"><span class="av round" style="background:var(--pri)">${esc(ini(S.me.name))}</span><div><div class="nm">${esc(S.me.name)}</div><div class="meta">${isOwner() ? "Quản trị — toàn quyền" : "Ba Mẹ — bật/tắt mạng, hẹn giờ, cho dùng thêm, khoá máy" + (CAMERA_ON ? " & xem Camera" : "")}</div></div><span></span></div><button class="btn red block" id="loSettings" style="margin-top:12px">${I.out}Đăng xuất</button><p class="meta" style="margin-top:12px">App tự khoá sau 15 phút không dùng. Mở lại bằng khuôn mặt, vân tay hoặc mã PIN.</p></div>
  ${isAdmin() ? `<div class="card"><div class="card-h"><h2>Mã PIN</h2></div><p class="meta" style="margin-bottom:12px">Nên đổi PIN khác năm sinh để các em không đoán được.</p><div id="acc" class="list"><div class="meta">Đang tải…</div></div></div>` : ""}
  ${typeof fidCard === "function" ? fidCard() : ""}
  <div class="card"><div class="card-h"><h2>Cài lên màn hình chính</h2></div><p class="meta">iPhone: Safari → Chia sẻ → <b>Thêm vào MH chính</b>. Android: Chrome → ⋮ → <b>Cài đặt ứng dụng</b>. Mở như app, toàn màn hình.</p></div>`);
}
// Chia các thẻ thành 2 cột xen kẽ (1-3 | 2-4) để 2 cột cao gần bằng nhau; CSS .set-grid lo phần còn lại
function setCols(html) {
  const t = document.createElement("template"); t.innerHTML = html;
  const cards = [...t.content.children];
  const col = (k) => `<div class="set-col">${cards.filter((_, i) => i % 2 === k).map((c) => c.outerHTML).join("")}</div>`;
  return `<div class="set-grid">${col(0)}${col(1)}</div>`;
}
function accountsHtml(users) {
  return users.filter((u) => isOwner() || u.role !== "admin").map((u, i) => `<div class="row" style="cursor:default"><span class="av round" style="background:${PEOPLE_C[i % 6]}">${esc(ini(u.name))}</span><div><div class="nm">${esc(u.name)}</div><div class="meta">${u.role === "admin" ? "Quản trị" : "Phụ huynh"}</div></div><button class="btn sm" data-pin="${u.id}" data-n="${esc(u.name)}" data-r="${u.role}">Đổi PIN</button></div>`).join("");
}
function renderAccounts(el, users) {
  el.innerHTML = accountsHtml(users);
  $$("[data-pin]", el).forEach((b) => (b.onclick = () => pinSheet(b.dataset.pin, b.dataset.n, b.dataset.r)));
}
async function loadAccounts(force = false) {
  const el = $("#acc"); if (!el) return;
  if (S.accounts) renderAccounts(el, S.accounts);
  if (!force && S.accounts && Date.now() - (S._accAt || 0) < 30000) return;
  try {
    const { users } = await api("/accounts");
    S.accounts = users; S._accAt = Date.now();
    const cur = $("#acc");
    if (cur) renderAccounts(cur, users);
  } catch (e) { if (!S.accounts) toast(e.message, 1); }
}
function pinSheet(uid, name, role) {
  const adm = role === "admin", max = adm ? 8 : 4;
  sheet(`<div class="grab"></div><div class="sheet-h"><div class="t"><h3>Đổi PIN · ${esc(name)}</h3><p>${adm ? "4 đến 8 chữ số, nên đặt từ 6 số." : "4 chữ số."}</p></div><button class="btn ghost icon" type="button" data-close aria-label="Đóng">${I.x}</button></div><div class="field"><input class="inp" id="np" inputmode="numeric" maxlength="${max}" pattern="\\d*" placeholder="PIN mới" autocomplete="off" style="font-size:22px;letter-spacing:.4em;text-align:center"></div><div class="foot"><button class="btn" data-close>Huỷ</button><button class="btn pri" id="sp">Lưu PIN</button></div>`);
  $$("[data-close]", $("#sheet")).forEach((b) => (b.onclick = closeSheet));
  $("#sp").onclick = () => { const v = $("#np").value; if (!(adm ? /^\d{4,8}$/ : /^\d{4}$/).test(v)) return toast(adm ? "PIN gồm 4 đến 8 chữ số" : "PIN gồm đúng 4 chữ số", 1); act($("#sp"), async () => { await api("/pin", { body: { uid, pin: v } }); closeSheet(); }, "Đã đổi PIN").catch(() => {}); };
}

/* ---------- Thông báo (admin): mọi thao tác của Ba Mẹ ---------- */
function notifSheet() {
  const n = S.d?.notif || { items: [], seen: 0 };
  sheet(`<div class="grab"></div><div class="sheet-h"><span class="av" style="background:var(--pri)">${I.bell}</span><div class="t"><h3>Thông báo</h3><p>Ba Mẹ đăng nhập, khoá/mở mạng, bật/tắt WiFi${CAMERA_ON ? ", xem Camera" : ""}</p></div><button class="btn ghost icon" type="button" data-close aria-label="Đóng">${I.x}</button></div>
    ${n.items.length ? `<div class="list">${n.items.map((l) => `<div class="row" style="cursor:default"><span class="av round" style="background:${l.by === "Ba" ? "#f97316" : l.by === "Mẹ" ? "#10b981" : "#94a3b8"}">${esc(ini(l.by))}</span><div style="min-width:0"><div style="font-weight:${l.t > n.seen ? 700 : 500}">${esc(l.text)}</div><div class="meta">${esc(l.by)} · ${timeVN(l.t)} · ${ago(l.t)}</div></div>${l.t > n.seen ? '<span class="dot" style="color:var(--pri)"></span>' : "<span></span>"}</div>`).join("")}</div>`
      : `<div class="empty"><b>Chưa có thông báo</b>Khi Ba hoặc Mẹ đăng nhập hay thao tác, anh sẽ thấy ở đây.</div>`}`);
  $$("[data-close]", $("#sheet")).forEach((b) => (b.onclick = closeSheet));
  if (isOwner() && n.unread) api("/notifs/seen", { method: "POST" }).then(() => { if (S.d?.notif) { S.d.notif.unread = 0; S.d.notif.seen = Date.now(); } render(); }).catch(() => {});
}

/* ---------- eWeb (admin): trang quản trị gốc của router ---------- */
async function ewebSheet(gid, label) {
  let open = {};
  try { open = (await api("/eweb/status")).open || {}; } catch {}
  const until = open[gid];
  let hours = 1;
  sheet(`<div class="grab"></div><div class="sheet-h"><span class="av" style="background:var(--f3)">${I.globe}</span><div class="t"><h3>eWeb · ${esc(label)}</h3><p>Trang quản trị gốc bên trong router: WAN/PPPoE, DHCP, mở port, DNS, QoS, firmware… Ruijie tự đăng nhập, không cần mật khẩu router.</p></div><button class="btn ghost icon" type="button" data-close aria-label="Đóng">${I.x}</button></div>
    ${until ? `<div class="alert" style="background:var(--ok-soft);color:var(--ok)">${I.globe}<div>Đang mở · tự đóng lúc <b>${timeVN(until)}</b></div></div>` : ""}
    <div class="field"><label class="lbl">Mở trong</label><div class="opts" id="eh">${[1, 3, 8, 24].map((h) => `<button class="opt ${h === hours ? "on" : ""}" data-h="${h}">${h} giờ</button>`).join("")}</div><div class="hint">Hết giờ đường hầm tự đóng. Ai có link trong thời gian này đều vào được router — đừng gửi link cho người khác.</div></div>
    <div class="foot">${until ? `<button class="btn red" id="ewc">Đóng eWeb</button>` : `<button class="btn" data-close>Huỷ</button>`}<button class="btn pri" id="ewo">${I.globe}Mở eWeb</button></div>`);
  $$("[data-close]", $("#sheet")).forEach((b) => (b.onclick = closeSheet));
  $("#eh").onclick = (e) => { const b = e.target.closest("[data-h]"); if (!b) return; hours = Number(b.dataset.h); $$("#eh .opt").forEach((x) => x.classList.toggle("on", x === b)); };
  $("#ewo").onclick = async () => {
    // mở tab trước (Safari chặn popup mở sau khi chờ mạng), rồi gán link khi có
    const w = window.open("about:blank", "_blank");
    if (w) w.document.write('<p style="font:16px system-ui;padding:24px">Đang mở đường hầm eWeb tới router… (5–20 giây)</p>');
    try {
      const r = await act($("#ewo"), () => api("/eweb/open", { body: { gid, hours }, timeout: 45000 }));
      if (w) w.location.href = r.url; else location.href = r.url;
      closeSheet(); toast("Đã mở eWeb ở tab mới");
    } catch (e) { if (w) w.close(); }
  };
  if ($("#ewc")) $("#ewc").onclick = () => act($("#ewc"), async () => { await api("/eweb/close", { body: { gid } }); closeSheet(); }, "Đã đóng eWeb").catch(() => {});
}

/* ---------- Mạng gia đình (Ba Mẹ + Xuân San) ---------- */
const hmVN = (t) => new Date(t).toLocaleTimeString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", hour: "2-digit", minute: "2-digit", hour12: false });
function dayWord(t) {
  const k = (x) => new Date(x).toLocaleDateString("en-CA", { timeZone: "Asia/Ho_Chi_Minh" });
  const d = k(t), today = k(Date.now()), tmr = k(Date.now() + 86400000);
  if (d === today) return "hôm nay";
  if (d === tmr) return "ngày mai";
  return DAYS[new Date(t + 7 * 3600000).getUTCDay()];
}
function routerNetSub() {
  const L = sharedSchedules(); if (!L.length) return "";
  const st = L.map((g) => schState(g.days)); const off = st.filter((x) => !x.air).length;
  const nx = st.map((x) => x.next).filter(Boolean).sort((x, y) => x.day - y.day || (x.hm < y.hm ? -1 : 1))[0];
  return `Time limit router: <b>${off ? `${off}/${L.length} WiFi ngoài giờ` : "đang trong giờ phát"}</b>${nx ? ` · ${nx.on ? "mở" : "tắt"} lúc <b class="num">${nx.hm}</b> ${dayLbl(nx.day)}` : ""} · <a href="#" data-go-rules style="color:inherit;text-decoration:underline">xem</a>`;
}
/* ---------- WiFi nhanh (trang chính, cả Xuân San và Ba Mẹ): 1 công tắc / tên WiFi, gộp mọi tầng ---------- */
function wifiGroups() {
  const m = new Map();
  (S.d?.routers || []).forEach((r) => r.ssids.forEach((s) => {
    if ((s.iot || s.hidden) && !s.ghost) return; // IoT/ẩn (trừ WiFi gia đình đang ẩn do "Giả lỗi")
    if (s.private && !isAdmin()) return; // WiFi riêng của Xuân San: không hiện cho Ba Mẹ: không cho gạt nhanh (dễ làm mất camera)
    const g = m.get(s.name) || { name: s.name, items: [], private: !!s.private }; g.items.push({ r, s }); m.set(s.name, g);
  }));
  return [...m.values()];
}
function netHero() {
  const n = S.d.net; if (!n) return "";
  const on = n.on, g = n.grant;
  const sub = g ? `Đang cho dùng thêm · còn <b class="num">${left(g.until)}</b> (đến ${hmVN(g.until)}), sau đó tự về chế độ`
    : n.next ? `Theo lịch: tự <b>${n.next.on ? "mở" : "tắt"}</b> lúc <b class="num">${hmVN(n.next.at)}</b> ${dayWord(n.next.at)}`
    : n.rules.some((r) => r.enabled) ? "Đang theo lịch" : routerNetSub() || "Chưa đặt lịch tắt mạng";
  // App không tắt mạng, nhưng router đang tắt hết WiFi chung theo time limit → báo đúng thực tế
  const L = sharedSchedules(); const outHours = on && !g && L.length > 0 && L.every((x) => !schState(x.days).air);
  return `<section class="card net ${on ? "is-on" : "is-off"}${g || outHours ? " is-grant" : ""}" style="margin-bottom:16px">
    <button class="pwr" id="netpw" role="switch" aria-checked="${on}" aria-label="${on ? "Tắt" : "Bật"} mạng gia đình">${I.power}</button>
    <div class="net-t">
      <div class="lbl" style="margin:0">Mạng gia đình</div>
      <div class="net-st">${on ? (g ? "Đang dùng thêm" : outHours ? "Ngoài giờ phát" : "Đang bật") : "Đang tắt"}</div>
      <div class="meta">${sub}</div>
    </div>
    <div class="net-g">
      <div class="lbl" style="margin:0 0 6px">${g ? "Cho thêm nữa" : "Cho dùng thêm giờ"}</div>
      <div class="opts">${[[30, "30 phút"], [60, "1 giờ"], [120, "2 giờ"]].map(([m, l]) => `<button class="opt" data-grant="${m}">${l}</button>`).join("")}${g ? `<button class="opt end" id="gend">Kết thúc ngay</button>` : ""}</div>
    </div>
    <div class="net-note meta">${outHours ? `<b style="color:var(--warn)">Đang ngoài giờ phát của router</b> — "Cho dùng thêm" chưa mở được WiFi lúc này; muốn dùng ngoài giờ phải sửa time limit trong eWeb. ` : ""}Camera, thiết bị nhà thông minh không bị ảnh hưởng.</div>
  </section>`;
}
function netRuleSheet(init) {
  const f = Object.assign({ name: "", days: [0, 1, 2, 3, 4, 5, 6], offAt: "21:00", onAt: "06:30", enabled: true, mode: "off" }, JSON.parse(JSON.stringify(init || {})));
  const PRE = [["Giờ ngủ", "21:00", "06:30", [0, 1, 2, 3, 4, 5, 6]], ["Giờ học tối", "19:00", "21:00", [1, 2, 3, 4, 5]], ["Nghỉ trưa", "12:00", "13:30", [0, 1, 2, 3, 4, 5, 6]]];
  const draw = () => {
    sheet(`<div class="grab"></div><div class="sheet-h"><div class="t"><h3>${f.id ? "Sửa giờ nghỉ cả nhà" : "Thêm giờ nghỉ cả nhà"}</h3><p>Đến giờ tắt, mọi WiFi gia đình tự tắt; đến giờ mở tự bật lại.</p></div><button class="btn ghost icon" type="button" data-close aria-label="Đóng">${I.x}</button></div>
      ${f.id ? "" : `<div class="field"><label class="lbl">Chọn nhanh</label><div class="opts" id="pre">${PRE.map(([n, a, b], i) => `<button class="opt" data-p="${i}">${n} ${a}–${b}</button>`).join("")}</div></div>`}
      <div class="field two"><div><label class="lbl">Tắt mạng lúc</label><input class="inp" type="time" id="t1" value="${f.offAt}"></div><div><label class="lbl">Mở lại lúc</label><input class="inp" type="time" id="t2" value="${f.onAt}"></div></div>
      <div class="hint" style="margin:-6px 0 12px">Giờ mở nhỏ hơn giờ tắt = mở vào sáng hôm sau.</div>
      <div class="field"><label class="lbl">Ngày trong tuần</label><div class="opts" id="dy">${[1, 2, 3, 4, 5, 6, 0].map((d) => `<button class="opt ${f.days.includes(d) ? "on" : ""}" data-d="${d}" style="min-width:48px">${DAYS[d]}</button>`).join("")}</div></div>
      <div class="field"><label class="lbl">Tên lịch</label><input class="inp" id="nm" maxlength="40" value="${esc(f.name)}" placeholder="vd: Giờ ngủ"></div>
      <div class="foot"><button class="btn" data-close>Huỷ</button><button class="btn pri" id="nrs">Lưu lịch</button></div>`);
    $$("[data-close]", $("#sheet")).forEach((b) => (b.onclick = closeSheet));
    const sync = () => { f.offAt = $("#t1").value; f.onAt = $("#t2").value; f.name = $("#nm").value; };
    if ($("#pre")) $("#pre").onclick = (e) => { const b = e.target.closest("[data-p]"); if (!b) return; const [n, a, c, d] = PRE[Number(b.dataset.p)]; Object.assign(f, { name: n, offAt: a, onAt: c, days: [...d] }); draw(); };
    $("#dy").onclick = (e) => { const b = e.target.closest("[data-d]"); if (!b) return; const d = Number(b.dataset.d); f.days = f.days.includes(d) ? f.days.filter((x) => x !== d) : [...f.days, d]; b.classList.toggle("on"); };
    $("#nrs").onclick = () => { sync(); if (!f.days.length) return toast("Chọn ít nhất 1 ngày", 1); if (f.offAt === f.onAt) return toast("Giờ tắt và giờ mở phải khác nhau", 1);
      act($("#nrs"), async () => { const r = await api("/net/rules", { body: f }); S.d.net = r.net; closeSheet(); render(); familySheet(); }, "Đã lưu lịch").catch(() => {}); };
  };
  draw();
}
function bindNet(root) {
  $$("[data-go-rules]", root).forEach((a) => (a.onclick = (e) => { e.preventDefault(); go(isAdmin() ? "rules" : "home"); }));
  const pw = $("#netpw", root);
  if (pw) pw.onclick = async () => {
    const on = S.d.net.on;
    if (on && !(await confirmBox("Tắt mạng gia đình?", "Mọi điện thoại, máy tính trong nhà sẽ mất WiFi tới khi bật lại. Camera và thiết bị nhà thông minh vẫn chạy.<br><br>Điện thoại Ba Mẹ cũng mất WiFi — app này vẫn dùng được bằng 4G.", "Tắt mạng", true))) return;
    pw.classList.add("busy");
    try { const r = await api("/net/toggle", { body: { on: !on }, timeout: 30000 }); S.d.net = r.net; load("fresh"); toast(`${on ? "Đã tắt" : "Đã bật"} mạng gia đình · router áp dụng sau ~30 giây`); render(); }
    catch (e) { toast(e.message, 1); pw.classList.remove("busy"); }
  };
  $$("[data-grant]", root).forEach((b) => (b.onclick = () => { const m = Number(b.dataset.grant);
    act(b, async () => { const r = await api("/net/grant", { body: { minutes: m }, timeout: 30000 }); S.d.net = r.net; render(); load("fresh"); }, `Đã cho dùng thêm ${m >= 60 ? m / 60 + " giờ" : m + " phút"}`).catch(() => {}); }));
  const ge = $("#gend", root); if (ge) ge.onclick = async () => { if (!(await confirmBox("Kết thúc giờ dùng thêm?", "Mạng sẽ quay về đúng chế độ ngay (đang trong giờ tắt thì tắt luôn).", "Kết thúc", true))) return; act(ge, async () => { const r = await api("/net/grant/end", { method: "POST", timeout: 30000 }); S.d.net = r.net; render(); load("fresh"); }, "Đã kết thúc giờ dùng thêm").catch(() => {}); };
  const ad = $("#nradd", root); if (ad) ad.onclick = () => netRuleSheet();
  $$("[data-nre]", root).forEach((b) => (b.onclick = () => netRuleSheet(S.d.net.rules.find((x) => x.id === b.dataset.nre))));
  $$("[data-nrt]", root).forEach((b) => (b.onclick = async () => { const r = S.d.net.rules.find((x) => x.id === b.dataset.nrt); b.classList.add("busy"); try { const x = await api("/net/rules", { body: { ...r, enabled: !r.enabled } }); S.d.net = x.net; render(); } catch (e) { toast(e.message, 1); b.classList.remove("busy"); } }));
  $$("[data-nrd]", root).forEach((b) => (b.onclick = async () => { if (await confirmBox("Xoá lịch này?", "Lịch sẽ không tự tắt/mở mạng nữa.", "Xoá", true)) act(b, async () => { const r = await api("/net/rules/" + b.dataset.nrd, { method: "DELETE" }); S.d.net = r.net; render(); }, "Đã xoá lịch").catch(() => {}); }));
}

/* ---------- Ba Mẹ: màn hình đơn giản ---------- */
/* vParentHome: xem public/parent.js */
function kickSheet(mac, name) {
  // Đá theo giờ tuỳ chọn: bắt đầu 10 phút, mỗi lần bấm +/- 5 phút, nút nhanh +1 giờ, tối đa 24 giờ
  let m = 10;
  const txt = () => (m >= 60 ? `${Math.floor(m / 60)} giờ${m % 60 ? ` ${m % 60} phút` : ""}` : `${m} phút`);
  sheet(`<div class="grab"></div><div class="sheet-h"><span class="av" style="background:#C81E1E">${I.x}</span><div class="t"><h3>Đá khỏi mạng</h3><p><b>${esc(name)}</b> bị đá khỏi mọi WiFi trong nhà, không kết nối lại được. Chỉ dùng khi nói không nghe.</p></div><button class="btn ghost icon" type="button" data-close aria-label="Đóng">${I.x}</button></div>
    <button class="btn red lg block" id="kNow" style="background:#C81E1E;color:#fff">${I.x}Đá ngay (đến khi mở)</button>
    <div class="lbl" style="margin-top:18px">⏱ Đá theo giờ (hết giờ tự trả mạng)</div>
    <div style="display:flex;align-items:center;gap:10px;margin-top:8px">
      <button class="btn lg" id="kMinus" style="min-width:56px" aria-label="Bớt 5 phút">−5′</button>
      <div id="kVal" class="num" style="flex:1;text-align:center;font-size:22px;font-weight:800"></div>
      <button class="btn lg" id="kPlus" style="min-width:56px" aria-label="Thêm 5 phút">+5′</button>
    </div>
    <div style="display:flex;gap:8px;margin-top:10px"><button class="btn sm" id="kH1" style="flex:1">+1 giờ</button><button class="btn sm" id="kReset" style="flex:1">Về 10 phút</button></div>
    <button class="btn red lg block" id="kGo" style="margin-top:12px"></button>`);
  const draw = () => { $("#kVal").textContent = txt(); $("#kGo").textContent = `Đá ${txt()}`; $("#kMinus").disabled = m <= 10; };
  const go = (min, btn) => act(btn, async () => { await api("/block", { body: { target: { kind: "device", id: mac }, minutes: min, kick: true } }); await load("fresh"); closeSheet(); }, min ? `Đã đá ${name} · tự trả mạng sau ${txt()}` : `Đã đá ${name} đến khi mở`).catch(() => {});
  $("#kMinus").onclick = () => { m = Math.max(10, m - 5); draw(); };
  $("#kPlus").onclick = () => { m = Math.min(1440, m + 5); draw(); };
  $("#kH1").onclick = () => { m = Math.min(1440, m + 60); draw(); };
  $("#kReset").onclick = () => { m = 10; draw(); };
  $("#kNow").onclick = () => go(0, $("#kNow"));
  $("#kGo").onclick = () => go(m, $("#kGo"));
  $$("[data-close]", $("#sheet")).forEach((b) => (b.onclick = closeSheet));
  draw();
}
function parentBlockSheet(mac, name) {
  sheet(`<div class="grab"></div><div class="sheet-h"><span class="av" style="background:var(--bad)">${I.lock}</span><div class="t"><h3>Bóp mạng</h3><p><b>${esc(name)}</b> vẫn nối WiFi nhưng mạng chỉ còn 1 Kbps — không chơi game, không xem video được.</p></div><button class="btn ghost icon" type="button" data-close aria-label="Đóng">${I.x}</button></div>${blockOpts()}<div class="foot"><button class="btn" data-close>Huỷ</button></div>`);
  $$("[data-close]", $("#sheet")).forEach((b) => (b.onclick = closeSheet));
  bindBlockOpts({ kind: "device", id: mac }, name);
}
/* ---------- Sheet chung ---------- */
let lastFocus = null, _confirmRes = null;
function settleConfirm(v) { if (_confirmRes) { const r = _confirmRes; _confirmRes = null; r(!!v); } }
function sheet(html) {
  settleConfirm(false);
  const ae = document.activeElement;
  if (ae && !$("#scrim").contains(ae)) lastFocus = ae;
  const root = $("#root"), sh = $("#sheet"), sc = $("#scrim");
  if (root) root.inert = true;
  sc.inert = false;
  sh.innerHTML = html; sh.scrollTop = 0;
  sc.classList.add("show"); sc.setAttribute("aria-hidden", "false");
  (sh.querySelector("[data-close], input, select, button") || sh).focus?.();
}
function closeSheet() {
  settleConfirm(false);
  const sc = $("#scrim"), root = $("#root");
  if (sc.contains(document.activeElement)) document.activeElement.blur();
  sc.classList.remove("show"); sc.setAttribute("aria-hidden", "true"); sc.inert = true;
  if (root) root.inert = false;
  const f = lastFocus; lastFocus = null;
  if (f && f.isConnected && !sc.contains(f)) f.focus?.();
}
$("#scrim").addEventListener("click", (e) => { if (e.target.id === "scrim") closeSheet(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && $("#scrim").classList.contains("show")) closeSheet(); });
function confirmBox(title, msg, ok, danger) {
  return new Promise((res) => {
    sheet(`<div class="grab"></div><div class="sheet-h"><div class="t"><h3>${title}</h3><p>${msg}</p></div></div><div class="foot"><button class="btn" id="cn">Huỷ</button><button class="btn ${danger ? "red" : "pri"}" id="cy">${ok}</button></div>`);
    _confirmRes = res;
    $("#cn").onclick = () => { _confirmRes = null; closeSheet(); res(false); };
    $("#cy").onclick = () => { _confirmRes = null; closeSheet(); res(true); };
  });
}

/* ---------- Trang: Camera WebRTC (go2rtc) & Đèn thông minh (admin) ---------- */
const CAM_NAMES = {
  ezviz_ty1: "Ezviz TY1 · Trong nhà (2247)",
  ezviz_c3w_1: "Ezviz C3W 1 · Sân vườn",
  ezviz_c3w_2: "Ezviz C3W 2 · Lầu 1",
  ezviz_h3c_2: "Ezviz H3c 2 · Tầng 2 (6225)",
  ezviz_h3c_3: "Ezviz H3c 3 · Tầng 2 (6220)",
  ezviz_f2af: "Ezviz · Tầng trệt (F2AF)",
  ezviz_f909: "Ezviz · Tầng trệt (F909)",
};

function destroyCamPcs() {
  Object.keys(S.cam.recs || {}).forEach((src) => stopCamRec(src, true));
  Object.values(S.cam.pcs || {}).forEach((pc) => { try { pc.close(); } catch {} });
  S.cam.pcs = {};
  $$(".cam-box").forEach((b) => { b.innerHTML = ""; });
}

let _sirenTimer = null;
function toggleWebSiren(on) {
  S.cam.alarmOn = on;
  if (_sirenTimer) { clearInterval(_sirenTimer); _sirenTimer = null; }
  if (!on) return;
  const beep = () => {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      const ctx = new Ctx(), o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "sawtooth";
      o.frequency.setValueAtTime(750, ctx.currentTime);
      o.frequency.linearRampToValueAtTime(1150, ctx.currentTime + 0.25);
      o.frequency.linearRampToValueAtTime(750, ctx.currentTime + 0.5);
      g.gain.setValueAtTime(0.18, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.55);
      o.connect(g); g.connect(ctx.destination);
      o.start(); o.stop(ctx.currentTime + 0.58);
    } catch {}
  };
  beep();
  _sirenTimer = setInterval(() => { if (S.cam.alarmOn) beep(); }, 800);
}

let _vsLoadedUrl = "";
async function ensureVideoStreamModule(gw) {
  if (customElements.get("video-stream")) return;
  if (_vsLoadedUrl !== gw) {
    _vsLoadedUrl = gw;
    await new Promise((resolve, reject) => {
      const sc = document.createElement("script");
      sc.type = "module";
      sc.src = `${gw}/video-stream.js`;
      sc.onload = resolve;
      sc.onerror = () => reject(new Error("Không tải được trình phát camera từ Gateway"));
      document.head.appendChild(sc);
    });
  }
  await Promise.race([
    customElements.whenDefined("video-stream"),
    new Promise((_, rej) => setTimeout(() => rej(new Error("Trình phát camera khởi tạo chậm")), 7000)),
  ]);
}

async function loadCameras() {
  destroyCamPcs();
  S.cam.loading = true; S.cam.error = null;
  if (S.tab === "cameras") render();
  try {
    const cfg = await api("/cam/config");
    S.cam.gatewayUrl = cfg.gatewayUrl || "";
    if (S.cam.gatewayUrl) {
      const r = await fetch(`${S.cam.gatewayUrl}/api/streams`, { signal: AbortSignal.timeout(7000) });
      if (!r.ok) throw new Error(`Gateway phản hồi lỗi ${r.status}`);
      const data = await r.json();
      S.cam.streams = Object.keys(data || {});
      await ensureVideoStreamModule(S.cam.gatewayUrl);
      if (!isOwner()) api("/cam/log", { body: { text: "Mở xem Camera nhà" } }).catch(() => {});
    } else {
      S.cam.streams = [];
    }
  } catch (e) {
    S.cam.error = e.message || "Không kết nối được Camera Gateway ở nhà";
    S.cam.streams = [];
  }
  S.cam.loading = false;
  if (S.tab === "cameras") { render(); mountWebRtcAll(); }
}

function getCamVideo(src) {
  const vs = $("#cam-v-" + src);
  return vs?.video || vs?.querySelector?.("video") || null;
}

function isCamMuted(src) {
  return S.cam.muted[src] !== false;
}

function setCamChip(src, cls, txt) {
  const st = $("#cam-st-" + src);
  if (!st) return;
  st.className = "chip " + cls;
  st.innerHTML = `<span class="dot"></span>${esc(txt)}`;
}

function mountCamOne(src) {
  const box = $("#cam-box-" + src);
  if (!box || !S.cam.gatewayUrl || !customElements.get("video-stream")) return;
  box.innerHTML = "";
  setCamChip(src, "warn", "Đang nối…");

  const vs = document.createElement("video-stream");
  vs.id = "cam-v-" + src;
  vs.mode = "webrtc,mse,hls,mjpeg";
  vs.media = "video,audio";
  vs.background = false;
  vs.visibilityCheck = true;
  box.appendChild(vs);

  const wsUrl = S.cam.gatewayUrl.replace(/^http/i, "ws") + "/api/ws?src=" + encodeURIComponent(src);
  vs.src = wsUrl;

  const bindVideo = () => {
    const v = vs.video || vs.querySelector("video");
    if (!v) return false;
    const muted = isCamMuted(src);
    v.muted = muted;
    v.defaultMuted = true;
    v.playsInline = true;
    v.setAttribute("playsinline", "");
    v.setAttribute("webkit-playsinline", "");
    const onLive = () => {
      v.muted = isCamMuted(src);
      setCamChip(src, "ok", "Realtime");
    };
    v.addEventListener("playing", onLive);
    v.addEventListener("loadeddata", onLive);
    v.addEventListener("waiting", () => { if (v.readyState < 3) setCamChip(src, "warn", "Đang tải…"); });
    // MSE có khi chạy tiếp mà không bắn "playing" → dựa vào timeupdate để trả chip về Realtime
    v.addEventListener("timeupdate", () => { if (v.readyState >= 3 && v.dataset.chip !== "ok") { v.dataset.chip = "ok"; setCamChip(src, "ok", "Trực tuyến"); } });
    v.addEventListener("waiting", () => { v.dataset.chip = "warn"; });
    v.addEventListener("error", () => setCamChip(src, "bad", "Lỗi luồng"));
    if (v.readyState >= 2) onLive();
    setTimeout(() => {
      if (v.isConnected && v.readyState < 2) setCamChip(src, "warn", "Chưa có hình");
    }, 12000);
    return true;
  };
  if (!bindVideo()) setTimeout(bindVideo, 150);
}

function mountWebRtcAll() {
  if (!S.cam.gatewayUrl || !S.cam.streams.length) return;
  S.cam.streams.forEach((src) => mountCamOne(src));
}

function saveBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}

function camStamp() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;
}

function snapCam(src) {
  const vs = $("#cam-v-" + src);
  const v = getCamVideo(src);
  const img = vs?.querySelector?.("img");
  const w = v?.videoWidth || img?.naturalWidth || 0;
  const h = v?.videoHeight || img?.naturalHeight || 0;
  if (!w || !h) return toast("Camera chưa có hình để chụp", 1);
  try {
    const cv = document.createElement("canvas");
    cv.width = w; cv.height = h;
    cv.getContext("2d").drawImage(v?.videoWidth ? v : img, 0, 0, w, h);
    cv.toBlob((blob) => {
      if (!blob) return toast("Không xuất được ảnh chụp", 1);
      saveBlob(blob, `cam-${src}-${camStamp()}.png`);
      toast("Đã lưu ảnh chụp vào máy");
      if (!isOwner()) api("/cam/log", { body: { text: `Chụp ảnh ${CAM_NAMES[src] || src}` } }).catch(() => {});
    }, "image/png");
  } catch {
    toast("Trình duyệt không cho chụp luồng này", 1);
  }
}

function fmtRecTime(sec) {
  const m = String(Math.floor(sec / 60)).padStart(2, "0");
  const s = String(sec % 60).padStart(2, "0");
  return `${m}:${s}`;
}

function stopCamRec(src, silent) {
  const r = S.cam.recs[src];
  if (!r) return;
  delete S.cam.recs[src];
  clearInterval(r.timer);
  if (r.stopDraw) r.stopDraw();
  try { if (r.mr.state !== "inactive") r.mr.stop(); } catch {}
  const btn = $(`[data-cam-rec="${src}"]`);
  if (btn) {
    btn.classList.remove("rec");
    btn.innerHTML = `${I.rec}Quay`;
  }
  if (!silent) toast("Đang lưu video vào máy…");
}

function toggleCamRec(src, btn) {
  if (S.cam.recs[src]) return stopCamRec(src, false);
  if (typeof MediaRecorder === "undefined") return toast("Trình duyệt chưa hỗ trợ quay video", 1);
  const v = getCamVideo(src);
  if (!v || !v.videoWidth) return toast("Camera chưa có hình để quay", 1);

  let stream = null;
  let stopDraw = null;
  if (v.srcObject instanceof MediaStream && v.srcObject.getVideoTracks().length) {
    stream = v.srcObject;
  } else if (v.captureStream || v.mozCaptureStream) {
    try { stream = (v.captureStream || v.mozCaptureStream).call(v); } catch {}
  }
  if (!stream) {
    const cv = document.createElement("canvas");
    cv.width = v.videoWidth; cv.height = v.videoHeight;
    const ctx = cv.getContext("2d");
    let alive = true;
    const draw = () => {
      if (!alive || !v.isConnected) return;
      ctx.drawImage(v, 0, 0, cv.width, cv.height);
      requestAnimationFrame(draw);
    };
    draw();
    stream = cv.captureStream(20);
    stopDraw = () => { alive = false; };
  }

  const mimes = ["video/mp4;codecs=avc1", "video/mp4", "video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm"];
  const mime = mimes.find((m) => MediaRecorder.isTypeSupported(m)) || "";
  let mr;
  try {
    mr = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
  } catch {
    if (stopDraw) stopDraw();
    return toast("Không khởi tạo được trình quay video", 1);
  }

  const chunks = [];
  mr.ondataavailable = (ev) => { if (ev.data && ev.data.size > 0) chunks.push(ev.data); };
  mr.onstop = () => {
    if (!chunks.length) return;
    const outType = mr.mimeType || mime || "video/webm";
    const ext = outType.includes("mp4") ? "mp4" : "webm";
    saveBlob(new Blob(chunks, { type: outType }), `cam-${src}-${camStamp()}.${ext}`);
    toast("Đã lưu video vào máy");
    if (!isOwner()) api("/cam/log", { body: { text: `Quay phim ${CAM_NAMES[src] || src}` } }).catch(() => {});
  };

  mr.start(1000);
  const startedAt = Date.now();
  const timer = setInterval(() => {
    const b = $(`[data-cam-rec="${src}"]`);
    if (b) b.innerHTML = `${I.stop}${fmtRecTime(Math.floor((Date.now() - startedAt) / 1000))}`;
  }, 500);
  S.cam.recs[src] = { mr, chunks, timer, startedAt, stopDraw };
  if (btn) {
    btn.classList.add("rec");
    btn.innerHTML = `${I.stop}00:00`;
  }
}

function toggleCamMute(src, btn) {
  const nextMuted = !isCamMuted(src);
  S.cam.muted[src] = nextMuted;
  const v = getCamVideo(src);
  if (v) {
    v.muted = nextMuted;
    if (!nextMuted) v.play().catch(() => {});
  }
  if (btn) btn.innerHTML = nextMuted ? `${I.volOff}Mở tiếng` : `${I.volOn}Tắt tiếng`;
}

function vCameras() {
  const c = S.cam;
  const admin = isAdmin();
  const netCams = (S.d?.known || []).filter((k) => k.kind === "camera");
  const gwCard = admin ? `
    <details class="card gw-card" style="margin-bottom:16px"${c.gatewayUrl && !c.error ? "" : " open"}>
      <summary class="card-h" style="margin:0;cursor:pointer;list-style:none"><h2>Camera Gateway</h2><div class="grow"></div>${c.gatewayUrl ? `<span class="chip ${c.error ? "bad" : "ok"}"><span class="dot"></span>${c.error ? "Offline" : "Đã nối"}</span>` : `<span class="chip warn">Chưa gắn link</span>`}</summary>
      <form class="cam-url" id="cam-gw-form" style="margin-top:12px">
        <input id="cam-gw-in" value="${esc(c.gatewayUrl)}" placeholder="Dán link Tunnel của go2rtc (vd: https://xxx.trycloudflare.com)">
        <button class="btn pri" type="submit">Lưu & Kết nối</button>
      </form>
      <div class="meta" style="margin-top:8px">Link tự cập nhật: MacBook ở nhà chạy nền <code>~/.go2rtc/watch.sh</code> mỗi 2 phút — tự dò lại IP camera, mở lại tunnel và báo link mới về đây. Chỉ cần MacBook bật và ở mạng nhà.</div>
    </details>` : "";

  return header("Camera", `<button class="btn sm ${c.alarmOn ? "red" : ""}" id="cam-siren">${I.alert}${c.alarmOn ? "Tắt còi" : "Phát còi"}</button>`) +
    gwCard +
    (c.error ? `<div class="alert bad" style="margin-bottom:16px">${I.alert}<div><b>Không kết nối được Camera Gateway</b><br>${esc(c.error)}</div></div>` : "") +
    (c.loading ? `<div class="grid g3"><div class="skel"></div><div class="skel"></div><div class="skel"></div></div>` :
      c.streams.length ? `<div class="cam-grid" style="margin-bottom:16px">${c.streams.map((src) => {
        const muted = isCamMuted(src);
        const rec = !!c.recs[src];
        return `
        <div class="card cam-card">
          <div class="cam-h">
            <b>${esc(CAM_NAMES[src] || src)}</b>
            <button class="chip warn" id="cam-st-${esc(src)}" data-cam-retry="${esc(src)}" title="Bấm để nối lại" style="cursor:pointer;border:0"><span class="dot"></span>Đang nối…</button>
          </div>
          <div class="cam-box" id="cam-box-${esc(src)}"><span>Đang khởi tạo…</span></div>
          <div class="cam-bar">
            <button class="btn sm" data-cam-mute="${esc(src)}">${muted ? I.volOff : I.volOn}${muted ? "Mở tiếng" : "Tắt tiếng"}</button>
            <button class="btn sm" data-cam-snap="${esc(src)}">${I.snap}Chụp</button>
            <button class="btn sm ${rec ? "rec" : ""}" data-cam-rec="${esc(src)}">${rec ? I.stop : I.rec}${rec ? "00:00" : "Quay"}</button>
            <button class="btn sm" data-cam-fs="${esc(src)}">${I.eye}Phóng to</button>
          </div>
        </div>`;
      }).join("")}</div>` :
      admin ? `
        <div class="card">
          <div class="card-h"><h2>Camera trong mạng nhà (Ruijie)</h2><span class="chip">${netCams.length}</span></div>
          <div class="list">${netCams.map((k) => `<div class="row"><span class="av" style="background:${floorC(k.floor)}">${I.camera}</span><div style="min-width:0"><div class="nm">${esc(k.name)}</div><div class="meta">${esc(k.floor || "—")} · ${esc(k.vendor || "EZVIZ")} · ${esc(fmtMac(k.mac))}</div></div></div>`).join("") || `<div class="empty">Chưa có dữ liệu camera</div>`}</div>
        </div>` :
      `<div class="card"><div class="empty">Chưa có camera đang hoạt động</div></div>`);
}

function bindCameras(root) {
  const sr = $("#cam-siren", root);
  if (sr) sr.onclick = () => {
    toggleWebSiren(!S.cam.alarmOn);
    sr.className = `btn sm ${S.cam.alarmOn ? "red" : ""}`;
    sr.innerHTML = `${I.alert}${S.cam.alarmOn ? "Tắt còi" : "Phát còi"}`;
  };
  const gf = $("#cam-gw-form", root);
  if (gf) gf.onsubmit = async (e) => {
    e.preventDefault();
    const url = $("#cam-gw-in", root)?.value?.trim() || "";
    await act(gf.querySelector("button"), async () => { await api("/cam/config", { body: { gatewayUrl: url } }); await loadCameras(); }, "Đã lưu Camera Gateway").catch(() => {});
  };
  $$("[data-cam-retry]", root).forEach((b) => (b.onclick = () => mountCamOne(b.dataset.camRetry)));
  $$("[data-cam-mute]", root).forEach((b) => (b.onclick = () => toggleCamMute(b.dataset.camMute, b)));
  $$("[data-cam-snap]", root).forEach((b) => (b.onclick = () => snapCam(b.dataset.camSnap)));
  $$("[data-cam-rec]", root).forEach((b) => (b.onclick = () => toggleCamRec(b.dataset.camRec, b)));
  $$("[data-cam-fs]", root).forEach((b) => (b.onclick = () => {
    const box = $("#cam-box-" + b.dataset.camFs);
    const v = getCamVideo(b.dataset.camFs);
    if (box?.requestFullscreen) box.requestFullscreen().catch(() => { v?.webkitEnterFullscreen?.(); });
    else if (v?.webkitEnterFullscreen) v.webkitEnterFullscreen();
  }));
}

/* ---------- Gắn sự kiện ---------- */
function bind(root) {
  bindNet(root);
  if (typeof bindParent === "function") bindParent(root);
  bindViews(root);
  bindCameras(root);
  $$("[data-go]", root).forEach((b) => (b.onclick = () => go(b.dataset.go)));
  $$("[data-dev]", root).forEach((b) => (b.onclick = (e) => { if (e.target.closest("[data-unblock-dev],[data-pdev],[data-kick]")) return; devSheet(b.dataset.dev); }));
  $$("[data-unblock-dev]", root).forEach((b) => (b.onclick = (e) => { e.stopPropagation(); act(b, async () => { await api("/unblock", { body: { target: { kind: "device", id: b.dataset.unblockDev } } }); await load("fresh"); }, "Đã trả mạng").catch(() => {}); }));
  $$("[data-reboot]", root).forEach((b) => (b.onclick = async () => {
    if (!(await confirmBox(`Khởi động lại ${esc(b.dataset.label)}?`, "Mạng ở tầng này sẽ mất khoảng 1–3 phút. Camera và mọi thiết bị sẽ tự kết nối lại sau đó.", "Khởi động lại", true))) return;
    act(b, () => api("/reboot", { body: { gid: Number(b.dataset.reboot), label: b.dataset.label } }), "Đã gửi lệnh — router khởi động lại trong ~2 phút").catch(() => {});
  }));
  const q = $("#q", root); if (q) q.oninput = () => { S.q = q.value; render(); };
  $$("[data-fl]", root).forEach((b) => (b.onclick = () => { S.floor = b.dataset.fl; render(); }));
  $$("[data-eweb]", root).forEach((b) => (b.onclick = () => ewebSheet(Number(b.dataset.eweb), b.dataset.label)));
  $$("[data-pdev]", root).forEach((b) => (b.onclick = () => parentBlockSheet(b.dataset.pdev, b.dataset.name)));
  $$("[data-kick]", root).forEach((b) => (b.onclick = (e) => { e.stopPropagation(); kickSheet(b.dataset.kick, b.dataset.name); }));
  // gia đình
  const pa = $("#padd"); if (pa) pa.onclick = () => personSheet(null);
  $$("[data-pedit]", root).forEach((b) => (b.onclick = () => personSheet(person(b.dataset.pedit))));
  $$("[data-pblock]", root).forEach((b) => (b.onclick = async () => {
    const p = person(b.dataset.pblock); const m = Number(b.dataset.m);
    if (!m && !(await confirmBox(`Khoá mạng ${esc(p.name)}?`, "Tất cả thiết bị của " + esc(p.name) + " sẽ mất mạng cho tới khi mở lại.", "Khoá", true))) return;
    act(b, async () => { await api("/block", { body: { target: { kind: "person", id: p.id }, minutes: m } }); await load("fresh"); }, `Đã khoá ${p.name}${m ? " " + dur(m) : ""}`).catch(() => {});
  }));
  $$("[data-punblock]", root).forEach((b) => (b.onclick = () => { const p = person(b.dataset.punblock); act(b, async () => { await api("/unblock", { body: { target: { kind: "person", id: p.id } } }); await load("fresh"); }, `Đã mở mạng cho ${p.name}`).catch(() => {}); }));
  // wifi
  const wa = $("#wadd"); if (wa) wa.onclick = wifiCreateSheet;
  $$("[data-wt]", root).forEach((b) => (b.onclick = async () => {
    if (b.dataset.sched === "1") {
      const ss = S.d.routers.find((r) => r.gid === Number(b.dataset.gid))?.ssids.find((x) => x.id === Number(b.dataset.wt));
      const st = ss?.schedule ? schState(ss.schedule.days) : null;
      return confirmBox(`“${esc(b.dataset.name)}” đang tắt theo lịch`, `Router tự tắt WiFi này ngoài khung giờ <b>${esc(schSummary(ss?.schedule?.days))}</b>${st?.next ? `, tự mở lại lúc <b>${st.next.hm}</b> ${dayLbl(st.next.day)}` : ""}.<br><br>Muốn dùng ngay bây giờ thì phải sửa time limit trong eWeb.`, "Đã hiểu");
    }
    const on = b.classList.contains("on");
    if (on && !(await confirmBox(`Tắt “${esc(b.dataset.name)}”?`, b.dataset.iot === "1" ? "<b>Đây là WiFi IoT</b> — camera, hub, quạt… dùng mạng này sẽ mất kết nối." : "Thiết bị đang dùng WiFi này sẽ mất kết nối tới khi bật lại.", "Tắt WiFi", true))) return;
    b.classList.add("busy"); b.classList.toggle("on", !on);
    try { await api("/wifi/toggle", { body: { gid: Number(b.dataset.gid), ssidId: Number(b.dataset.wt), enable: !on, name: b.dataset.name } }); const s = S.d.routers.find((r) => r.gid === Number(b.dataset.gid))?.ssids.find((x) => x.id === Number(b.dataset.wt)); if (s) s.enable = !on; toast(`${on ? "Đã tắt" : "Đã bật"} ${b.dataset.name} · router áp dụng sau ~30 giây`); load("fresh"); }
    catch (e) { b.classList.toggle("on", on); toast(e.message, 1); }
    b.classList.remove("busy");
  }));
  $$("[data-wedit]", root).forEach((b) => (b.onclick = () => wifiEditSheet(Number(b.dataset.gid), Number(b.dataset.wedit))));
  $$("[data-wdel]", root).forEach((b) => (b.onclick = async () => {
    if (!(await confirmBox(`Xoá WiFi “${esc(b.dataset.name)}”?`, "Xoá hẳn khỏi router, không khôi phục được. Thiết bị đang dùng mạng này sẽ mất kết nối.", "Xoá WiFi", true))) return;
    act(b, async () => { await api("/wifi/delete", { body: { gid: Number(b.dataset.gid), ssidId: Number(b.dataset.wdel), name: b.dataset.name } }); await load("fresh"); }, "Đã xoá WiFi").catch(() => {});
  }));
  // hẹn giờ
  const ra = $("#radd"); if (ra) ra.onclick = () => ruleSheet();
  $$("[data-rt]", root).forEach((b) => (b.onclick = async () => { b.classList.add("busy"); try { await api(`/rules/${b.dataset.rt}/toggle`, { method: "POST" }); const r = S.d.rules.find((x) => x.id === b.dataset.rt); r.enabled = !r.enabled; render(); } catch (e) { toast(e.message, 1); b.classList.remove("busy"); } }));
  $$("[data-re]", root).forEach((b) => (b.onclick = () => ruleSheet(S.d.rules.find((x) => x.id === b.dataset.re))));
  $$("[data-rd]", root).forEach((b) => (b.onclick = async () => { if (await confirmBox("Xoá lịch này?", "Lịch sẽ không chạy nữa.", "Xoá", true)) act(b, async () => { await api("/rules/" + b.dataset.rd, { method: "DELETE" }); await load("fresh"); }, "Đã xoá lịch").catch(() => {}); }));
  // dữ liệu
  const ej = $("#exj"); if (ej) ej.onclick = () => download(`wifi-nha-${new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10)}.json`, JSON.stringify({ snapshot: S.d, inventory: S.inv }, null, 2), "application/json");
  const ec = $("#exc"); if (ec) ec.onclick = () => { const c = (x) => { let s = String(x ?? ""); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return `"${s.replace(/"/g, '""')}"`; }; const rows = [["Tên", "Tầng", "Loại", "Hãng", "Của ai", "WiFi", "MAC", "Lần đầu", "Lần cuối"], ...(S.d.known || []).map((k) => [k.name, k.floor, S.d.kinds?.[k.kind] || k.kind, k.vendor, person(k.owner)?.name || "", k.ssid, fmtMac(k.mac), timeVN(k.firstSeen), timeVN(k.lastSeen)])]; download(`thiet-bi-${new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10)}.csv`, "\ufeff" + rows.map((r) => r.map(c).join(",")).join("\n"), "text/csv"); };
  // cài đặt
  const l2 = $("#loSettings"); if (l2) l2.onclick = window._askLogout || lockNow;
  if ($("#acc")) loadAccounts();
  if (typeof fidBind === "function") fidBind();
}

/* ---------- Khởi động ---------- */
async function boot() {
  S._tabChanged = true;
  shell(); render();
  try { await load("fast"); } catch (e) { toast(e.message, 1); if (!S.me) return; }
  load(); startPolling();
  if (typeof newsCheck === "function") newsCheck();
}
(async () => {
  // chờ nạp xong mọi file JS (parent.js, appblock.js…) rồi mới vẽ, tránh lỗi "abGameState is not defined"
  if (document.readyState === "loading") await new Promise((r) => document.addEventListener("DOMContentLoaded", r, { once: true }));
  try { const r = await api("/session"); if (r.me) { S.me = r.me; if (idleTooLong()) { lockNow(); return; } boot(); } else renderLogin(); } catch { if (!S.me) renderLogin(); }
})();
if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => {});
// Tự tải lại khi app có bản mới (mọi tài khoản, mọi máy): so số phiên bản trong /sw.js mỗi 2 phút và mỗi lần mở lại app.
// Đang gõ dở thì chờ lượt sau để không mất chữ.
let _appVer = null;
async function verCheck() {
  try {
    const v = (await (await fetch("/sw.js", { cache: "no-store" })).text()).match(/wn-v\d+/)?.[0];
    if (!v) return;
    if (!_appVer) { _appVer = v; return; }
    if (v !== _appVer && !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || "")) location.reload();
  } catch {}
}
verCheck();
setInterval(verCheck, 120000);
document.addEventListener("visibilitychange", () => { if (!document.hidden) verCheck(); });

/* ---------- Cầu nối app tổng Nhà Mình: trạng thái + đồng bộ Sáng/Tối ---------- */
const HUB_ORIGINS = new Set(["https://nha-minh.giadinhxuan.workers.dev", "https://xuan-san.giadinhxuan.workers.dev"]);
let HUB_ORIGIN = (() => { try { const o = (location.ancestorOrigins && location.ancestorOrigins[0]) || new URL(document.referrer).origin; return HUB_ORIGINS.has(o) ? o : "https://nha-minh.giadinhxuan.workers.dev"; } catch { return "https://nha-minh.giadinhxuan.workers.dev"; } })(); // mở trong trang tổng Xuân San (/ninesouth) hoặc link cũ Nhà Ninesouth
let hubLast = "";
function toHub(line, tone, alert) {
  if (window.parent === window) return;
  const msg = { type: "nhaminh:status", line: String(line || ""), tone: tone || "idle", alert: alert || "" };
  const k = JSON.stringify(msg);
  if (k === hubLast) return;
  hubLast = k;
  try { window.parent.postMessage(msg, HUB_ORIGIN); } catch {}
}
function getTheme() { return document.documentElement.dataset.theme === "dark" ? "dark" : "light"; }
function applyTheme(t, notifyHub = false) {
  const next = t === "dark" ? "dark" : "light";
  document.documentElement.dataset.theme = next;
  document.documentElement.style.colorScheme = next;
  const meta = document.getElementById("metaTheme");
  if (meta) meta.content = next === "dark" ? "#0F0F0F" : "#F2F4F7";
  try { localStorage.setItem("nm_theme", next); } catch {}
  if (notifyHub && window.parent !== window) {
    try { window.parent.postMessage({ type: "nhaminh:theme", theme: next }, HUB_ORIGIN); } catch {}
  }
  const b1 = $("#themeBtn"), b2 = $("#themeBtn2"), b3 = $("#themeBtn3");
  if (b1) b1.innerHTML = `${next === "dark" ? I.sun : I.moon}<span>${next === "dark" ? "Giao diện Sáng" : "Giao diện Tối"}</span>`;
  if (b2) b2.innerHTML = next === "dark" ? I.sun : I.moon;
  if (b3) b3.innerHTML = next === "dark" ? I.sun : I.moon;
}
function toggleTheme() { applyTheme(getTheme() === "dark" ? "light" : "dark", true); }
window.addEventListener("message", (e) => {
  if (!HUB_ORIGINS.has(e.origin) || !e.data) return;
  HUB_ORIGIN = e.origin;
  if (e.data.type === "nhaminh:theme" && (e.data.theme === "light" || e.data.theme === "dark")) {
    applyTheme(e.data.theme, false);
  }
});
