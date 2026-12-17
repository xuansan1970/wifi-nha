/* WiFi Nhà — mục "Tính năng mới" + bảng bật lên.
   Tin được GOM THEO TÍNH NĂNG: mỗi tính năng lớn là 1 nhóm, bên trong là các cập nhật nhỏ (mới nhất ở trên).
   Ai mở app mà còn cập nhật chưa xem thì hiện bảng bật lên (chỉ các cập nhật mới, vẫn gom theo nhóm).
   Bấm "Đã hiểu" thì server ghi lại theo từng người (Xuân San / Ba / Mẹ), lần sau không hiện lại.
   THÊM CẬP NHẬT: thêm 1 dòng lên ĐẦU items của đúng nhóm (id không trùng); tính năng mới hẳn thì thêm nhóm mới.
   Nhóm có cập nhật mới nhất tự lên đầu. admin: true = chỉ Xuân San thấy. */
"use strict";
const NEWS = [
  { g: "wifi", ic: "wifi", c: "#34C759", title: "WiFi trong nhà", items: [
    { id: "n6-xoa-wifi", date: "03/12/2026", text: "Xoá WiFi ngay trong bảng “Giờ dùng”: bấm vào tên WiFi → kéo xuống “Xoá WiFi”. Xoá cùng lúc ở mọi tầng, lịch giờ dùng của WiFi đó cũng xoá theo. WiFi riêng và WiFi camera không xoá ở đây được." },
  ] },
  { g: "chan", ic: "console", c: "#7B5CFF", title: "Chặn game, bóp mạng, đá khỏi mạng", items: [
    { id: "n5-da-khoi-mang", date: "29/11/2026", text: "Mục Chặn có nút riêng “Đá khỏi mạng” cho lúc con không nghe lời: máy bị ngắt hẳn khỏi WiFi. Chọn “Đá ngay” hoặc hẹn giờ từ 10 phút, mỗi lần +5 phút hay +1 giờ, tối đa 24 giờ. Hết giờ tự vào lại." },
    { id: "n5-bop-wifi", date: "29/11/2026", text: "Bật “Chặn game” là WiFi gia đình cả 3 tầng giảm còn 64 Kbps, mức thấp nhất router cho đặt: vẫn thấy và vào được WiFi, nhắn tin chậm, không chơi game hay xem video được, VPN cũng không giúp gì. Tắt chặn game là mạng nhanh lại. Lưu ý: lúc bật, TV và điện thoại dùng WiFi gia đình cũng chậm theo. WiFi IoT, camera, đồ nhà thông minh và máy của Xuân San không bị ảnh hưởng." },
    { id: "n5-danh-sach", date: "29/11/2026", text: "Mục Chặn có danh sách máy đang dùng mạng, ghi rõ từng máy: Bình thường, Đang bóp, Đã đá khỏi mạng hay Miễn bóp. Bấm vào máy để bóp, trả mạng hoặc đá." },
    { id: "n2-chan-game", date: "28/11/2026", text: "Mục Mạng → bấm “Chặn game” là chặn hết game; bấm lại là mở. TV vẫn xem YouTube, Netflix." },
    { id: "n2-chan-them", date: "24/11/2026", text: "Gạt để chặn TikTok, YouTube…; đặt giờ để tự chặn, tự mở. Máy dùng 4G thì không chặn được." },
  ] },
  { g: "trang-dau", ic: "clock", c: "#2F7BFF", title: "Trang đầu", items: [
    { id: "n3-dang-chay", date: "29/11/2026", text: "Thẻ “Đang chạy”: việc gì có hẹn giờ (chặn máy, đá khỏi mạng, cho dùng thêm giờ, hẹn tắt/bật mạng) đều hiện đồng hồ đếm ngược ở đầu trang. Ai bấm thì cả nhà đều thấy." },
    { id: "n2-may-tinh", date: "28/11/2026", text: "Trên máy tính, các ô xếp cạnh nhau, thấy hết một lần. Mở trong Nhà Mình thì menu nằm ngang phía trên." },
  ] },
  { g: "bao-mat", ic: "user", c: "#E0469B", title: "Tài khoản & bảo mật", items: [
    { id: "n7-khoa-15p", date: "12/12/2026", text: "Khoá 15 phút chặt hơn: để máy yên 15 phút là app tự khoá, kể cả khi app tự tải lại hay mở lại. Ví dụ: Ba xem xong để máy đó, 15 phút sau ai cầm lên cũng phải nhập mã PIN. Lần đầu sau cập nhật, mọi máy nhập lại PIN một lần." },
    { id: "n2-faceid", date: "24/11/2026", text: "Mở app bằng khuôn mặt: bật ở Cài đặt → “Bật trên máy này”. Để máy 15 phút không dùng, app tự khoá." },
  ] },
  { g: "dien-thoai", ic: "phone", c: "#12B5A8", title: "Giao diện", items: [
    { id: "n6-chuan-hoa", date: "03/12/2026", text: "Chữ, khoảng cách và nút bấm đồng đều trên mọi màn hình: chữ rõ hơn, nút to dễ bấm hơn, không còn ô trống thừa hay chữ bị cắt “…”." },
    { id: "n2-5-tab", date: "28/11/2026", text: "5 mục ở thanh dưới: Mạng · WiFi · Chặn · Thiết bị · Thêm. Mỗi mục một việc, dễ tìm." },
  ] },
  { g: "thiet-bi", ic: "tv", c: "#FF8A1F", title: "Thiết bị", items: [
    { id: "n2-ten-may", date: "24/11/2026", text: "Camera, TV, laptop hiện đúng tên và loại. Máy giấu tên ghi là “Thiết bị ẩn danh”." },
    { id: "n2-hoat-dong", admin: true, date: "24/11/2026", text: "Mục Hoạt động: xem máy nào đã vào mạng, dùng bao nhiêu dữ liệu, sóng mạnh hay yếu." },
  ] },
];
I.spark = P('<path d="M11 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/><path d="M19 16v4M17 18h4"/>');
const dkey = (d) => d.split("/").reverse().join("");
// Nhóm (đã lọc theo quyền), nhóm có cập nhật mới nhất lên đầu
const newsGroups = () => NEWS.map((g) => ({ ...g, items: g.items.filter((n) => !n.admin || isAdmin()) })).filter((g) => g.items.length)
  .map((g, i) => ({ g, i, k: Math.max(...g.items.map((n) => +dkey(n.date))) })).sort((a, b) => b.k - a.k || a.i - b.i).map((x) => x.g);
