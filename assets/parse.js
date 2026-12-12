/* =============================================================
   PoE2 유틸리티 허브 — 계산 엔진 (DOM 비의존 순수 함수)
   · 아이템 Ctrl+C 텍스트 파서 (영문/한글 클라이언트)
   · 무기 DPS · 치명타 기대 DPS 계산
   · 액트별 저항 페널티 계산
   브라우저와 테스트 스크립트에서 함께 사용합니다.
   ============================================================= */

var PoE = (function () {
  "use strict";

  var DASH = "(?:-|\\u2013|\\u2014|~)";
  var NUM = "([0-9]+(?:\\.[0-9]+)?)";

  function toNum(v) {
    var n = parseFloat(v);
    return isNaN(n) ? null : n;
  }

  /* ---------- 한 줄에서 "A-B" 피해 범위 추출 ---------- */
  function rangesIn(text) {
    var out = [];
    var re = new RegExp(NUM + "\\s*" + DASH + "\\s*" + NUM, "g");
    var m;
    while ((m = re.exec(text)) !== null) {
      out.push({ min: parseFloat(m[1]), max: parseFloat(m[2]) });
    }
    return out;
  }

  /* ---------- 원소 타입 판별 ---------- */
  function eleTypeOf(token) {
    var t = (token || "").toLowerCase();
    if (/fire|화염/.test(t)) return "fire";
    if (/cold|냉기/.test(t)) return "cold";
    if (/lightning|번개/.test(t)) return "lightning";
    if (/chaos|카오스/.test(t)) return "chaos";
    return "other";
  }

  /* =============================================================
     아이템 텍스트 파서
     ============================================================= */
  function parseItemText(raw) {
    var res = {
      ok: false,
      warnings: [],
      itemClass: "",
      rarity: "",
      name: "",
      base: "",
      quality: null,
      itemLevel: null,
      phys: null,
      fire: null,
      cold: null,
      lightning: null,
      chaos: null,
      otherEle: null,
      crit: null,
      aps: null,
      reload: null,
      cdbFlat: 0,
      cdbInc: 0,
      raw: raw || ""
    };

    if (typeof raw !== "string" || raw.trim() === "") {
      res.warnings.push("아이템 텍스트가 비어 있습니다. 인게임에서 아이템에 마우스를 올리고 Ctrl+C로 복사한 뒤 붙여넣어 주세요.");
      return res;
    }

    var lines = raw.replace(/\r/g, "").split("\n");
    var cleaned = [];
    for (var i = 0; i < lines.length; i++) cleaned.push(lines[i].trim());

    var headerSeen = 0;
    var nameLines = [];

    for (var j = 0; j < cleaned.length; j++) {
      var line = cleaned[j];
      if (line === "") continue;

      /* 아이템 종류 */
      var mClass = line.match(/^(?:Item Class|아이템 종류)\s*:\s*(.+)$/i);
      if (mClass) { res.itemClass = mClass[1].trim(); headerSeen++; continue; }

      /* 희귀도 */
      var mRarity = line.match(/^(?:Rarity|아이템 희귀도|희귀도)\s*:\s*(.+)$/i);
      if (mRarity) { res.rarity = mRarity[1].trim(); headerSeen++; continue; }

      /* 품질 */
      var mQuality = line.match(/^(?:Quality|퀄리티)[^:]*:\s*\+?([0-9.]+)\s*%/i);
      if (mQuality) { res.quality = parseFloat(mQuality[1]); continue; }

      /* 아이템 레벨 */
      var mIlvl = line.match(/^(?:Item Level|아이템 레벨)\s*:\s*([0-9]+)/i);
      if (mIlvl) { res.itemLevel = parseInt(mIlvl[1], 10); continue; }

      /* 치명타 확률 */
      var mCrit = line.match(/^(?:Critical Hit Chance|Critical Strike Chance|치명타 명중 확률|치명타 확률)\s*:\s*([0-9.]+)\s*%/i);
      if (mCrit) { res.crit = parseFloat(mCrit[1]); continue; }

      /* 초당 공격 횟수 */
      var mAps = line.match(/^(?:Attacks per Second|초당 공격 횟수)\s*:\s*([0-9.]+)/i);
      if (mAps) { res.aps = parseFloat(mAps[1]); continue; }

      /* 재장전 시간 (석궁) */
      var mReload = line.match(/^(?:Reload Time|재장전 시간)\s*:\s*([0-9.]+)/i);
      if (mReload) { res.reload = parseFloat(mReload[1]); continue; }

      /* 물리 피해 */
      var mPhys = line.match(/^(?:Physical Damage|물리 피해)\s*:\s*(.+)$/i);
      if (mPhys && !res.phys) {
        var pr = rangesIn(mPhys[1]);
        if (pr.length) res.phys = pr[0];
        continue;
      }

      /* 원소 피해 (복수 타입) */
      var mEle = line.match(/^(?:Elemental Damage|원소 피해)\s*:\s*(.+)$/i);
      if (mEle) {
        var parts = mEle[1].split(",");
        for (var p = 0; p < parts.length; p++) {
          var rr = rangesIn(parts[p]);
          if (!rr.length) continue;
          var paren = parts[p].match(/\(([^)]+)\)/);
          var type = eleTypeOf(paren ? paren[1] : "");
          if (type === "other") {
            if (!res.otherEle) res.otherEle = { min: 0, max: 0 };
            res.otherEle.min += rr[0].min;
            res.otherEle.max += rr[0].max;
          } else if (!res[type]) {
            res[type] = { min: rr[0].min, max: rr[0].max };
          }
        }
        continue;
      }

      /* 화염/냉기/번개/카오스 피해 */
      var mOne = line.match(/^(?:Fire Damage|Cold Damage|Lightning Damage|Chaos Damage|화염 피해|냉기 피해|번개 피해|카오스 피해)\s*:\s*(.+)$/i);
      if (mOne) {
        var key = /^(?:Fire|화염)/i.test(line) ? "fire"
          : /^(?:Cold|냉기)/i.test(line) ? "cold"
          : /^(?:Lightning|번개)/i.test(line) ? "lightning" : "chaos";
        var oneR = rangesIn(mOne[1]);
        if (oneR.length && !res[key]) res[key] = oneR[0];
        continue;
      }

      /* 이름 줄 (종류/희귀도 다음, 첫 구분선 이전) */
      if (headerSeen === 2 && nameLines.length < 3 && !/^-{3,}$/.test(line)) {
        nameLines.push(line);
      }

      /* 치명타 피해 보너스 (플랫) */
      var mCdbFlatEn = line.match(/([+-][0-9.]+)\s*%\s*(?:to\s+)?Critical Damage Bonus/i);
      if (mCdbFlatEn) res.cdbFlat += parseFloat(mCdbFlatEn[1]);
      var mCdbFlatKo = line.match(/치명타 피해 보너스\s*\+?\s*([0-9.]+)\s*%/) || line.match(/([+-][0-9.]+)\s*%\s*치명타 피해 보너스/);
      if (mCdbFlatKo) res.cdbFlat += parseFloat(mCdbFlatKo[1]);

      /* 치명타 피해 보너스 (증가) */
      var mCdbIncEn = line.match(/([0-9.]+)\s*%\s*increased\s+Critical Damage Bonus/i);
      if (mCdbIncEn) res.cdbInc += parseFloat(mCdbIncEn[1]);
      var mCdbIncKo = line.match(/치명타 피해 보너스\s*([0-9.]+)\s*%\s*증가/);
      if (mCdbIncKo) res.cdbInc += parseFloat(mCdbIncKo[1]);
    }

    if (nameLines.length) {
      res.name = nameLines[0];
      res.base = nameLines.length > 1 ? nameLines[1] : "";
    }

    /* ---- 결과 판정 ---- */
    var hasDamage = !!(res.phys || res.fire || res.cold || res.lightning || res.chaos || res.otherEle);
    res.ok = hasDamage;

    if (!res.itemClass && hasDamage) res.warnings.push("아이템 종류 줄을 찾지 못했습니다. 무기 정보는 계산에 사용되지 않으므로 무해합니다.");
    if (!hasDamage) res.warnings.push("무기 피해 줄(예: 'Physical Damage: 25-65')을 찾지 못했습니다. 무기 아이템 텍스트인지 확인해 주세요.");
    if (hasDamage && res.aps === null) res.warnings.push("'Attacks per Second'(초당 공격 횟수) 줄을 찾지 못했습니다. DPS를 계산할 수 없습니다.");
    if (res.crit === null) res.warnings.push("치명타 확률 줄을 찾지 못했습니다. 치명타 기대값은 0%로 계산됩니다.");
    if (res.reload !== null) res.warnings.push("재장전 시간이 있는 무기(석궁)입니다. 표시된 DPS는 재장전 시간을 반영하지 않으므로 실제 지속 DPS는 더 낮습니다.");

    return res;
  }

  /* =============================================================
     DPS 계산
     ============================================================= */
  function avgOf(range) {
    if (!range) return 0;
    return (range.min + range.max) / 2;
  }

  function calcDps(parsed) {
    var out = {
      physDps: null,
      eleDps: null,
      chaosDps: null,
      totalDps: null,
      avgHit: null,
      critChance: 0,
      critMulti: 2,
      critDps: null,
      dpsGainFromCrit: null,
      perType: {},
      ok: false
    };
    if (!parsed || !parsed.ok) return out;

    var aps = parsed.aps;
    if (!aps) return out;

    var types = ["phys", "fire", "cold", "lightning", "otherEle", "chaos"];
    var labels = { phys: "물리", fire: "화염", cold: "냉기", lightning: "번개", otherEle: "원소(미분류)", chaos: "카오스" };
    var phys = 0, ele = 0, chaos = 0, hit = 0;

    for (var i = 0; i < types.length; i++) {
      var t = types[i];
      var r = parsed[t];
      if (!r) continue;
      var a = avgOf(r);
      hit += a;
      out.perType[labels[t]] = { min: r.min, max: r.max, avg: a, dps: a * aps };
      if (t === "phys") phys += a * aps;
      else if (t === "chaos") chaos += a * aps;
      else ele += a * aps;
    }

    out.physDps = phys;
    out.eleDps = ele;
    out.chaosDps = chaos;
    out.totalDps = phys + ele + chaos;
    out.avgHit = hit;
    out.critChance = parsed.crit === null ? 0 : parsed.crit / 100;
    out.critMulti = 1 + (100 + parsed.cdbFlat) * (1 + parsed.cdbInc / 100) / 100;
    out.critDps = out.totalDps * (1 + out.critChance * (out.critMulti - 1));
    out.dpsGainFromCrit = out.critDps - out.totalDps;
    out.ok = true;
    return out;
  }

  /* 두 무기 비교 */
  function compareDps(a, b) {
    function pct(base, next) {
      if (base === null || base === undefined || base === 0) return null;
      return ((next - base) / base) * 100;
    }
    return {
      total: pct(a && a.totalDps, b && b.totalDps),
      phys: pct(a && a.physDps, b && b.physDps),
      ele: pct(a && a.eleDps, b && b.eleDps),
      chaos: pct(a && a.chaosDps, b && b.chaosDps),
      crit: pct(a && a.critDps, b && b.critDps)
    };
  }

  /* =============================================================
     저항 계산
     ============================================================= */
  function resistanceResult(opts) {
    var o = opts || {};
    var penalty = Math.abs(Number(o.penalty) || 0);
    var maxBonus = Number(o.maxBonus) || 0;
    var charm = Number(o.charmRes) || 0;
    var cap = 75 + maxBonus;

    function one(raw, applyPenalty) {
      var r = Number(raw) || 0;
      var total = r + charm;
      var uncapped = applyPenalty ? total - penalty : total;
      var effective = Math.min(uncapped, cap);
      return {
        raw: r,
        total: total,
        uncapped: uncapped,
        effective: effective,
        gapTo75: Math.max(0, 75 - effective),
        gapToCap: Math.max(0, cap - effective),
        overCap: Math.max(0, uncapped - cap),
        needRaw: applyPenalty ? cap + penalty : cap,
        capped: effective >= cap - 0.001
      };
    }

    return {
      penalty: penalty,
      cap: cap,
      fire: one(o.fire, true),
      cold: one(o.cold, true),
      lightning: one(o.lightning, true),
      chaos: one(o.chaos, false)
    };
  }

  /* 액트 진행도로 저항 페널티 찾기 */
  function penaltyForStep(stepId) {
    var map = { act1: 0, act2: 10, act3: 20, act4: 30, act5: 40, act6: 50, maps: 60 };
    return map[stepId] === undefined ? 0 : map[stepId];
  }

  return {
    parseItemText: parseItemText,
    calcDps: calcDps,
    compareDps: compareDps,
    resistanceResult: resistanceResult,
    penaltyForStep: penaltyForStep,
    rangesIn: rangesIn
  };
})();

if (typeof window !== "undefined") {
  window.PoE = PoE;
}
