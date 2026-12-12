# PoE2 유틸리티 허브 (poe2-utility-site)

패스 오브 엑자일 2 **1.0 「레이클라스트의 정복자들」** 리그용 한국어 정적 웹사이트입니다.
빌드 도구·프레임워크·외부 CDN 없이 HTML/CSS/JS만으로 동작하며, 어떤 정적 호스팅에도 그대로 올릴 수 있습니다.

- 데이터 기준일: **2026-12-12** (Path of Exile 2 1.0.0)
- 라이선스/상표: Path of Exile 2 © Grinding Gear Games. 본 사이트는 비공식 팬 사이트입니다.

## 폴더 구조

```
poe2-utility-site/
├─ index.html          허브 메인 (도구 3종 카드, 1.0 변경점, FAQ)
├─ conquerors.html     정복자 리그 계산기 (세력·병력·편성·성채·사령관)
├─ dps.html            무기 Ctrl+C DPS 비교기 + 액트별 저항 계산기
├─ acts.html           액트 1~6 영구 보상 체크리스트 + 스펙 자가진단
├─ privacy.html        개인정보처리방침 (애드센스 필수)
├─ about.html          사이트 소개·데이터 출처·문의 (애드센스 필수)
├─ robots.txt
└─ assets/
   ├─ style.css        전체 디자인 (다크 + 금빛, 반응형)
   ├─ site.js          공용: 내비게이션, 광고 슬롯, 토스트, localStorage 헬퍼
   ├─ data.js          병력 50종 / 건물 28종 / 저항 페널티 / 샘플 아이템 데이터
   ├─ parse.js         계산 엔진 (아이템 파서·DPS·저항) — DOM 비의존
   ├─ conquerors.js    리그 계산기 페이지 로직
   ├─ dps.js           DPS·저항 페이지 로직
   ├─ acts.js          체크리스트·자가진단 로직
   └─ fonts/NotoSansKR-VF.woff2   한글 가변 폰트 서브셋 (약 116KB)
```

## 로컬에서 확인

```bash
cd poe2-utility-site
python3 -m http.server 8000
# 브라우저에서 http://localhost:8000/index.html
```

`file://`로 열어도 계산은 동작하지만, 폰트·상대 경로 확인은 로컬 서버를 권장합니다.

## 배포

1. 폴더 전체를 정적 호스팅(GitHub Pages, Cloudflare Pages, Netlify, Vercel, 카페24 정적 호스팅 등)에 업로드합니다.
2. 도메인 연결 후 `robots.txt`의 주석을 실제 도메인에 맞게 고치고, 필요하면 `sitemap.xml`을 추가하세요.
3. **문의 이메일 교체**: `privacy.html`, `about.html`의 `contact@example.com`을 실제 운영 주소로 바꿉니다.
   (개인 메일 대신 사이트 전용 주소를 쓰는 편이 스팸·개인정보 노출을 줄입니다.)

## 애드센스 설정 (한 곳만 채우면 전체 적용)

`assets/site.js` 맨 위의 설정을 채우면 모든 페이지의 광고 자리가 실제 광고로 바뀝니다.

```js
window.POE2HUB_CONFIG = {
  adsense: {
    client: "ca-pub-XXXXXXXXXXXXXXXX",
    slots: { top: "1234567890", mid: "0987654321", bottom: "1122334455" }
  }
};
```

- `client`가 비어 있으면 점선 안내 박스(자리 표시)가 그대로 보입니다.
- 광고 슬롯은 각 페이지의 `.ad-slot[data-ad="top|mid|bottom"]`에 대응합니다.
- 승인 후 `ads.txt`도 호스팅 루트에 추가하세요: `google.com, pub-XXXXXXXXXXXXXXXX, DIRECT, f08c47fec0942fa0`

## 데이터 갱신

- 병력·건물·저항 페널티·샘플 아이템: `assets/data.js`
- 액트 영구 보상: `acts.html`의 체크박스(`data-kind`, `data-points`, `data-spirit`, `data-res`)와 표시 문구
- 계산 규칙: `assets/parse.js`
- 기준일 표기: 각 페이지 푸터의 `2026-12-12` 문자열

### 데이터 신뢰 등급 (사이트에도 동일하게 표기)

| 표시 | 의미 |
| --- | --- |
| 공식 | GGG 1.0.0 패치노트·FAQ·보도자료 |
| 게임 파일 | 1.0 클라이언트 추출 데이터(vaal.tools, metabot.gg, exiledb 등) |
| 키노트 | 익자일콘 2026 키노트만 근거 (세력명 등) |
| 추정 | 미공개 → 사용자 입력 기본값 (사령관 소요 시간·수익 등) |

## 검증 스크립트

핸드오프 폴더의 `verify.py`, `smoke.py` (Python 3 + `esprima`, `quickjs` 필요):

```bash
pip install esprima quickjs
python3 verify.py   # JS 문법, 파서/DPS/저항 계산, HTML 정합성, 태그 균형, 보상 합계
python3 smoke.py    # 최소 DOM 스텁에서 페이지 스크립트 실제 실행
```

## 알려진 한계

- 무기 DPS는 툴팁 수치 × 공격 속도 기준입니다. 스킬 젬 배율·패시브·적 저항·석궁 재장전은 반영하지 않습니다.
- 병력 Power는 게임 데이터의 표시값이며 실제 전투에서는 상성·배치가 결과를 바꿉니다.
- 사령관 소요 시간·맵당 수익·병력 유지비는 GGG가 공개하지 않아 추정 기본값 + 직접 입력 방식입니다.
- 세력 이름·병력 구성은 보도자료/키노트 기준이며, 패치노트 본문에는 세력명이 없습니다.
