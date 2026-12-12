/* =============================================================
   PoE2 유틸리티 허브 — 공용 스크립트
   · 상단 내비게이션 활성 표시
   · 광고 슬롯 렌더링(애드센스 승인 후 한 곳만 채우면 전체 적용)
   · 토스트, 숫자 포맷, localStorage 헬퍼
   ============================================================= */

/* 애드센스 설정 -------------------------------------------------
   승인 후 아래 client 값과 슬롯 ID만 채우면 모든 페이지의
   광고 자리가 실제 광고로 바뀝니다. 비워 두면 안내용 자리 표시가 유지됩니다.
   ------------------------------------------------------------- */
window.POE2HUB_CONFIG = window.POE2HUB_CONFIG || {
  adsense: {
    client: "", // 예: "ca-pub-1234567890123456"
    slots: {
      top: "",    // 상단 배너 슬롯 ID
      mid: "",    // 본문 중간 슬롯 ID
      bottom: ""  // 하단 슬롯 ID
    }
  }
};

(function () {
  "use strict";

  /* ---------- 내비게이션 ---------- */
  function markNav() {
    var here = location.pathname.split("/").pop() || "index.html";
    var links = document.querySelectorAll(".site-nav a");
    for (var i = 0; i < links.length; i++) {
      var href = links[i].getAttribute("href") || "";
      if (href === here || (here === "index.html" && href === "index.html")) {
        links[i].classList.add("is-active");
      }
    }
  }

  /* ---------- 광고 ---------- */
  function initAds() {
    var cfg = window.POE2HUB_CONFIG.adsense;
    if (!cfg || !cfg.client) return;

    var slots = document.querySelectorAll(".ad-slot[data-ad]");
    if (!slots.length) return;

    var s = document.createElement("script");
    s.async = true;
    s.src = "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=" + encodeURIComponent(cfg.client);
    s.crossOrigin = "anonymous";
    document.head.appendChild(s);

    for (var i = 0; i < slots.length; i++) {
      var el = slots[i];
      var key = el.getAttribute("data-ad");
      var slotId = cfg.slots[key];
      if (!slotId) continue;
      el.innerHTML = "";
      var ins = document.createElement("ins");
      ins.className = "adsbygoogle";
      ins.style.display = "block";
      ins.setAttribute("data-ad-client", cfg.client);
      ins.setAttribute("data-ad-slot", slotId);
      ins.setAttribute("data-ad-format", "auto");
      ins.setAttribute("data-full-width-responsive", "true");
      el.appendChild(ins);
      try {
        (window.adsbygoogle = window.adsbygoogle || []).push({});
      } catch (e) {
        /* 광고 차단기 등으로 실패해도 페이지 동작에는 영향 없음 */
      }
    }
  }

  /* ---------- 토스트 ---------- */
  var toastTimer = null;
  function toast(msg) {
    var el = document.getElementById("toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "toast";
      el.className = "toast";
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add("show");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove("show"); }, 1800);
  }

  /* ---------- 숫자/저장 헬퍼 ---------- */
  function fmt(n, digits) {
    if (n === null || n === undefined || isNaN(n)) return "—";
    var d = digits === undefined ? 0 : digits;
    return Number(n).toLocaleString("ko-KR", { minimumFractionDigits: d, maximumFractionDigits: d });
  }

  function clamp(n, lo, hi) { return Math.min(hi, Math.max(lo, n)); }

  function store(key, value) {
    try {
      if (value === undefined) {
        var raw = localStorage.getItem("poe2hub:" + key);
        return raw === null ? null : JSON.parse(raw);
      }
      localStorage.setItem("poe2hub:" + key, JSON.stringify(value));
      return value;
    } catch (e) {
      return null;
    }
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { toast("복사했습니다"); }, function () { toast("복사 실패 — 직접 선택해 주세요"); });
      return;
    }
    var ta = document.createElement("textarea");
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); toast("복사했습니다"); } catch (e) { toast("복사 실패"); }
    document.body.removeChild(ta);
  }

  window.PoEHub = {
    fmt: fmt,
    clamp: clamp,
    store: store,
    toast: toast,
    copyText: copyText
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () { markNav(); initAds(); });
  } else {
    markNav();
    initAds();
  }
})();