const newsFor = () => newsGroups().flatMap((g) => g.items);
const newsUnseen = () => (S.newsSeen ? newsFor().filter((n) => !S.newsSeen.includes(n.id)).length : 0);
// 1 nhóm = 1 thẻ: icon màu + tên tính năng + số cập nhật mới; bên trong là các cập nhật nhỏ
const newsGroup = (g, isFresh, open) => {
  const nf = g.items.filter(isFresh).length;
  const isOpen = S.newsOpen && g.g in S.newsOpen ? S.newsOpen[g.g] : (open || !!nf);
  return `<details class="news-i news-g${nf ? " fresh" : ""}" data-news-g="${esc(g.g)}" style="--nc:${g.c || "var(--pri)"}"${isOpen ? " open" : ""}><summary><span class="news-ic">${I[g.ic] || I.spark}</span><div class="news-b"><div class="news-t">${esc(g.title)}${nf ? ` <span class="news-new">${nf} MỚI</span>` : ""}</div><div class="news-d">${g.items.length} cập nhật · gần nhất ${esc(g.items[0]?.date || "")}</div></div></summary><ul class="news-sub">${g.items.map((n) => `<li${isFresh(n) ? ' class="fresh"' : ""}><div class="news-d">${esc(n.date)}${isFresh(n) ? ' <span class="news-new">MỚI</span>' : ""}</div><p>${esc(n.text)}</p></li>`).join("")}</ul></details>`;
};
document.addEventListener("toggle", (e) => { const d = e.target; if (d?.dataset?.newsG) (S.newsOpen ||= {})[d.dataset.newsG] = d.open; }, true);
async function newsMark(ids) {
  if (!ids.length) return;
  S.newsSeen = [...new Set([...(S.newsSeen || []), ...ids])];
  try { await api("/news", { body: { ids } }); } catch {}
}
/* Mục "Tính năng mới": gom theo tính năng, nhóm mới cập nhật ở trên */
function vNews() {
  const seen = S.newsSeen || [];
  const isFresh = (n) => (S.newsFresh || []).includes(n.id) || (S.newsSeen && !seen.includes(n.id));
  const gs = newsGroups();
  return header("Tính năng mới") + `<p class="meta" style="margin:-4px 0 14px">Gom theo từng tính năng. Bấm vào tính năng để xem các lần cập nhật.</p><div class="news" style="max-width:720px">${gs.map((g, i) => newsGroup(g, isFresh, i === 0)).join("") || '<div class="meta">Chưa có cập nhật nào.</div>'}</div>`;
}
// Mở mục này = đã xem: xoá số đỏ (các nhãn "Mới" vẫn giữ cho lần xem này)
function newsOpened() { const ids = newsFor().filter((n) => S.newsSeen && !S.newsSeen.includes(n.id)).map((n) => n.id); S.newsFresh = ids; if (ids.length) newsMark(ids).then(() => { if (S.me) shell(), render(); }); }
// Bảng bật lên khi vào app nếu còn cập nhật chưa xem: chỉ các cập nhật mới, vẫn gom theo tính năng
function newsSheet(items) {
  const ids = new Set(items.map((n) => n.id));
  const gs = newsGroups().map((g) => ({ ...g, items: g.items.filter((n) => ids.has(n.id)) })).filter((g) => g.items.length);
  sheet(`<div class="grab"></div><div class="sheet-h"><span class="av news-hero">${I.spark}</span><div class="t"><h3>Tính năng mới <span class="news-new">${items.length} MỚI</span></h3><p>${gs.length} tính năng vừa cập nhật. Đọc 30 giây là nắm.</p></div><button class="btn ghost icon" data-close aria-label="Đóng">${I.x}</button></div>
    <div class="news">${gs.map((g) => newsGroup(g, () => true, true)).join("")}</div>
    <div class="foot"><button class="btn pri block" id="newsOk" style="height:48px">Đã hiểu</button></div>`);
  $$("[data-close]", $("#sheet")).forEach((b) => (b.onclick = closeSheet));
  $("#newsOk").onclick = () => { closeSheet(); newsMark([...ids]).then(() => { if (S.me) shell(), render(); }); };
}
// Gọi sau khi vào app (mỗi phiên đăng nhập hỏi server 1 lần): nạp danh sách đã xem, hiện số đỏ và bảng bật lên
async function newsCheck() {
  if (!S.me || S._news === S.me.uid) return;
  S._news = S.me.uid; S.newsSeen = null;
  try {
    S.newsSeen = (await api("/news")).seen;
    if (!S.me) return;
    shell(); render();
    const fresh = newsFor().filter((n) => !S.newsSeen.includes(n.id));
    if (fresh.length && S.tab !== "news" && !$("#scrim").classList.contains("show")) newsSheet(fresh);
  } catch {}
}
