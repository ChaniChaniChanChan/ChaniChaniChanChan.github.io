/* =============================================================
   acts.html — 캠페인 영구 보상 체크리스트 + 스펙 자가진단
   ============================================================= */

(function () {
  "use strict";

  var D = window.POE_DATA;
  var fmt = window.PoEHub.fmt;
  var KEY = "acts-progress";

  /* ---------------- 체크리스트 ---------------- */
  var boxes = Array.prototype.slice.call(document.querySelectorAll("#act-list input[type=checkbox]"));
  var saved = window.PoEHub.store(KEY) || {};

  boxes.forEach(function (b) {
    if (saved[b.id]) b.checked = true;
    b.addEventListener("change", function () {
      var s = window.PoEHub.store(KEY) || {};
      if (b.checked) s[b.id] = 1; else delete s[b.id];
      window.PoEHub.store(KEY, s);
      updateProgress();
    });
  });

  function updateProgress() {
    if (!boxes.length) return;
    var points = 0, spirit = 0, choice = 0, done = 0;
    var res = { fire: 0, cold: 0, lightning: 0, chaos: 0 };

    boxes.forEach(function (b) {
      if (!b.checked) return;
      done++;
      var kind = b.getAttribute("data-kind");
      if (kind === "point") points += Number(b.getAttribute("data-points")) || 0;
      if (kind === "spirit") spirit += Number(b.getAttribute("data-spirit")) || 0;
      if (kind === "choice") choice++;
      if (kind === "res") {
        var t = b.getAttribute("data-res");
        if (res[t] !== undefined) res[t] += Number(b.getAttribute("data-resval")) || 0;
      }
    });

    var pct = Math.round((done / boxes.length) * 100);
    document.getElementById("prog-pct").textContent = pct + "%";
    document.getElementById("prog-count").textContent = done + " / " + boxes.length + " 완료";
    document.getElementById("prog-bar").firstElementChild.style.width = pct + "%";
    document.getElementById("prog-points").innerHTML = points + "<small>/25</small>";
    document.getElementById("prog-spirit").innerHTML = spirit + "<small>/100</small>";
    document.getElementById("prog-fire").innerHTML = res.fire + "<small>/10</small>";
    document.getElementById("prog-cold").innerHTML = res.cold + "<small>/10</small>";
    document.getElementById("prog-light").innerHTML = res.lightning + "<small>/10</small>";
    document.getElementById("prog-choice").innerHTML = choice + "<small>/7</small>";

    /* 액트별 진행도 */
    var cards = document.querySelectorAll("#act-list .act-card");
    for (var i = 0; i < cards.length; i++) {
      var card = cards[i];
      var act = card.getAttribute("data-act");
      var all = card.querySelectorAll("input[type=checkbox]");
      var on = card.querySelectorAll("input[type=checkbox]:checked");
      var label = card.querySelector('[data-pct="' + act + '"]');
      if (label) label.textContent = on.length + "/" + all.length;
      var bar = card.querySelector('[data-bar="' + act + '"]');
      if (bar) bar.firstElementChild.style.width = (on.length / all.length) * 100 + "%";
    }
  }

  document.getElementById("btn-reset").addEventListener("click", function () {
    boxes.forEach(function (b) { b.checked = false; });
    window.PoEHub.store(KEY, {});
    updateProgress();
    window.PoEHub.toast("진행도를 초기화했습니다");
  });

  /* ---------------- 자가진단 ---------------- */
  var dgAct = document.getElementById("dg-act");
  D.PENALTIES.forEach(function (p) {
    var o = document.createElement("option");
    o.value = p.id;
    o.textContent = p.label + (p.penalty ? "  − " + p.penalty + "%" : "  (페널티 없음)");
    dgAct.appendChild(o);
  });
  dgAct.value = "act4";

  var ids = ["dg-act", "dg-level", "dg-life", "dg-es", "dg-spirit", "dg-fire", "dg-cold", "dg-light", "dg-chaos", "dg-mult"];

  function num(id) {
    var v = Number(document.getElementById(id).value);
    return isNaN(v) ? 0 : v;
  }

  function diagnose() {
    var penalty = window.PoE.penaltyForStep(dgAct.value);
    var r = window.PoE.resistanceResult({
      penalty: penalty,
      fire: num("dg-fire"),
      cold: num("dg-cold"),
      lightning: num("dg-light"),
      chaos: num("dg-chaos"),
      maxBonus: 0,
      charmRes: 0
    });

    var level = Math.max(1, num("dg-level"));
    var mult = Math.max(10, num("dg-mult")); /* 권장 생명력 계수 */
    var effLife = num("dg-life") + num("dg-es");
    var recLife = level * mult;
    var ratio = recLife > 0 ? effLife / recLife : 0;
    var spirit = num("dg-spirit");

    var elems = [
      { key: "fire", label: "화염" },
      { key: "cold", label: "냉기" },
      { key: "lightning", label: "번개" }
    ];
    var resBad = [], resWarn = [];
    elems.forEach(function (e) {
      var o = r[e.key];
      if (o.gapTo75 >= 15) resBad.push({ label: e.label, gap: o.gapTo75, need: o.needRaw });
      else if (o.gapTo75 > 0) resWarn.push({ label: e.label, gap: o.gapTo75, need: o.needRaw });
    });
    var lifeBad = ratio < 0.8;
    var lifeWarn = ratio < 1;

    /* 타일 */
    var stats = "";
    stats += tile("유효 생명력", fmt(effLife), ratio >= 1 ? "good" : ratio >= 0.8 ? "warn" : "bad");
    stats += tile("권장 생명력", fmt(recLife), "");
    stats += tile("화염 유효", fmt(r.fire.effective, 0) + "%", r.fire.gapTo75 > 0 ? "warn" : "good");
    stats += tile("냉기 유효", fmt(r.cold.effective, 0) + "%", r.cold.gapTo75 > 0 ? "warn" : "good");
    stats += tile("번개 유효", fmt(r.lightning.effective, 0) + "%", r.lightning.gapTo75 > 0 ? "warn" : "good");
    stats += tile("카오스 유효", fmt(r.chaos.effective, 0) + "%", r.chaos.effective >= 0 ? "good" : "bad");
    document.getElementById("dg-stats").innerHTML = stats;

    /* 판정 */
    var v = document.getElementById("dg-verdict");
    v.className = "note";
    var head;
    if (resBad.length || lifeBad) {
      v.className = "note bad";
      head = "<b>위험 — 다음 보스에서 한 방에 죽을 수 있습니다.</b>";
    } else if (resWarn.length || lifeWarn) {
      v.className = "note warn";
      head = "<b>주의 — 보스전은 가능하지만 여유가 없습니다.</b>";
    } else {
      v.className = "note good";
      head = "<b>합격 — 현재 구간 기준을 넘겼습니다.</b>";
    }
    var parts = [];
    if (resBad.length) parts.push(resBad.map(function (x) { return x.label + " " + fmt(x.gap, 0) + "%p 부족"; }).join(", "));
    if (resWarn.length) parts.push(resWarn.map(function (x) { return x.label + " " + fmt(x.gap, 0) + "%p 부족"; }).join(", "));
    if (lifeBad || lifeWarn) parts.push("생명력 " + fmt(Math.max(0, recLife - effLife)) + " 부족");
    v.innerHTML = head + " " + (parts.length ? parts.join(" · ") : "저항·생명력 모두 기준 이상입니다.") +
      ' <span class="tiny dim">(구간 페널티 −' + penalty + "%)</span>";

    /* 조언 */
    var ad = "";
    if (resBad.length || resWarn.length) {
      var all = resBad.concat(resWarn);
      ad += '<div class="note">';
      ad += "<b>저항 보충</b><br>" + all.map(function (x) {
        return x.label + ": 원시 " + fmt(x.need, 0) + "%까지 " + fmt(x.gap, 0) + "%p 필요";
      }).join("<br>");
      ad += "</div>";
    }
    if (lifeBad || lifeWarn) {
      ad += '<div class="note">' + "<b>생명력</b><br>권장 " + fmt(recLife) + " / 현재 " + fmt(effLife) + ". " +
        "방어구의 생명력 접두, 패시브의 최대 생명력 노드, 1막·5막 영구 보상을 확인하세요." + "</div>";
    }
    if (spirit > 0) {
      ad += '<div class="kv"><span>정신력</span><span>' + fmt(spirit) + " <span class=\"tiny dim\">(캠페인 최대 100)</span></span></div>";
    }
    if (dgAct.value === "maps" && r.chaos.effective < 40) {
      ad += '<div class="note warn">맵에서는 카오스 저항 40% 전후를 참고치로 봅니다. 현재 ' + fmt(r.chaos.effective, 0) + "%입니다.</div>";
    }
    document.getElementById("dg-advice").innerHTML = ad;
  }

  function tile(k, v, cls) {
    return '<div class="stat ' + (cls || "") + '"><div class="k">' + k + '</div><div class="v">' + v + "</div></div>";
  }

  ids.forEach(function (id) {
    var node = document.getElementById(id);
    node.addEventListener("input", diagnose);
    node.addEventListener("change", diagnose);
  });

  /* 초기화 */
  updateProgress();
  diagnose();
})();
