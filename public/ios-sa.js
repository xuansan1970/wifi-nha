/* Chuẩn iOS (skill chuan-thiet-ke-ui §15) — app này cài thẳng ra màn hình chính (không qua app tổng).
   iOS 26+ có lúc báo khung nhìn hụt ~55pt đáy và KHÔNG vẽ position:fixed xuống vùng đó → thanh tab bị đẩy lên cao/bị cắt.
   Cách xử lý: khung html/body cao đúng màn hình thật, nội dung cuộn trong #sa-scroll, body có transform để mọi phần tử
   "fixed" (thanh tab, sheet, toast) bám theo body cao đủ màn hình thay vì khung nhìn bị hụt. Chỉ chạy khi mở dạng app,
   không chạy khi nhúng trong app tổng hay mở bằng trình duyệt. */
(() => {
  try {
    if (window.self !== window.top) return;
    if (!(navigator.standalone || matchMedia("(display-mode: standalone)").matches)) return;
    const isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    if (!isIOS) return;
    const d = document.documentElement;
    d.classList.add("sa");
    const fit = () => {
      const hi = innerHeight >= innerWidth ? Math.max(screen.width, screen.height) : Math.min(screen.width, screen.height);
      const short = hi - innerHeight;
      const h = !matchMedia("(pointer: fine)").matches && short > 0 && short <= 90 ? hi : innerHeight;
      d.style.setProperty("--app-h", h + "px");
    };
    fit();
    addEventListener("resize", fit);
    addEventListener("orientationchange", () => setTimeout(fit, 300));
    const wrap = () => {
      if (!d.classList.contains("sa")) return;
      if (document.getElementById("sa-scroll")) return;
      const box = document.createElement("div");
      box.id = "sa-scroll";
      for (const n of [...document.body.childNodes]) {
        if (n.nodeType === 1 && (/^(SCRIPT|STYLE|LINK|TEMPLATE|NOSCRIPT)$/.test(n.tagName) || getComputedStyle(n).position === "fixed")) continue;
        box.appendChild(n);
      }
      document.body.prepend(box);
      // trang cũ cuộn bằng window → chuyển sang khung cuộn mới
      window.scrollTo = (...a) => box.scrollTo(...a);
      window.scrollBy = (...a) => box.scrollBy(...a);
    };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", wrap, { once: true });
    else wrap();
  } catch (e) { /* không chặn app */ }
})();
