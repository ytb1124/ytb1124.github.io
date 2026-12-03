# 디자인 레퍼런스 — 몰입형 풀스크린 히어로

2026년 12월, 1440×900 화면에서 실제로 열어 보고 정리했습니다. 폰트는 페이지 코드에서 확인했습니다.

## 사이트별 정리

### Aman — aman.com
- **스크롤 유도:** 크림색 여백 안의 프레임 영상이 화면 아래로 잘려 나갑니다. 캡션("Finding Balance in Ise-Shima" + Discover more)은 영상 밑에 있어서, 잘린 화면 자체가 다음을 보게 만듭니다.
- **타이포:** 제목은 Lyon Text 세리프(약 31px, 레귤러), 작은 대문자 라벨은 Whitney(약 10px).
- **색:** 따뜻한 크림(#F3EEE7)과 짙은 회색 글자. 조용한 잡지 같은 분위기.
- **레이아웃:** 로고 가운데, 왼쪽에 Menu와 검색, 오른쪽에 짙은 Reserve 버튼. 여백 넓은 비대칭 2단 이미지 그리드.
- **모션·이미지:** 느린 영상, 이미지마다 작은 캡션, 애니메이션은 거의 없음.

### Six Senses — sixsenses.com/en
- **스크롤 유도:** 전면 영상 위 왼쪽 아래에 큰 세리프 문장. 하단의 예약 바가 스크롤하면 헤더 밑에 붙습니다. "Play full video", "View properties on map" 링크.
- **타이포:** 문장은 Canto Roman 세리프 58px 흰색, 본문은 Avenir Next.
- **색·이미지:** 자연스러운 바다 항공 영상, 짙은 자주색 버튼, 아래는 흰 배경.
- **레이아웃:** 섹션 제목은 가운데 세리프.

### Bang & Olufsen — bang-olufsen.com/en/us
- **스크롤 유도:** 히어로가 화면의 85%라 다음 섹션이 살짝 보입니다. (taebin.link에서는 쓰지 않기로 함)
- **타이포:** 자체 서체 BeoSupreme, 가늘고 절제됨.
- **레이아웃·색:** 작은 가운데 캡션, 테두리만 있는 "Learn more" 알약 버튼, 따뜻한 영상, 아래 크림색 섹션.

### OceanX — oceanx.org
- **스크롤 유도:** 120px 제목("For the ocean, / For humanity, / For our future.")이 일부러 화면 밖으로 넘칩니다. 셋째 줄이 잘리고, 심해 영상은 고정된 채 글자가 위로 올라갑니다. 오른쪽 아래에 작은 "Join the mission" 카드.
- **타이포:** Zeist 산세리프 570, 글자 단위 등장 애니메이션.
- **색:** 짙은 남색 수중 영상 → 흰 배경 2단 "Our Mission"(왼쪽 라벨, 오른쪽 큰 글).
- **WebGL:** 아래쪽 섹션에 three.js 캔버스.

### The Ocean Agency — theoceanagency.org
- **스크롤 유도:** 왼쪽 아래에 "SCROLL" 글자와 손으로 그린 듯한 물결선(~~). 스크롤하면 바다 사진 패널이 오른쪽에서 밀려 들어오고 제목은 그대로 있습니다.
- **타이포:** Neue Haas Grotesk 매우 크게(115px, 650). 글줄 사이에 원형·사각 사진 창이 뚫린 움직이는 제목.
- **내비게이션:** 오른쪽 위에 대문자 목록을 세로로.
- **색:** 흰 바탕에 검정, 선명한 산호초 사진.

### The Sea We Breathe (Blue Marine Foundation) — bluemarinefoundation.com/the-sea-we-breathe/ · Awwwards SOTD
- **스크롤 유도:** 입장 화면. WebGL 바다 위에 테두리 제목, "We use audio…" 안내와 입장 버튼. 스크롤 대신 클릭으로 시작.
- **UI:** 모서리마다 작은 모노스페이스 텍스트(위치, 좌표, 연결 상태).
- **색:** 푸른 회색의 바다와 하늘.

### Igloo Inc. — igloo.inc · Awwwards SOTD
- **스크롤 유도:** 왼쪽 아래 작은 모노스페이스 "Scroll down to discover." + "Sound: Off" 토글. 페이지가 내려가는 대신 WebGL 카메라가 움직이며 장면이 바뀝니다.
- **색:** 회색 단색 설경, 고운 입자감.
- **레이아웃:** 네 모서리에 작은 모노스페이스 글 블록.

### Lusion — lusion.co
- **스크롤 유도:** 아래쪽 "+" 표시가 줄지어 있는 자 모양 줄 가운데 "SCROLL TO EXPLORE". 뒤 섹션은 "CONTINUE TO SCROLL".
- **레이아웃:** 흰 페이지 위 둥근 카드 안에 3D 장면.
- **타이포·내비:** Aeonik 산세리프 36px, 알약 모양 "Let's talk", "Menu" 버튼.
- **모션:** 부드러운 스크롤, 인터랙티브 WebGL이 많음.

### Apple Vision Pro — apple.com/apple-vision-pro/
- **스크롤 유도:** 제품명, 버튼, 한 줄 부제가 화면 아래쪽에. 스크롤하면 히어로는 고정되고 반투명 패널이 위로 올라오며 가운데 문장이 나옵니다.
- **타이포:** SF Pro, 부제 34px 600.
- **색·레이아웃:** 흰색, 가운데 정렬.

### Apple AirPods Pro — apple.com/airpods-pro/
- **스크롤 유도:** 전면 애니메이션 위 왼쪽 아래에 큰 제목, 오른쪽 아래에 가격과 Buy.

### The Ocean Cleanup — theoceancleanup.com
- **스크롤 유도:** 전면 영상, 왼쪽 아래 대문자 제목과 작은 "Help clean" 링크. 제목이 아래에 있다는 것 자체가 유도.
- **타이포·내비:** Proxima Nova, 메가 메뉴.

### Schmidt Ocean Institute — schmidtocean.org (반면교사)
- 가운데 굵은 Helvetica Neue 세 줄("INNOVATE / EXPLORE / SHARE"), 문단, 아래 테두리 버튼 두 개. 따로 유도 장치가 없고 복잡합니다.

## 스크롤 유도 패턴
1. **제목·캡션을 화면 아래쪽에 둔다** — Six Senses, Apple, Ocean Cleanup, OceanX. 가장 흔함.
2. **작은 글자 라벨** "Scroll" 등, 때로 테마 기호와 함께 — Lusion, Igloo, Ocean Agency.
3. **화면 밖으로 넘치는·잘린 콘텐츠** — OceanX, Aman.
4. **고정된 히어로 위로 콘텐츠가 올라옴** (반투명 패널·밀려 들어오는 사진) — Apple Vision Pro, Ocean Agency, OceanX.
5. **스크롤에 따라 장면·카메라가 바뀜** — Igloo.
6. **입장 화면·클릭해서 시작** — The Sea We Breathe.

어둡고 잔잔한 물 히어로에는 4·5번이 가장 고급스럽고, 2번이 가장 조용한 명시적 유도입니다.
