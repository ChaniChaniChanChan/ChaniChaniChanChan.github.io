/* =============================================================
   PoE2 유틸리티 허브 — 데이터 파일
   기준일: 2026-12-12 (PoE2 1.0.0 / Conquerors of Wraeclast 리그 개시)

   출처 표기 규칙
   - official : GGG 공식 패치노트·FAQ·보도자료
   - data     : 게임 파일 추출 데이터(커뮤니티 DB)
   - keynote  : ExileCon 2026 키노트에서 공개, 문서 미기재
   - estimate : 확인되지 않아 사용자가 직접 조정해야 하는 값
   ============================================================= */

window.POE_DATA = (function () {
  "use strict";

  var META = {
    version: "1.0.0",
    league: "레이클라스트의 정복자들 (Conquerors of Wraeclast)",
    // 1.0 런치: 2026-12-11 11:00 PST = 2026-12-12 04:00 KST
    launchKst: "2026-12-12 04:00",
    updated: "2026-12-12"
  };

  /* ---------- 저항 페널티 (지역 레벨 기준, 게임 파일) ---------- */
  var PENALTIES = [
    { id: "act1", label: "액트 1 (지역 레벨 1–15)", penalty: 0 },
    { id: "act2", label: "액트 2 (16–32)", penalty: 10 },
    { id: "act3", label: "액트 3 (33–44)", penalty: 20 },
    { id: "act4", label: "액트 4 (45–53)", penalty: 30 },
    { id: "act5", label: "액트 5 (54–59)", penalty: 40 },
    { id: "act6", label: "액트 6 (60–64)", penalty: 50 },
    { id: "maps", label: "엔드게임·맵 (65+)", penalty: 60 }
  ];

  /* ---------- 세력 ---------- */
  var FACTIONS = [
    {
      id: "karui",
      name: "카루이",
      en: "Karui",
      fort: "섬 요새",
      fortEn: "Island Stronghold",
      source: "keynote",
      theme: "비취(Jade)로 병력을 승급시키는 부족 연합. 조상 전사·전투야수·냉기 정령이 중심.",
      troops: "조상 전사 · 비취 전사 · 은가마후 전투야수 · 타살리오",
      perks: [
        "훈련 비용이 골드 대신 비취(Jade)인 병력이 다수",
        "Pā 성채·성곽, 해군 전초기지, 화산 계열 건물",
        "전투야수(Primal Spirit·Ngamahu) 계열로 전열 화력이 두터움"
      ]
    },
    {
      id: "ezomyte",
      name: "에조마이트",
      en: "Ezomyte",
      fort: "강변 요새",
      fortEn: "Riverkeep",
      source: "keynote",
      theme: "교회·기사단·용병이 섞인 인간 군대. 병종 선택 폭이 가장 넓고 지원 병력이 많음.",
      troops: "병사 · 기사 · 사제 · 컬티스트 · 스프리건",
      perks: [
        "병영·궁병훈련장·여관·마법아카데미 등 기본 건물 비용이 낮게 시작",
        "세라핌(Seraph) 등 최상위 병력 보유",
        "치유·부활·사기 지원 병력이 많아 장기전에 유리"
      ]
    },
    {
      id: "maraketh",
      name: "마라케스",
      en: "Maraketh",
      fort: "사막 성채",
      fortEn: "Desert Rampart",
      source: "keynote",
      theme: "파리둔 부족과 사막 야수. 속도·기동과 화력에 몰빵한 공격형 편성.",
      troops: "파리둔 검병·창병·임페일러 · 뱀 · 키메라",
      perks: [
        "교역소(Trading Post)로 병력 생산 속도를 크게 올릴 수 있음",
        "Faridun Butcher·Impaler 등 공격력 대비 비용이 좋은 병력",
        "사슬 키메라(Chained Chimera)라는 대형 유닛 보유"
      ]
    }
  ];

  /* ---------- 병력 ----------
     type: melee / ranged / beast / support / siege
     gold: 고용(훈련) 골드 / jade: 비취 훈련 비용 / atlas: Atlas 모집소 고용 골드
     training: true면 기존 병력에서 승급하는 훈련 비용
  ------------------------------------ */
  var UNITS = [
    /* 에조마이트 */
    { f: "ezomyte", en: "Ezomyte Soldier", ko: "에조마이트 병사", role: "melee", power: 4, life: 512, dmg: 26, gold: 75, atlas: 200, desc: "기본 전열 병사. 원거리 사격에 강함." },
    { f: "ezomyte", en: "Ezomyte Sharpshooter", ko: "에조마이트 명사수", role: "ranged", power: 4, life: 160, dmg: 10, gold: 82, atlas: 200, desc: "기본 궁수. 매우 먼 사거리에서 불화살을 쏨." },
    { f: "ezomyte", en: "Ezomyte Cleaver", ko: "에조마이트 도끼병", role: "melee", power: 6, life: 736, dmg: 52, gold: 113, atlas: 300, desc: "기본 근접 병사. 도끼로 근접전에 강함." },
    { f: "ezomyte", en: "Skeleton Spriggan", ko: "해골 스프리건", role: "ranged", power: 6, life: 240, dmg: 15, gold: 123, atlas: 300, desc: "기본 치유 시전자. 인접 아군을 치유하지만 화염에 취약." },
    { f: "ezomyte", en: "Cultist Witch", ko: "컬티스트 마녀", role: "ranged", power: 6, life: 80, dmg: 20, gold: 126, atlas: 300, desc: "카오스 시전자. 적 시체를 폭발시킴." },
    { f: "ezomyte", en: "Cultist Archer", ko: "컬티스트 궁수", role: "ranged", power: 7, life: 64, dmg: 19, gold: 133, atlas: 350, desc: "원거리 독술사. 야수(Beast) 상대에 강함." },
    { f: "ezomyte", en: "Ezomyte Champion", ko: "에조마이트 챔피언", role: "melee", power: 8, life: 1024, dmg: 52, gold: 88, training: true, atlas: null, desc: "잘 훈련된 전열병. 원거리 사격 처리에 매우 강함." },
    { f: "ezomyte", en: "Iron Thaumaturgist", ko: "강철 주술사", role: "ranged", power: 8, life: 176, dmg: 21, gold: 166, atlas: 400, desc: "기본 원거리 시전자. 화염 마법이 인간형에게 강함." },
    { f: "ezomyte", en: "Hedge Knight", ko: "떠돌이 기사", role: "melee", power: 8, life: 608, dmg: 54, gold: 155, atlas: 400, desc: "정예 병사. 언데드에게 특히 강함." },
    { f: "ezomyte", en: "Ezomyte Longbowman", ko: "에조마이트 장궁병", role: "ranged", power: 9, life: 144, dmg: 12, gold: 99, training: true, atlas: null, desc: "정예 궁수. 가장 멀리 있는 적에게 불화살을 보냄." },
    { f: "ezomyte", en: "Adventurer", ko: "모험가", role: "melee", power: 9, life: 1208, dmg: 56, gold: 67, training: true, atlas: null, desc: "노련한 모험가. 전장에서 아군 사기를 북돋움." },
    { f: "ezomyte", en: "Druidic Spriggan", ko: "드루이드 스프리건", role: "support", power: 9, life: 288, dmg: 23, gold: 57, training: true, atlas: null, desc: "치유 시전자. 드루이드가 있으면 강화됨." },
    { f: "ezomyte", en: "Cultist Soothsayer", ko: "컬티스트 예언자", role: "support", power: 10, life: 112, dmg: 28, gold: 126, training: true, atlas: null, desc: "카오스 지원 시전자. 시체 폭발·아군 강화." },
    { f: "ezomyte", en: "Royal Knight", ko: "왕실 기사", role: "melee", power: 12, life: 912, dmg: 73, gold: 90, training: true, atlas: null, desc: "정예 병사. 언데드에게 강하고 그 마법에 면역." },
    { f: "ezomyte", en: "Iron Pyromancer", ko: "강철 화염술사", role: "ranged", power: 13, life: 298, dmg: 33, gold: 91, training: true, atlas: null, desc: "강력한 원거리 화염 시전자. 화염 저항 보유." },
    { f: "ezomyte", en: "Seraph of Blind Devotion", ko: "맹목의 세라핌", role: "melee", power: 40, life: 7392, dmg: 144, gold: 777, atlas: 2000, desc: "에조마이트 교회의 자랑. 인접 아군이 되살아남." },

    /* 마라케스 */
    { f: "maraketh", en: "Faridun Spearwoman", ko: "파리둔 창병", role: "melee", power: 5, life: 464, dmg: 32, gold: 97, atlas: 250, desc: "경량 민첩 병사. 야수에게 강함." },
    { f: "maraketh", en: "Faridun Javelineer", ko: "파리둔 투창병", role: "melee", power: 5, life: 464, dmg: 24, gold: 107, atlas: 250, desc: "중거리 근접병. 무기를 제한된 거리까지 투척." },
    { f: "maraketh", en: "Faridun Swordsman", ko: "파리둔 검병", role: "melee", power: 6, life: 352, dmg: 32, gold: 122, atlas: 300, desc: "빠른 근접병. 연속 공격으로 압박." },
    { f: "maraketh", en: "Serpent Clan", ko: "뱀 부족", role: "beast", power: 6, life: 704, dmg: 28, gold: 114, atlas: 300, desc: "단단한 전열 야수. 적 근접 병력을 현혹(daze)시킴." },
    { f: "maraketh", en: "Faridun Heavy Infantry", ko: "파리둔 중보병", role: "melee", power: 7, life: 1163, dmg: 33, gold: 44, training: true, atlas: null, desc: "정예 전열병. 원거리 사격 처리에 매우 강함." },
    { f: "maraketh", en: "Faridun Tormentor", ko: "파리둔 고문관", role: "ranged", power: 7, life: 80, dmg: 10, gold: 139, atlas: 350, desc: "원거리 시전자. 적 원거리 병력을 현혹시킴." },
    { f: "maraketh", en: "Faridun Impaler", ko: "파리둔 꿰뚫는 자", role: "melee", power: 11, life: 752, dmg: 76, gold: 124, training: true, atlas: null, desc: "번개를 두른 병사. 근접전에 매우 강함." },
    { f: "maraketh", en: "Faridun Plaguebringer", ko: "파리둔 역병술사", role: "ranged", power: 11, life: 112, dmg: 14, gold: 71, training: true, atlas: null, desc: "장거리 시전자. 시체에서 메뚜기를 소환." },
    { f: "maraketh", en: "Bewitching Serpent", ko: "현혹의 뱀", role: "beast", power: 11, life: 1376, dmg: 82, gold: 106, training: true, atlas: null, desc: "단단한 전열 야수. 적 근접 병력을 현혹시킴." },
    { f: "maraketh", en: "Faridun Butcher", ko: "파리둔 도살자", role: "melee", power: 13, life: 400, dmg: 100, gold: 137, training: true, atlas: null, desc: "공격형 정예. 근접 화력이 높지만 오래 버티지 못함." },
    { f: "maraketh", en: "Faridun Corpse Strider", ko: "파리둔 시체 보행자", role: "melee", power: 21, life: 2448, dmg: 62, gold: 333, training: true, atlas: null, desc: "기괴한 언데드. 관통하는 번개 공격." },
    { f: "maraketh", en: "Chained Chimera", ko: "사슬 키메라", role: "beast", power: 31, life: 4912, dmg: 78, gold: 619, atlas: 1550, desc: "전장의 파괴자. 단단하고 근접에서 적을 찢어발김." },

    /* 카루이 */
    { f: "karui", en: "Karui Warrior", ko: "카루이 전사", role: "melee", power: 6, life: 1376, dmg: 32, gold: 120, atlas: 300, desc: "단단한 근접 전사." },
    { f: "karui", en: "Spearfisher", ko: "창잡이 어부", role: "melee", power: 7, life: 304, dmg: 26, gold: 142, atlas: 350, desc: "중거리 병사. 야수 사냥에 능숙." },
    { f: "karui", en: "Tasalio Trawler", ko: "타살리오 어부", role: "melee", power: 7, life: 592, dmg: 46, gold: 138, atlas: 350, desc: "카루이 근접 전사. 야수에게 강한 냉기 마법." },
    { f: "karui", en: "Ancestral Hornbearer", ko: "조상 뿔나팔수", role: "support", power: 7, life: 720, dmg: 40, gold: 144, atlas: 350, desc: "지원형 근접 전사. 아군 피해를 올려 줌." },
    { f: "karui", en: "Ancestral Channeler", ko: "조상 기원자", role: "ranged", power: 8, life: 224, dmg: 31, gold: 164, atlas: 400, desc: "정령 냉기 시전자. 물리 공격에 강하고 원소에 취약." },
    { f: "karui", en: "Ancestral Warrior", ko: "조상 전사", role: "melee", power: 9, life: 1760, dmg: 45, gold: 181, atlas: 450, desc: "방패를 부수는 전사. 적 진형을 무너뜨림." },
    { f: "karui", en: "Primal Spirit", ko: "태고의 정령", role: "beast", power: 10, life: 1560, dmg: 70, gold: 198, atlas: 500, desc: "불굴의 야수. 적의 현혹 능력을 무시." },
    { f: "karui", en: "Jade Warrior", ko: "비취 전사", role: "melee", power: 11, life: 1995, dmg: 44, jade: 25, training: true, atlas: null, desc: "단단한 조상 전사. 번개 저항 보유." },
    { f: "karui", en: "Honoured Warmaster", ko: "명예로운 전장군", role: "melee", power: 13, life: 1568, dmg: 89, jade: 30, training: true, atlas: null, desc: "비취 전사. 번개 저항 보유." },
    { f: "karui", en: "Ancestral Guide", ko: "조상 인도자", role: "support", power: 14, life: 480, dmg: 45, jade: 30, training: true, atlas: null, desc: "정령 냉기 시전자. 앞의 아군을 영계로 인도해 무형으로 만듦." },
    { f: "karui", en: "Jade Spearwoman", ko: "비취 창병", role: "melee", power: 15, life: 587, dmg: 80, jade: 40, training: true, atlas: null, desc: "공격적인 중거리 전사. 번개 저항 보유." },
    { f: "karui", en: "Ngamahu Ravager", ko: "은가마후 약탈자", role: "beast", power: 16, life: 1880, dmg: 90, jade: 30, training: true, atlas: null, desc: "화염 강타를 쓰는 전투야수. 현혹 면역." },
    { f: "karui", en: "Blackbark Demolisher", ko: "검은나무 파괴자", role: "melee", power: 16, life: 2928, dmg: 64, jade: 25, training: true, atlas: null, desc: "방패를 부수는 화염 전사." },
    { f: "karui", en: "Ngamahu Devastator", ko: "은가마후 파괴자", role: "beast", power: 26, life: 1936, dmg: 152, jade: 50, training: true, atlas: null, desc: "강력한 화염 강타. 현혹 면역." },

    /* 무소속 (Atlas 모집소) */
    { f: "none", en: "Azak Throatcutter", ko: "아자크 목베는 자", role: "melee", power: 3, life: 336, dmg: 27, gold: null, atlas: 150, desc: "기본 전사. 근접전에 유효." },
    { f: "none", en: "Feral Kin", ko: "야성의 친족", role: "melee", power: 2, life: 288, dmg: 8, gold: null, atlas: 100, desc: "작고 날랜 근접병. 공격 속도로 승부." },
    { f: "none", en: "Gemling Sniper", ko: "젬링 저격수", role: "ranged", power: 9, life: 144, dmg: 18, gold: null, atlas: 450, desc: "장거리 병사. 적 후열을 노림." },
    { f: "none", en: "Gargoyle Demon", ko: "가고일 악마", role: "melee", power: 8, life: 825, dmg: 42, gold: null, atlas: 400, desc: "물리 공격에 강하지만 원소에 약한 근접 몬스터." },
    { f: "none", en: "Gemling Shieldbearer", ko: "젬링 방패병", role: "melee", power: 11, life: 2038, dmg: 42, gold: null, atlas: 550, desc: "원거리 공격을 튕겨내는 방패병." },
    { f: "none", en: "Azak Mauler", ko: "아자크 강타자", role: "melee", power: 11, life: 1360, dmg: 95, gold: null, atlas: 550, desc: "거인 전사. 전열에 든든한 전력." },
    { f: "none", en: "Drudge Osseodon", ko: "역군 골격수", role: "beast", power: 12, life: 2368, dmg: 76, gold: null, atlas: 600, desc: "거대 야수. 단단하고 강함." },
    { f: "none", en: "Elephant Tortoise", ko: "코끼리 거북", role: "beast", power: 32, life: 3392, dmg: 120, gold: null, atlas: 1600, desc: "거대 생물. 쓰러뜨리기 어렵고 소형 적에게 강함." }
  ];

  /* ---------- 성채 건물 (공개된 비용만) ---------- */
  var BUILDINGS = [
    /* 에조마이트 */
    { f: "ezomyte", name: "병영 (Barracks)", levels: [{ lv: "I", cost: 0, effect: "에조마이트 병사 고용" }, { lv: "II", cost: 5200, effect: "병사 생산 속도 증가" }, { lv: "III", cost: 10800, effect: "병사 → 챔피언 훈련" }] },
    { f: "ezomyte", name: "궁병훈련장 (Archery Range)", levels: [{ lv: "I", cost: 2000, effect: "명사수 고용" }, { lv: "II", cost: 6000, effect: "명사수 생산 속도 증가" }, { lv: "III", cost: 17200, effect: "명사수 → 장궁병 훈련" }] },
    { f: "ezomyte", name: "여관 (Tavern)", levels: [{ lv: "I", cost: 3000, effect: "도끼병 고용" }, { lv: "II", cost: 5500, effect: "도끼병 생산 속도 증가" }] },
    { f: "ezomyte", name: "마법 아카데미 (Mage Academy)", levels: [{ lv: "I", cost: 2800, effect: "강철 주술사 고용" }, { lv: "II", cost: 7900, effect: "주술사 생산 속도 증가" }] },
    { f: "ezomyte", name: "강철 회관 (Iron Hall)", levels: [{ lv: "I", cost: 5500, effect: "떠돌이 기사 고용" }, { lv: "II", cost: 15400, effect: "떠돌이 기사 → 왕실 기사 훈련" }] },
    { f: "ezomyte", name: "의식의 장 (Ritual Site)", levels: [{ lv: "I", cost: 3996, effect: "컬티스트 마녀·궁수 생산 +10%" }, { lv: "II", cost: 7992, effect: "생산 +15%" }, { lv: "III", cost: 15984, effect: "생산 +25%" }] },
    { f: "ezomyte", name: "컬티스트 오두막 (Witchdoctor's Hut)", levels: [{ lv: "I", cost: 9100, effect: "컬티스트 마녀 고용" }] },
    { f: "ezomyte", name: "드루이드 숲 (Draiocht Grove)", levels: [{ lv: "I", cost: 4500, effect: "해골 스프리건 고용" }, { lv: "II", cost: 13600, effect: "스프리건을 드루이드가 지휘" }] },
    { f: "ezomyte", name: "버려진 숲 (Clanless Thicket)", levels: [{ lv: "I", cost: 7800, effect: "컬티스트 궁수 고용" }] },
    { f: "ezomyte", name: "비술 제단 (Occult Altar)", levels: [{ lv: "I", cost: 14800, effect: "마녀 → 예언자 훈련" }] },
    { f: "ezomyte", name: "주술관 (Thaumaturgic Wing)", levels: [{ lv: "I", cost: 20400, effect: "주술사 → 화염술사 훈련" }] },
    { f: "ezomyte", name: "대성당 (Cathedral)", levels: [{ lv: "I", cost: 41503, effect: "세라핌 고용" }] },

    /* 마라케스 */
    { f: "maraketh", name: "진홍검 회관 (Crimson Blade Hall)", levels: [{ lv: "I", cost: 2400, effect: "파리둔 검병 고용" }, { lv: "II", cost: 6800, effect: "검병 생산 속도 증가" }] },
    { f: "maraketh", name: "투창 훈련장 (Javelin Range)", levels: [{ lv: "I", cost: null, effect: "투창병 고용(비용 미공개)" }, { lv: "II", cost: 4400, effect: "투창병 생산 속도 증가" }] },
    { f: "maraketh", name: "적위병 막사 (Red Guard Barracks)", levels: [{ lv: "I", cost: 2800, effect: "창병 → 중보병 훈련" }, { lv: "II", cost: 9600, effect: "중보병 골드 비용 50% 감소" }] },
    { f: "maraketh", name: "세케마의 성채 (Sekhema's Keep)", levels: [{ lv: "I", cost: 10400, effect: "검병 → 도살자 훈련" }] },
    { f: "maraketh", name: "카발라 부족 부화장 (Kabala Clan Hatchery)", levels: [{ lv: "I", cost: null, effect: "뱀 부족 고용(비용 미공개)" }, { lv: "II", cost: 5400, effect: "뱀 생산 속도 증가" }] },
    { f: "maraketh", name: "잃은 자들의 안식처 (Lost Men Haven)", levels: [{ lv: "I", cost: null, effect: "고문관 계열(비용 미공개)" }, { lv: "II", cost: 12400, effect: "고문관 생산 속도 증가" }] },
    { f: "maraketh", name: "메스칼린 굴 (Mescaline Den)", levels: [{ lv: "I", cost: 16800, effect: "고문관 → 역병술사 훈련" }] },
    { f: "maraketh", name: "교역소 (Trading Post)", levels: [{ lv: "I", cost: 4800, effect: "병력 생산 +10%" }, { lv: "II", cost: 10800, effect: "병력 생산 +10%" }, { lv: "III", cost: 18000, effect: "병력 생산 +10%" }, { lv: "IV", cost: 27200, effect: "병력 생산 +20%" }, { lv: "V", cost: 36800, effect: "생산 증가(수치 미공개)" }] },
    { f: "maraketh", name: "키메라 사육장 (Chimera Rookery)", levels: [{ lv: "I", cost: 37800, effect: "사슬 키메라 고용" }] },

    /* 카루이 */
    { f: "karui", name: "Pā 성채 (Pā Stronghold)", levels: [{ lv: "I", cost: 2000, effect: "카루이 전사 고용" }, { lv: "II", cost: 4000, effect: "조상 뿔나팔수 고용" }, { lv: "III", cost: 13200, effect: "전사 → 비취 전사 훈련" }] },
    { f: "karui", name: "Pā 성곽 (Pā Bulwark)", levels: [{ lv: "I", cost: 3600, effect: "조상 전사 고용" }, { lv: "II", cost: 6800, effect: "조상 전사 생산 속도 증가" }, { lv: "III", cost: 16000, effect: "조상 전사·카루이 전사·뿔나팔수 생산 증가" }] },
    { f: "karui", name: "해군 전초기지 (Naval Outpost)", levels: [{ lv: "I", cost: null, effect: "타살리오 어부(비용 미공개)" }, { lv: "II", cost: 7200, effect: "어부 → 명예로운 전장군" }, { lv: "III", cost: 11000, effect: "어부 생산 속도 증가" }] },
    { f: "karui", name: "화산 (Volcano)", levels: [{ lv: "I", cost: 21600, effect: "태고의 정령 → 은가마후 약탈자" }, { lv: "II", cost: 31600, effect: "약탈자 → 은가마후 파괴자" }] },
    { f: "karui", name: "히네코라 성소 (Sanctum of Hinekora)", levels: [{ lv: "I", cost: 16800, effect: "기원자 → 조상 인도자" }] },
    { f: "karui", name: "응아마후 신전 (Temple of Ngamahu)", levels: [{ lv: "I", cost: 16800, effect: "조상 전사 → 검은나무 파괴자" }] },
    { f: "karui", name: "비취 조각가 (Jade Carver)", levels: [{ lv: "I", cost: 16600, effect: "비취 훈련 비용 40% 감소" }] }
  ];

  /* ---------- 액트 1~6 영구 보상 (게임 파일 1.0.0 기준) ---------- */
  var ACTS = [
    {
      id: 1, town: "클리어펠 야영지", area: "지역 레벨 1–15", boss: "백작 게오너",
      rewards: [
        { id: "a1-crowbell", reward: "+2 패시브 포인트", kind: "point", how: "더 크로우벨 처치 (전문화의 서)", where: "사냥터 · 더 크로우벨" },
        { id: "a1-lute", reward: "+2 패시브 포인트", kind: "point", how: "우나의 류트를 우나에게 반납", where: "오검 농지" },
        { id: "a1-beira", reward: "+10% 냉기 저항", kind: "res", how: "썩은 무리의 베이라 처치", where: "클리어펠 · 베이라" },
        { id: "a1-king", reward: "+30 정신력", kind: "spirit", how: "의식 제단으로 소환한 안개의 왕 처치", where: "프레이쏜 · 안개의 왕" },
        { id: "a1-candle", reward: "+20 최대 생명력", kind: "life", how: "캔들매스, 살아있는 의식 처치", where: "오검 저택 · 캔들매스" }
      ]
    },
    {
      id: 2, town: "아르두라 대상단", area: "지역 레벨 16–32", boss: "자만라, 혐오의 존재",
      rewards: [
        { id: "a2-letter", reward: "+2 패시브 포인트", kind: "point", how: "마지막 편지를 샴브린에게 전달", where: "데샤르" },
        { id: "a2-kabala", reward: "+2 패시브 포인트", kind: "point", how: "카발라, 대왕뱀 여왕 처치", where: "케스 · 카발라" },
        { id: "a2-charm", reward: "부적 슬롯 +1 (교체 가능)", kind: "choice", how: "카발라의 유물을 제단에 올리기 (부적 충전 30% / 부적 효과 지속 30%)", where: "케스" },
        { id: "a2-garukhan", reward: "+10% 번개 저항", kind: "res", how: "가루칸 자매의 성소 활성화", where: "데샤르의 첨탑" },
        { id: "a2-ascend", reward: "첫 승천 (승천 포인트 2)", kind: "ascend", how: "세케마스의 시련 — 1층 완료", where: "세케마스의 시련" }
      ]
    },
    {
      id: 3, town: "지구라트 야영지", area: "지역 레벨 33–44", boss: "도리아니, 왕실 사령술사",
      rewards: [
        { id: "a3-silverfist", reward: "+2 패시브 포인트", kind: "point", how: "강력한 은빛주먹 처치", where: "정글 폐허 · 은빛주먹" },
        { id: "a3-heart", reward: "+2 패시브 포인트", kind: "point", how: "희생의 심장을 제단에 바치기", where: "아고라트" },
        { id: "a3-venom", reward: "택1 · 확정 (기절 임계 25% / 원소 상태이상 임계 30% / 마나 재생 25%)", kind: "choice", how: "맹독 약병을 세르비에게 전달", where: "맹독 지하묘지" },
        { id: "a3-blackjaw", reward: "+10% 화염 저항", kind: "res", how: "검은턱, 잔재 처치", where: "지콰니의 기계실" },
        { id: "a3-ignagduk", reward: "+30 정신력", kind: "spirit", how: "이그나그두크, 수렁의 마녀 처치", where: "아자크 수렁" },
        { id: "a3-ascend", reward: "혼돈의 시련 (승천 포인트)", kind: "ascend", how: "혼돈의 시련 완료", where: "혼돈의 시련" }
      ]
    },
    {
      id: 4, town: "킹스마치", area: "지역 레벨 45–53", boss: "타바카이, 족장",
      rewards: [
        { id: "a4-omni", reward: "+2 패시브 포인트", kind: "point", how: "옴니포비아, 공포의 화신 처치 (암흑 안개 의뢰)", where: "여정의 끝" },
        { id: "a4-yama", reward: "+2 패시브 포인트", kind: "point", how: "백색의 야마 처치 후 히네코라와 대화", where: "조상의 시련" },
        { id: "a4-shark", reward: "택1 · 확정 (방어 3종)", kind: "choice", how: "위대한 백상아리 처치 후 상어 지느러미 전달", where: "와카파누 섬" },
        { id: "a4-mana", reward: "최대 마나 +5%", kind: "mana", how: "고요한 전당에서 추모", where: "히네코라의 눈" },
        { id: "a4-tawhoa", reward: "택1 · 확정 (민첩 +5 / 번개 저항 +5%)", kind: "choice", how: "타후오아의 시험(문신)", where: "죽은 자들의 전당" },
        { id: "a4-tasalio", reward: "택1 · 확정 (지능 +5 / 냉기 저항 +5%)", kind: "choice", how: "타살리오의 시험(문신)", where: "죽은 자들의 전당" },
        { id: "a4-ngamahu", reward: "택1 · 확정 (힘 +5 / 화염 저항 +5%)", kind: "choice", how: "응아마후의 시험(문신)", where: "죽은 자들의 전당" },
        { id: "a4-flask", reward: "플라스크 회복 택1 (교체 가능)", kind: "choice", how: "정의의 여신 축복 받기", where: "독방" }
      ]
    },
    {
      id: 5, town: "오리아스 (1.0 신규)", area: "지역 레벨 54–59", boss: "트락스 외",
      rewards: [
        { id: "a5-thrax", reward: "+2 패시브 포인트", kind: "point", how: "트락스, 트라투스의 키클롭스 처치 (전문화의 서)", where: "대투기장" },
        { id: "a5-armando", reward: "+2 패시브 포인트", kind: "point", how: "아르만도, 쇼맨 처치 (전문화의 서)", where: "쾌락의 소굴" },
        { id: "a5-chaos", reward: "+5% 카오스 저항", kind: "res", how: "대성전의 서재에서 책 읽기", where: "대성전 영지" },
        { id: "a5-life", reward: "최대 생명력 +5%", kind: "life", how: "수로의 막힌 곳을 치우기", where: "수로" },
        { id: "a5-spirit", reward: "+40 정신력", kind: "spirit", how: "역병 걸린 지하실에서 젬크러스트 해골 획득", where: "역병 걸린 지하실" },
        { id: "a5-fish", reward: "+1 패시브 포인트", kind: "point", how: "액트 5 낚시 성공", where: "엔드게임 연계" }
      ]
    },
    {
      id: 6, town: "꿈의 영역 (1.0 신규)", area: "지역 레벨 60–64", boss: "짐승",
      rewards: [
        { id: "a6-oriana", reward: "+2 패시브 포인트", kind: "point", how: "분열된 오리아나 처치 (전문화의 서)", where: "오리아나의 꿈" },
        { id: "a6-beast", reward: "+2 패시브 포인트 + 엔드게임 아틀라스 해금", kind: "point", how: "짐승 처치 (전문화의 서)", where: "악몽의 연결부 · 망각의 끝" }
      ]
    }
  ];

  var ACT_TOTALS = {
    points: 25,
    spirit: 100,
    res: { fire: 10, cold: 10, lightning: 10 }
  };

  /* ---------- Ctrl+C 샘플 아이템 (실제 인게임 복사 형식) ---------- */
  var SAMPLES = [
    {
      id: "en-bow",
      label: "영문 · 활",
      note: "물리 + 번개 피해, 공격 속도 증가",
      text: [
        "Item Class: Bows",
        "Rarity: Rare",
        "Dusk Bane",
        "Gemini Bow",
        "--------",
        "Quality: +20% (augmented)",
        "Physical Damage: 70-128 (augmented)",
        "Lightning Damage: 7-243 (lightning)",
        "Critical Hit Chance: 5.00%",
        "Attacks per Second: 1.38 (augmented)",
        "--------",
        "Requires: Level 78, 163 Dex",
        "--------",
        "Sockets: S S",
        "--------",
        "Item Level: 79",
        "--------",
        "Adds 2 to 60 Lightning Damage (rune)",
        "--------",
        "Bow Attacks fire an additional Arrow (implicit)",
        "--------",
        "Adds 19 to 35 Physical Damage",
        "Adds 5 to 183 Lightning Damage",
        "25% increased Attack Speed",
        "+4 to Level of all Attack Skills",
        "Gain 40 Mana per Enemy Killed",
        "67% increased Elemental Damage with Attacks (desecrated)"
      ].join("\n")
    },
    {
      id: "en-mace",
      label: "영문 · 양손 철퇴",
      note: "높은 물리 피해, 낮은 공격 속도",
      text: [
        "Item Class: Two Hand Maces",
        "Rarity: Rare",
        "Doom Song",
        "Expert Great Maul",
        "--------",
        "Quality: +20%",
        "Physical Damage: 182–338",
        "Critical Hit Chance: 5.00%",
        "Attacks per Second: 1.20",
        "--------",
        "+147% increased Physical Damage",
        "+28% increased Critical Hit Chance",
        "+34 to Strength"
      ].join("\n")
    },
    {
      id: "en-ele",
      label: "영문 · 원소 활",
      note: "원소 피해 줄 + 카오스 피해",
      text: [
        "Item Class: Bows",
        "Rarity: Rare",
        "Horror Breeze",
        "Cultist Bow",
        "--------",
        "Quality: +5% (augmented)",
        "Elemental Damage: 16-29 (fire), 1-51 (lightning)",
        "Chaos Damage: 36-59 (chaos)",
        "Critical Hit Chance: 6.19% (augmented)",
        "Attacks per Second: 1.20",
        "--------",
        "Requires: Level 33, 76 Dex",
        "--------",
        "Item Level: 44",
        "--------",
        "Adds 16 to 29 Fire Damage",
        "Adds 1 to 51 Lightning Damage",
        "+1.19% to Critical Hit Chance",
        "Grants 5 Life per Enemy Hit",
        "Leeches 5.23% of Physical Damage as Mana"
      ].join("\n")
    },
    {
      id: "ko-mace",
      label: "한글 · 한손 철퇴",
      note: "한글 클라이언트 복사본 (치명타 명중 확률)",
      text: [
        "아이템 종류: 한손 철퇴",
        "아이템 희귀도: 희귀",
        "Entropy Ruin",
        "Brigand Mace",
        "--------",
        "물리 피해: 29-43 (augmented)",
        "치명타 명중 확률: 6.66% (augmented)",
        "초당 공격 횟수: 1.45",
        "--------",
        "요구 사항: 레벨 33, 60 힘",
        "--------",
        "아이템 레벨: 49",
        "--------",
        "물리 피해 1(1-2)~5(4-5) 추가",
        "힘 +6(5-8)",
        "치명타 확률 +1.66(1.51-2.1)%",
        "물리 공격 피해의 4.7(4-4.9)%를 마나로 흡수"
      ].join("\n")
    },
    {
      id: "ko-bow",
      label: "한글 · 활",
      note: "한글 클라이언트 복사본 (물리 + 번개)",
      text: [
        "아이템 종류: 활",
        "아이템 희귀도: 희귀",
        "Spirit Mark",
        "Zealot Bow",
        "--------",
        "물리 피해: 31-47",
        "번개 피해: 4-89 (augmented)",
        "치명타 명중 확률: 5.00%",
        "초당 공격 횟수: 1.20",
        "--------",
        "요구 사항: 레벨 39, 90 민첩",
        "--------",
        "아이템 레벨: 43",
        "--------",
        "번개 피해 2~49 추가",
        "+14% 치명타 피해 보너스",
        "적중 시 생명력 3 획득",
        "적 처치 시 마나 11 획득"
      ].join("\n")
    }
  ];

  return {
    META: META,
    PENALTIES: PENALTIES,
    FACTIONS: FACTIONS,
    UNITS: UNITS,
    BUILDINGS: BUILDINGS,
    ACTS: ACTS,
    ACT_TOTALS: ACT_TOTALS,
    SAMPLES: SAMPLES
  };
})();
