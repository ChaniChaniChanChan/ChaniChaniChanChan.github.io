/* =============================================================
   dps.html — 무기 비교 + 저항 계산기
   ============================================================= */

(function () {
  "use strict";

  var D = window.POE_DATA;
  var fmt = window.PoEHub.fmt;

  function el(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s === null || s === undefined ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function dash(v, digits) {
    if (v === null || v === undefined || isNaN(v)) return "—";
    return fmt(v, digits === undefined ? 1 : digits);
  }

  /* ---------------- 샘플 옵션 ---------------- */
  var selA = el("sample-a");
  var selB = el("sample-b");
  if (D && D.SAMPLES) {
    D.SAMPLES.forEach(function (s) {
      [selA, selB].forEach(function (sel) {
        var o = document.createElement("option");
        o.value = s.id;
        o.textContent = s.label + " — " + s.note;
        sel.appendChild(o);
      });
    });
  }

  var taA = el("ta-a");
  var taB = el("ta-b");
  var sideResult = { a: null, b: null };

  /* ---------------- 결과 카드 ---------------- */
  function summaryHtml(parsed, dps) {
    var name = parsed.name ? esc(parsed.name) : "(이름 없음)";
    var base = parsed.base ? esc(parsed.base) : "";
    var meta = [];
    if (parsed.itemClass) meta.push(esc(parsed.itemClass));
    if (parsed.itemLevel) meta.push("아이템 레벨 " + parsed.itemLevel);
    if (parsed.quality !== null) meta.push("품질 " + parsed.quality + "%");

    var rows =
      '<div class="flex-between">' +
        '<div><div style="font-weight:800">' + name + '</div>' +
        '<div class="tiny dim">' + base + (base && meta.length ? " · " : "") + meta.join(" · ") + '</div></div>' +
        '<div style="text-align:right"><div class="tiny dim">총 DPS</div>' +
        '<div style="font-size:1.55rem;font-weight:800;color:var(--gold-2);font-variant-numeric:tabular-nums">' +
        dash(dps.totalDps, 1) + '</div></div>' +
      '</div>' +
      '<div class="stats mt1">' +
        tile("물리 DPS", dash(dps.physDps, 1)) +
        tile("원소 DPS", dash(dps.eleDps, 1)) +
        tile("카오스 DPS", dash(dps.chaosDps, 1)) +
        tile("평균 타격", dash(dps.avgHit, 1)) +
        tile("치명타 기대", dash(dps.critDps, 1), "gold") +
        tile("공속/치명", dash(parsed.aps, 2) + " / " + (parsed.crit === null ? "—" : dash(parsed.crit, 2) + "%")) +
      '</div>' +
      '<div class="kv mt1"><span>치명타 배율</span><span>' + dash(dps.critMulti, 2) + "배" +
        (parsed.cdbFlat || parsed.cdbInc ? " <span class=\"tiny dim\">(보너스 " + parsed.cdbFlat + "%" + (parsed.cdbInc ? " · 증가 " + parsed.cdbInc + "%" : "") + ")</span>" : " <span class=\"tiny dim\">(기본)</span>") +
      '</span></div>' +
      '<div class="kv"><span>치명타로 오르는 DPS</span><span>+' + dash(dps.dpsGainFromCrit, 1) + '</span></div>';

    return rows;
  }

  function tile(k, v, cls) {
    return '<div class="stat ' + (cls || "") + '"><div class="k">' + k + '</div><div class="v">' + v + '</div></div>';
  }

  /* ---------------- 무기 한쪽 렌더 ---------------- */
  function renderSide(side) {
    var ta = side === "a" ? taA : taB;
    var out = el("res-" + side);
    var warn = el("warn-" + side);
    var text = ta.value;

    warn.innerHTML = "";
    if (!text.trim()) {
      out.innerHTML = '<p class="dim tiny mb0">아이템을 붙여넣거나 샘플을 불러오세요.</p>';
      sideResult[side] = null;
      renderCompare();
      return;
    }

    var parsed = window.PoE.parseItemText(text);
    var dps = window.PoE.calcDps(parsed);

    if (parsed.warnings.length) {
      warn.innerHTML = parsed.warnings.map(function (w) { return "· " + esc(w); }).join("<br>");
    }

    if (!dps.ok) {
      out.innerHTML = '<p class="dim tiny mb0">DPS를 계산할 수 없습니다. 위 안내를 확인하세요.</p>';
      sideResult[side] = null;
      renderCompare();
      return;
    }

    out.innerHTML = summaryHtml(parsed, dps);
    sideResult[side] = { parsed: parsed, dps: dps };
    renderCompare();
  }

  /* ---------------- 비교표 ---------------- */
  var ROWS = [
    { key: "totalDps", label: "총 DPS", digits: 1 },
    { key: "physDps", label: "물리 DPS", digits: 1 },
    { key: "eleDps", label: "원소 DPS", digits: 1 },
    { key: "chaosDps", label: "카오스 DPS", digits: 1 },
    { key: "critDps", label: "치명타 기대 DPS", digits: 1 },
    { key: "avgHit", label: "평균 타격", digits: 1 },
    { key: "critMulti", label: "치명타 배율", digits: 2, unit: "배" }
  ];

  function renderCompare() {
    var body = el("cmp-body");
    var A = sideResult.a, B = sideResult.b;
    if (!A && !B) {
      body.innerHTML = '<tr><td colspan="4" class="dim">두 무기 중 하나 이상을 붙여넣으면 비교표가 채워집니다.</td></tr>';
      return;
    }
    var html = "";
    ROWS.forEach(function (row) {
      var va = A ? A.dps[row.key] : null;
      var vb = B ? B.dps[row.key] : null;
      var diff = (va !== null && vb !== null && va !== 0) ? ((vb - va) / va) * 100 : null;
      var cls = "";
      var txt = "—";
      if (diff !== null) {
        if (diff > 0.05) { cls = "green"; txt = "+" + fmt(diff, 1) + "%"; }
        else if (diff < -0.05) { cls = "red"; txt = fmt(diff, 1) + "%"; }
        else { cls = "dim"; txt = "동일"; }
      }
      html += "<tr><td>" + row.label + "</td>" +
        '<td class="num">' + (va === null ? "—" : dash(va, row.digits) + (row.unit || "")) + "</td>" +
        '<td class="num">' + (vb === null ? "—" : dash(vb, row.digits) + (row.unit || "")) + "</td>" +
        '<td class="num ' + cls + '" style="font-weight:800">' + txt + "</td></tr>";
    });

    if (A && B) {
      var d = ((B.dps.totalDps - A.dps.totalDps) / A.dps.totalDps) * 100;
      var verdict;
      if (d > 2) verdict = "무기 B가 총 DPS " + fmt(d, 1) + "% 우세합니다.";
      else if (d < -2) verdict = "무기 A가 총 DPS " + fmt(-d, 1) + "% 우세합니다.";
      else verdict = "총 DPS 차이가 " + fmt(Math.abs(d), 1) + "%로 사실상 동급입니다. 치명타·공속·부가 옵션을 보고 고르세요.";
      html += '<tr><td colspan="4" class="dim" style="white-space:normal;padding-top:.7rem">' + verdict + "</td></tr>";
    }
    body.innerHTML = html;
  }

  /* ---------------- 이벤트 ---------------- */
  var timer = null;
  function bindTextarea(ta, side) {
    ta.addEventListener("input", function () {
      if (timer) clearTimeout(timer);
      timer = setTimeout(function () { renderSide(side); }, 130);
    });
  }
  bindTextarea(taA, "a");
  bindTextarea(taB, "b");

  function bindSample(sel, ta, side) {
    sel.addEventListener("change", function () {
      var id = sel.value;
      if (!id) return;
      var s = null;
      for (var i = 0; i < D.SAMPLES.length; i++) if (D.SAMPLES[i].id === id) s = D.SAMPLES[i];
      if (s) {
        ta.value = s.text;
        renderSide(side);
      }
      sel.value = "";
    });
  }
  bindSample(selA, taA, "a");
  bindSample(selB, taB, "b");

  el("btn-clear-a").addEventListener("click", function () { taA.value = ""; renderSide("a"); });
  el("btn-clear-b").addEventListener("click", function () { taB.value = ""; renderSide("b"); });
  el("btn-copy-a-b").addEventListener("click", function () {
    taB.value = taA.value;
    renderSide("b");
    window.PoEHub.toast("무기 A 텍스트를 B로 복사했습니다");
  });

  /* =============================================================
     저항 계산기
     ============================================================= */
  var resAct = el("res-act");
  D.PENALTIES.forEach(function (p) {
    var o = document.createElement("option");
    o.value = p.id;
    o.textContent = p.label + (p.penalty ? "  − " + p.penalty + "%" : "  (페널티 없음)");
    resAct.appendChild(o);
  });
  resAct.value = "act1";

  var CHARMS = [
    { v: "", label: "없음", ail: "" },
    { v: "thaw", label: "해동 (동결)", ail: "동결" },
    { v: "staunch", label: "지혈 (출혈)", ail: "출혈" },
    { v: "stone", label: "석화 (기절)", ail: "기절" },
    { v: "douse", label: "소화 (점화)", ail: "점화" },
    { v: "ground", label: "접지 (감전)", ail: "감전" },
    { v: "anti", label: "해독 (중독)", ail: "중독" }
  ];

  var charmRow = el("charm-row");
  for (var c = 1; c <= 6; c++) {
    var wrap = document.createElement("div");
    wrap.style.flex = "1 1 120px";
    var lab = document.createElement("label");
    lab.className = "field-label";
    lab.setAttribute("for", "charm-" + c);
    lab.textContent = c + "번 칸";
    var sel = document.createElement("select");
    sel.id = "charm-" + c;
    CHARMS.forEach(function (ch) {
      var o = document.createElement("option");
      o.value = ch.v;
      o.textContent = ch.label;
      sel.appendChild(o);
    });
    sel.addEventListener("change", computeRes);
    wrap.appendChild(lab);
    wrap.appendChild(sel);
    charmRow.appendChild(wrap);
  }

  function computeRes() {
    var penalty = window.PoE.penaltyForStep(resAct.value);
    var opts = {
      penalty: penalty,
      fire: Number(el("res-fire").value),
      cold: Number(el("res-cold").value),
      lightning: Number(el("res-lightning").value),
      chaos: Number(el("res-chaos").value),
      maxBonus: Number(el("res-max").value),
      charmRes: Number(el("res-charm").value)
    };
    var r = window.PoE.resistanceResult(opts);

    /* 부적 커버리지 */
    var covered = [];
    for (var i = 1; i <= 6; i++) {
      var v = el("charm-" + i).value;
      for (var j = 0; j < CHARMS.length; j++) {
        if (CHARMS[j].v === v && CHARMS[j].ail && covered.indexOf(CHARMS[j].ail) < 0) covered.push(CHARMS[j].ail);
      }
    }
    el("charm-coverage").textContent = covered.length
      ? "커버: " + covered.join(" · ") + " (" + covered.length + "/6칸)"
      : "선택된 부적이 없습니다. 6칸 중 필요한 상태이상 대응을 골라 보세요.";

    /* 결과 타일 */
    var defs = [
      { key: "fire", label: "화염", elem: true },
      { key: "cold", label: "냉기", elem: true },
      { key: "lightning", label: "번개", elem: true },
      { key: "chaos", label: "카오스", elem: false }
    ];
    var stats = "";
    var worst = null;
    defs.forEach(function (d) {
      var o = r[d.key];
      var cls = o.gapTo75 > 0 ? (o.gapTo75 >= 20 ? "bad" : "warn") : "good";
      stats += '<div class="stat ' + cls + '"><div class="k">' + d.label + ' 유효</div>' +
        '<div class="v">' + fmt(o.effective, 0) + '<small>%</small></div>' +
        '<div class="tiny dim">' + (o.gapTo75 > 0 ? (d.elem ? "75%까지 " + fmt(o.gapTo75, 0) + "% 부족" : "카오스 " + fmt(o.effective, 0) + "%") : (o.overCap > 0 ? "상한 초과 " + fmt(o.overCap, 0) + "%" : "상한 도달")) + '</div></div>';
      if (d.elem && o.gapTo75 > 0 && (!worst || o.gapTo75 > worst.gap)) worst = { label: d.label, gap: o.gapTo75, key: d.key };
    });
    el("res-stats").innerHTML = stats;

    /* 판정문 */
    var v = el("res-verdict");
    v.className = "note";
    if (worst) {
      v.className = "note " + (worst.gap >= 20 ? "bad" : "warn");
      v.innerHTML = "<b>" + worst.label + " 저항이 " + fmt(worst.gap, 0) + "%p 부족합니다.</b> " +
        "이 구간(페널티 −" + r.penalty + "%)에서 75%를 맞추려면 원시 " + fmt(r[worst.key].needRaw, 0) + "%가 필요합니다. " +
        "부적·장신구를 교체하거나 해당 원소 저항을 우선해서 챙기세요.";
    } else {
      v.className = "note good";
      v.innerHTML = "<b>원소 3종 모두 상한 도달.</b> 필요 원시 저항은 각각 " + fmt(r.fire.needRaw, 0) + "%이며, " +
        "카오스 저항은 페널티가 없어 " + fmt(r.chaos.effective, 0) + "%로 계산됩니다. 맵 진입 전 카오스 40% 전후를 참고하세요.";
    }

    /* 상세 표 */
    var rows = [
      ["화염", r.fire, true],
      ["냉기", r.cold, true],
      ["번개", r.lightning, true],
      ["카오스", r.chaos, false]
    ];
    var detail = '<div class="table-wrap"><table class="tbl"><thead><tr>' +
      '<th style="cursor:default">원소</th><th style="cursor:default">원시</th><th style="cursor:default">페널티</th>' +
      '<th style="cursor:default">유효</th><th style="cursor:default">필요 원시</th></tr></thead><tbody>';
    rows.forEach(function (row) {
      var o = row[1];
      detail += "<tr><td>" + row[0] + '</td><td class="num">' + fmt(o.raw + Number(opts.charmRes || 0), 0) + "%</td>" +
        '<td class="num">' + (row[2] ? "−" + r.penalty : "0") + "%</td>" +
        '<td class="num" style="font-weight:800;color:' + (o.gapTo75 > 0 ? (row[2] ? "var(--red)" : "var(--muted)") : "var(--green)") + '">' + fmt(o.effective, 0) + "%</td>" +
        '<td class="num">' + fmt(o.needRaw, 0) + "%</td></tr>";
    });
    detail += "</tbody></table></div>";
    el("res-detail").innerHTML = detail;
  }

  ["res-act", "res-fire", "res-cold", "res-lightning", "res-chaos", "res-max", "res-charm"].forEach(function (id) {
    var node = el(id);
    node.addEventListener("input", computeRes);
    node.addEventListener("change", computeRes);
  });

  /* 초기 렌더 */
  renderSide("a");
  renderSide("b");
  computeRes();
})();
