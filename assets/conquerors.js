/* =============================================================
   conquerors.html — 세력 · 병력 · 편성 · 성채 · 사령관 계산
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

  var ROLE = { melee: "근접", ranged: "원거리", beast: "야수", support: "지원" };

  var state = {
    faction: D.FACTIONS[0].id,
    role: "all",
    sortKey: "eff",
    sortDir: -1,
    squad: [], /* [{id, qty}] */
    picked: {}  /* 건물 선택: "bIdx-lvIdx": true */
  };

  /* ---------------- 고용 비용 해석 ---------------- */
  function hireInfo(u) {
    if (u.gold !== null && u.gold !== undefined) {
      return { gold: u.gold, text: fmt(u.gold) + " G", tag: u.training ? "훈련" : "" };
    }
    if (u.jade) {
      return { gold: null, text: u.jade + " 비취", tag: "훈련", jade: true };
    }
    if (u.atlas) {
      return { gold: u.atlas, text: fmt(u.atlas) + " G", tag: "Atlas" };
    }
    return { gold: null, text: "—", tag: "" };
  }

  function effOf(u) {
    var h = hireInfo(u);
    if (!h.gold) return null;
    return (u.power / h.gold) * 100;
  }

  /* =============================================================
     세력 카드
     ============================================================= */
  function renderFactions() {
    var box = el("faction-cards");
    var html = "";
    D.FACTIONS.forEach(function (f) {
      var active = f.id === state.faction;
      html += '<button type="button" class="card tool-card" data-faction="' + f.id + '" ' +
        'style="text-align:left;cursor:pointer;font:inherit;color:inherit;width:100%;' +
        (active ? "border-color:var(--gold);box-shadow:0 0 0 1px rgba(201,164,76,.5)" : "") + '">' +
        '<span class="flex-between" style="display:flex;width:100%"><span class="tool-icon" aria-hidden="true">' +
        (f.id === "karui" ? "🏝" : f.id === "ezomyte" ? "🏰" : "🏜") + "</span>" +
        (active ? '<span class="badge badge-ok">선택됨</span>' : '<span class="badge badge-muted">' + esc(f.en) + "</span>") +
        "</span>" +
        '<span style="display:block;font-size:1.12rem;font-weight:800;margin:.2rem 0 .1rem">' + esc(f.name) +
        ' <span class="tiny dim">' + esc(f.en) + "</span></span>" +
        '<span class="tiny dim" style="display:block">' + esc(f.fort) + " · " + esc(f.fortEn) + "</span>" +
        '<span class="tiny" style="display:block;margin:.5rem 0 0;color:var(--muted)">' + esc(f.theme) + "</span>" +
        '<span class="tiny" style="display:block;margin:.5rem 0 0;color:var(--muted)"><b class="gold">주요 병력</b> ' + esc(f.troops) + "</span>" +
        "</button>";
    });
    box.innerHTML = html;
    var btns = box.querySelectorAll("[data-faction]");
    for (var i = 0; i < btns.length; i++) {
      btns[i].addEventListener("click", function () {
        var id = this.getAttribute("data-faction");
        if (id === state.faction) return;
        state.faction = id;
        state.squad = [];
        renderFactions();
        renderUnits();
        renderSquadSelect();
        renderSquad();
        renderBuildings();
      });
    }
  }

  /* =============================================================
     병력 표
     ============================================================= */
  function factionUnits() {
    var out = [];
    D.UNITS.forEach(function (u, idx) {
      if (u.f === state.faction || u.f === "none") out.push({ u: u, idx: idx, factionless: u.f === "none" });
    });
    return out;
  }

  function renderUnits() {
    var rows = [];
    D.UNITS.forEach(function (u, idx) { rows.push({ u: u, idx: idx }); });
    rows = rows.filter(function (r) {
      var inFaction = r.u.f === state.faction || r.u.f === "none";
      if (!inFaction) return false;
      if (state.role !== "all" && r.u.role !== state.role) return false;
      return true;
    });

    var key = state.sortKey;
    rows.sort(function (a, b) {
      var va, vb;
      if (key === "ko") { va = a.u.ko; vb = b.u.ko; return state.sortDir * va.localeCompare(vb, "ko"); }
      if (key === "role") { va = ROLE[a.u.role] || ""; vb = ROLE[b.u.role] || ""; return state.sortDir * va.localeCompare(vb, "ko"); }
      if (key === "hire") { va = hireInfo(a.u).gold; vb = hireInfo(b.u).gold; }
      else if (key === "eff") { va = effOf(a.u); vb = effOf(b.u); }
      else { va = a.u[key]; vb = b.u[key]; }
      if (va === null || va === undefined) return 1;
      if (vb === null || vb === undefined) return -1;
      return state.sortDir * (va - vb);
    });

    var html = "";
    rows.forEach(function (r) {
      var u = r.u;
      var h = hireInfo(u);
      var eff = effOf(u);
      html += "<tr>" +
        '<td class="name">' + esc(u.ko) +
          '<span class="sub">' + esc(u.en) + (r.u.f === "none" ? " · 무소속" : "") + "</span></td>" +
        "<td>" + (ROLE[u.role] || u.role) + "</td>" +
        '<td class="num">' + u.power + "</td>" +
        '<td class="num">' + fmt(u.life) + "</td>" +
        '<td class="num">' + u.dmg + "</td>" +
        '<td class="num">' + h.text + (h.tag ? ' <span class="tiny dim">' + h.tag + "</span>" : "") + "</td>" +
        '<td class="num">' + (eff === null ? '<span class="dim">—</span>' : fmt(eff, 2)) + "</td>" +
        '<td class="num">' + (u.atlas ? fmt(u.atlas) + " G" : '<span class="dim">—</span>') + "</td>" +
        "</tr>";
    });
    el("unit-body").innerHTML = html || '<tr><td colspan="8" class="dim">조건에 맞는 병력이 없습니다.</td></tr>';

    /* 정렬 표시 */
    var ths = document.querySelectorAll("#unit-table th[data-sort]");
    for (var i = 0; i < ths.length; i++) {
      var t = ths[i];
      var base = t.getAttribute("data-label") || t.textContent.replace(/[ ▲▼]+$/, "");
      t.setAttribute("data-label", base);
      t.textContent = base + (t.getAttribute("data-sort") === state.sortKey ? (state.sortDir === -1 ? " ▼" : " ▲") : "");
    }
  }

  /* 정렬 클릭 */
  (function bindSort() {
    var ths = document.querySelectorAll("#unit-table th[data-sort]");
    for (var i = 0; i < ths.length; i++) {
      ths[i].addEventListener("click", function () {
        var k = this.getAttribute("data-sort");
        if (state.sortKey === k) state.sortDir = -state.sortDir;
        else { state.sortKey = k; state.sortDir = k === "ko" || k === "role" ? 1 : -1; }
        renderUnits();
      });
    }
  })();

  /* 역할 필터 */
  (function bindRole() {
    var btns = document.querySelectorAll("#role-filter button");
    for (var i = 0; i < btns.length; i++) {
      btns[i].addEventListener("click", function () {
        for (var j = 0; j < btns.length; j++) btns[j].classList.remove("is-active");
        this.classList.add("is-active");
        state.role = this.getAttribute("data-role");
        renderUnits();
      });
    }
  })();

  /* =============================================================
     편성 계산기
     ============================================================= */
  function renderSquadSelect() {
    var sel = el("squad-unit");
    var html = "";
    factionUnits().forEach(function (r) {
      var h = hireInfo(r.u);
      html += '<option value="' + r.idx + '">' + esc(r.u.ko) + " · Power " + r.u.power +
        " · " + esc(h.text) + (h.tag ? " (" + h.tag + ")" : "") + "</option>";
    });
    sel.innerHTML = html || '<option value="">고용 가능한 병력이 없습니다</option>';
  }

  function addSquad() {
    var sel = el("squad-unit");
    var qty = Math.max(1, parseInt(el("squad-qty").value, 10) || 1);
    if (sel.value === "") return;
    var idx = parseInt(sel.value, 10);
    var found = null;
    for (var i = 0; i < state.squad.length; i++) if (state.squad[i].id === idx) found = state.squad[i];
    if (found) found.qty += qty;
    else state.squad.push({ id: idx, qty: qty });
    renderSquad();
  }

  function renderSquad() {
    var body = el("squad-body");
    if (!state.squad.length) {
      body.innerHTML = '<tr><td colspan="4" class="dim">아직 편성한 병력이 없습니다.</td></tr>';
    } else {
      var html = "";
      state.squad.forEach(function (row, i) {
        var u = D.UNITS[row.id];
        var h = hireInfo(u);
        var gold = h.gold === null ? null : h.gold * row.qty;
        html += "<tr>" +
          '<td class="name">' + esc(u.ko) + '<span class="sub">' + esc(h.text) + (h.tag ? " · " + h.tag : "") + "</span></td>" +
          '<td class="num"><button class="btn btn-icon" type="button" data-dec="' + i + '" aria-label="수량 줄이기">−</button> ' +
          row.qty + ' <button class="btn btn-icon" type="button" data-inc="' + i + '" aria-label="수량 늘리기">+</button></td>' +
          '<td class="num">' + (gold === null ? '<span class="dim">비취</span>' : fmt(gold) + " G") + "</td>" +
          '<td><button class="btn btn-sm" type="button" data-del="' + i + '" aria-label="삭제">×</button></td>' +
          "</tr>";
      });
      body.innerHTML = html;

      var incs = body.querySelectorAll("[data-inc]"), decs = body.querySelectorAll("[data-dec]"), dels = body.querySelectorAll("[data-del]");
      for (var a = 0; a < incs.length; a++) {
        incs[a].addEventListener("click", function () {
          state.squad[parseInt(this.getAttribute("data-inc"), 10)].qty += 1;
          renderSquad();
        });
      }
      for (var b = 0; b < decs.length; b++) {
        decs[b].addEventListener("click", function () {
          var i = parseInt(this.getAttribute("data-dec"), 10);
          state.squad[i].qty -= 1;
          if (state.squad[i].qty <= 0) state.squad.splice(i, 1);
          renderSquad();
        });
      }
      for (var c = 0; c < dels.length; c++) {
        dels[c].addEventListener("click", function () {
          state.squad.splice(parseInt(this.getAttribute("data-del"), 10), 1);
          renderSquad();
        });
      }
    }

    /* 합계 */
    var gold = 0, power = 0, life = 0, dmg = 0, jadeQty = 0, atlasQty = 0;
    state.squad.forEach(function (row) {
      var u = D.UNITS[row.id];
      var h = hireInfo(u);
      if (h.gold !== null) gold += h.gold * row.qty;
      if (h.jade) jadeQty += row.qty;
      if (h.tag === "Atlas") atlasQty += row.qty;
      power += u.power * row.qty;
      life += u.life * row.qty;
      dmg += u.dmg * row.qty;
    });

    var budget = Number(el("budget").value) || 0;
    var remain = budget - gold;

    var stats = [
      { k: "총 골드", v: fmt(gold), cls: "gold" },
      { k: "남은 골드", v: fmt(remain), cls: remain < 0 ? "bad" : remain === 0 ? "" : "good" },
      { k: "총 Power", v: fmt(power), cls: "" },
      { k: "총 생명력", v: fmt(life), cls: "" },
      { k: "총 공격력", v: fmt(dmg), cls: "" },
      { k: "골드 100당 Power", v: gold > 0 ? fmt((power / gold) * 100, 2) : "—", cls: "" }
    ];
    var sh = "";
    stats.forEach(function (s) {
      sh += '<div class="stat ' + s.cls + '"><div class="k">' + s.k + '</div><div class="v">' + s.v + "</div></div>";
    });
    el("squad-stats").innerHTML = sh;

    /* 유지비(추정) — 미공개 수치이므로 입력값이 있을 때만 계산 */
    var totalUnits = 0;
    state.squad.forEach(function (row) { totalUnits += row.qty; });
    var rate = Math.max(0, Number(el("upkeep").value) || 0);
    el("upkeep-hour").textContent = rate > 0 ? fmt(totalUnits * rate) + " G" : "—";
    el("upkeep-day").textContent = rate > 0 ? fmt(totalUnits * rate * 24) + " G" : "—";

    /* 경고/판정 */
    var warn = el("squad-warn");
    var msgs = [];
    if (jadeQty) msgs.push("비취 훈련 병력 " + jadeQty + "기는 골드 합계에 포함되지 않습니다(비취 소모).");
    if (atlasQty) msgs.push("Atlas 고용 병력 " + atlasQty + "기는 Atlas 모집소에서 고용하는 병력입니다.");
    warn.innerHTML = msgs.map(function (m) { return "· " + esc(m); }).join("<br>");

    var v = el("squad-verdict");
    v.className = "note";    if (!state.squad.length) {
      v.innerHTML = "병력을 추가하면 예산 대비 평가가 표시됩니다.";
    } else if (remain < 0) {
      v.className = "note bad";
      v.innerHTML = "<b>예산 초과 " + fmt(-remain) + " G.</b> 수량을 줄이거나 저렴한 병력으로 바꾸세요. 전투에서 병력을 잃으면 다시 골드를 써야 하므로 예비비를 남기는 편이 좋습니다.";
    } else if (gold > 0 && remain < budget * 0.15) {
      v.className = "note warn";
      v.innerHTML = "<b>예산의 " + fmt(((gold / budget) * 100), 0) + "%를 사용했습니다.</b> 남은 " + fmt(remain) + " G는 다음 전투 보충용으로 남겨 두세요.";
    } else {
      v.className = "note good";
      v.innerHTML = "<b>예산 안에서 편성됐습니다.</b> 남은 " + fmt(remain) + " G · 총 Power " + fmt(power) + " · 골드 100당 Power " + (gold > 0 ? fmt((power / gold) * 100, 2) : "—") + ".";
    }
  }

  el("btn-add").addEventListener("click", addSquad);
  el("squad-qty").addEventListener("keydown", function (e) { if (e.key === "Enter") addSquad(); });
  el("budget").addEventListener("input", renderSquad);
  el("upkeep").addEventListener("input", renderSquad);

  /* =============================================================
     성채 건물
     ============================================================= */
  function factionBuildings() {
    var out = [];
    D.BUILDINGS.forEach(function (b, idx) { if (b.f === state.faction) out.push({ b: b, idx: idx }); });
    return out;
  }

  function renderBuildings() {
    var list = factionBuildings();
    var html = "";
    list.forEach(function (item) {
      var b = item.b;
      var body = "";
      b.levels.forEach(function (lv, li) {
        var key = item.idx + "-" + li;
        body += '<label class="chk" for="b-' + key + '">' +
          '<input type="checkbox" id="b-' + key + '" data-key="' + key + '"' + (state.picked[key] ? " checked" : "") + ">" +
          '<span class="txt"><span class="reward">' + esc(lv.lv) + "</span> · " +
          (lv.cost === null ? '<span class="dim">비용 미공개</span>' : fmt(lv.cost) + " 공급품") +
          '<span class="meta">' + esc(lv.effect) + "</span></span></label>";
      });
      var total = 0, unknown = false;
      b.levels.forEach(function (lv) { if (lv.cost === null) unknown = true; else total += lv.cost; });
      html += '<div class="card tight">' +
        '<div class="flex-between"><h3 style="font-size:.98rem;margin:0">' + esc(b.name) + "</h3>" +
        '<span class="tiny dim nowrap">' + (unknown ? "일부 미공개" : "총 " + fmt(total)) + "</span></div>" +
        '<div class="mt1">' + body + "</div></div>";
    });
    el("building-list").innerHTML = html || '<p class="dim">등록된 건물이 없습니다.</p>';
    el("building-count").textContent = "건물 " + list.length + "종";

    var boxes = el("building-list").querySelectorAll("input[data-key]");
    for (var i = 0; i < boxes.length; i++) {
      boxes[i].addEventListener("change", function () {
        var k = this.getAttribute("data-key");
        if (this.checked) state.picked[k] = true; else delete state.picked[k];
        renderBuildingTotals();
      });
    }
    renderBuildingTotals();
  }

  function renderBuildingTotals() {
    var list = factionBuildings();
    var total = 0, count = 0, unknown = 0;
    var detail = [];

    list.forEach(function (item) {
      var b = item.b;
      var bTotal = 0, bCount = 0, bUnknown = false;
      b.levels.forEach(function (lv, li) {
        if (!state.picked[item.idx + "-" + li]) return;
        bCount++;
        if (lv.cost === null) bUnknown = true; else bTotal += lv.cost;
      });
      if (bCount) {
        count += bCount;
        total += bTotal;
        if (bUnknown) unknown++;
        detail.push({ name: b.name, count: bCount, total: bTotal, unknown: bUnknown });
      }
    });

    el("b-count").textContent = fmt(count);
    el("b-total").textContent = fmt(total);

    var have = Number(el("supplies").value) || 0;
    var gap = total - have;
    var v = el("b-verdict");
    v.className = "note";

    if (!count) {
      v.innerHTML = "건물 레벨을 체크하면 부족분이 표시됩니다.";
    } else if (gap > 0) {
      v.className = "note warn";
      v.innerHTML = "<b>" + fmt(gap) + " 공급품이 부족합니다.</b> 보유 " + fmt(have) + " / 필요 " + fmt(total) + ". " +
        "부족분을 채우려면 공급품 상자를 꾸준히 챙기세요.";
    } else {
      v.className = "note good";
      v.innerHTML = "<b>보유 공급품으로 충분합니다.</b> 남는 공급품 " + fmt(-gap) + ". 다음 건물 업그레이드에 쓰거나 병력 고용에 배분하세요.";
    }

    /* 맵당 획득량 기반 예상 */
    var perMap = Number(el("supply-per-map").value) || 0;
    var est = "";
    if (perMap > 0 && total > 0) {
      var runs = Math.ceil(total / perMap);
      est = '<div class="kv"><span>필요 지역/맵 횟수(추정)</span><span>약 ' + fmt(runs) + '회</span></div>';
    }

    var dh = "";
    if (detail.length) {
      detail.forEach(function (d) {
        dh += '<div class="kv"><span>' + esc(d.name) + " (" + d.count + "단계)</span><span>" +
          (d.unknown ? (d.total ? fmt(d.total) + " + 미공개" : "비용 미공개") : fmt(d.total)) + "</span></div>";
      });
    }
    el("b-detail").innerHTML = est + dh;
  }

  el("supplies").addEventListener("input", renderBuildingTotals);
  el("supply-per-map").addEventListener("input", renderBuildingTotals);

  /* =============================================================
     사령관 시뮬레이터
     ============================================================= */
  function renderCommander() {
    var n = Number(el("cmd-count").value) || 1;
    var minutes = Math.max(1, Number(el("cmd-minutes").value) || 1);
    var hours = Math.min(24, Math.max(1, Number(el("cmd-hours").value) || 1));
    var value = Math.max(0, Number(el("cmd-value").value) || 0);
    var gold = Math.max(0, Number(el("cmd-gold").value) || 0);

    var perHourPer = 60 / minutes;
    var totalPerHour = perHourPer * n;
    var perDay = totalPerHour * hours;
    var valueHour = totalPerHour * value;
    var valueDay = perDay * value;
    var goldDay = perDay * gold;
    var goldHour = totalPerHour * gold;

    var stats =
      stat("시간당 맵", fmt(totalPerHour, 1) + "개") +
      stat("하루 맵", fmt(perDay, 0) + "개") +
      stat("시간당 아이템", fmt(valueHour, 1) + " ex") +
      stat("하루 아이템", fmt(valueDay, 0) + " ex", "gold") +
      stat("하루 골드 소모", fmt(goldDay, 0) + " G") +
      stat("사령관 1명당/일", fmt(perDay / n, 0) + "맵");
    el("cmd-stats").innerHTML = stats;

    el("cmd-waystones").textContent = fmt(perDay, 0) + "개";
    el("cmd-hour-value").textContent = fmt(valueHour, 1) + " ex";
    el("cmd-day-gold").textContent = fmt(goldDay, 0) + " G";

    var v = el("cmd-verdict");
    v.className = "note";
    if (minutes < 3) {
      v.className = "note warn";
      v.innerHTML = "<b>맵 1개에 " + minutes + "분은 비현실적입니다.</b> 사령관은 지역 사이를 이동하며, 더 어렵고 먼 맵은 더 오래 걸립니다. 실제 관측값으로 조정하세요.";
    } else if (value <= 0) {
      v.className = "note warn";
      v.innerHTML = "맵당 기대 수익이 0으로 설정되어 있습니다. 아이템 가치를 넣으면 하루 수익이 계산됩니다.";
    } else {
      v.innerHTML = "<b>하루 " + fmt(perDay, 0) + "맵 · 아이템 " + fmt(valueDay, 0) + " ex.</b> " +
        "같은 시간에 성채 병력 골드 " + fmt(goldDay, 0) + " G가 나갑니다. 아이템은 회수되지만 사령관이 찾은 골드는 사령관 몫이라는 점을 기억하세요.";
    }
    if (goldHour > 0) {
      v.innerHTML += ' <span class="tiny dim">(시간당 ' + fmt(goldHour, 0) + " G)</span>";
    }
  }

  function stat(k, v, cls) {
    return '<div class="stat ' + (cls || "") + '"><div class="k">' + k + '</div><div class="v">' + v + "</div></div>";
  }

  ["cmd-count", "cmd-minutes", "cmd-hours", "cmd-value", "cmd-gold"].forEach(function (id) {
    var node = el(id);
    node.addEventListener("input", renderCommander);
    node.addEventListener("change", renderCommander);
  });

  /* ---------------- 초기화 ---------------- */
  renderFactions();
  renderUnits();
  renderSquadSelect();
  renderSquad();
  renderBuildings();
  renderCommander();
})();
