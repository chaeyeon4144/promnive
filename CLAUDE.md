# Promnive

AI 프롬프트를 공유하고 배우는 사이트.
기획 → 디자인(Figma) → 개발 → 배포까지 1인으로 진행한다. 목표: 2027-01-29 정식 출시.

## 기술 스택

- **Vite + React 19**, **JavaScript**
  - TypeScript는 출시 후에 도입한다 → [ADR 001](docs/decisions/001-typescript-after-launch.md)
- 화면 이동: **React Router** (`react-router`, 라이브러리 모드) → [ADR 002](docs/decisions/002-react-router.md)
- 데이터: **Supabase** (`@supabase/supabase-js`) → [ADR 003](docs/decisions/003-supabase-js.md)
  - 방문자는 읽기만 할 수 있다 (RLS 켬 + `select`만 허락). 새 표를 만들면 RLS와 허락 범위부터 확인한다
  - 주소와 Publishable key는 환경 변수로 둔다: 내 컴퓨터는 `.env.local`(git에 안 올라감), 배포는 Vercel의 Environment Variables. 이름은 `VITE_SUPABASE_URL` · `VITE_SUPABASE_PUBLISHABLE_KEY`
  - `VITE_`로 시작하는 값은 브라우저에 보인다. **Secret key는 절대 넣지 않는다**
- 배포: Vercel (`vercel.json`으로 모든 주소를 `index.html`로 보낸다. 없으면 주소를 직접 쳤을 때 404)
- 새 라이브러리는 **필요해질 때**, 이유를 정리하고 합의한 뒤에 추가한다. "혹시 몰라서" 미리 깔지 않는다.

## 자주 쓰는 명령어

```bash
npm run dev      # 개발 서버 (http://localhost:5173)
npm run build    # 배포용 빌드 (dist/)
npm run preview  # 빌드 결과 미리보기
npm run lint     # ESLint 검사
```

## 폴더 구조

```
src/
  main.jsx          # 시작점: index.html의 #root에 <BrowserRouter>로 감싼 <App />을 렌더
  App.jsx           # 주소별 화면 고르기 (<Routes>: / → Home, /prompts/:id → PromptDetail, /library → Library, * → NotFound)
  index.css         # 바탕 스타일(배경 · 글자색 · 글꼴, 모든 요소 box-sizing: border-box) + tokens.css 불러오기
  pages/            # 주소 하나 = 페이지 하나
    Home.jsx                 # 홈: Header + 주제 칩 줄 + 고른 주제로 거른 카드 목록 (CardList). 프롬프트는 useEffect(빈 배열)에서 Supabase의 prompts 표에서 카드에 필요한 열만 id 순서로 받아 prompts state(처음은 [])에 넣는다. supabase-js는 실패해도 .catch로 가지 않고 .then의 result.error로 알려 주므로, .then 안에서 if (result.error)로 먼저 거르고 isLoading(처음 true) · isError(처음 false) state를 바꾼다. 카드 대신 보여 줄 문구를 message 하나로 고른다(let null + if: 불러오는 중 → 실패 → 0개 순서로 묻는다. null이면 카드 목록)
    Home.module.css          # 홈 구역 사이 24(세로 flex gap) + 칩 줄(옆 스크롤) + 맨 아래 여백 24 + 카드 대신 보여 줄 문구(empty: 로딩 · 에러 · 빈 화면이 같이 쓴다. white-space: pre-line으로 \n을 줄바꿈으로 보여 줌)
    PromptDetail.jsx         # 상세: 바깥 PromptDetail은 주소의 id를 key로 줘서 안쪽 PromptDetailContent를 부른다(다른 프롬프트로 가면 안쪽을 새로 만들어 입력값 · 오류 · 안내가 처음으로). 안쪽은 태어날 때 useEffect(빈 배열)로 맨 위로 스크롤하고, Supabase에서 주소의 id와 같은 프롬프트 1개만(eq + maybeSingle, 없으면 null) 받아 prompt(처음 null) · isLoading · isError state를 바꾼다. 열 이름은 select에서 promptText:prompt_text로 바꿔 받는다. early return으로 불러오는 중 → 실패 → 없는 id(NotFound) 순서로 묻는다(없는 id를 먼저 물으면 불러오는 동안에도 NotFound가 보인다). 다 지나면 Header + 사진 · 글 두 묶음(heading: 제목 · 요약 / details: 한 줄 정보(ai · topic · 첨부 문구. uploads 개수로 정함: 1개면 "{사진|파일} 필요"(UPLOAD_NAMES 표로 type → 이름), 2개 이상이면 "사진 N장 필요", 없으면 그 칸을 뺌) · 출처(instagram 있으면 새 탭 링크 + ↗, 없으면 글자만)) + 입력칸 구역("프롬프트에 넣을 내용" + blanks.map으로 Input, key는 blank.name, help는 blank.help, 빈칸 없으면 구역째 숨김. 입력값은 blankValues state 하나에 { 빈칸 name: 입력값 }으로 기억. 진짜 입력칸은 inputRefs(useRef) 하나에 { 빈칸 name: input }으로 ref 콜백이 모음) + 이용 방법 구역("이용 방법" + <ol>에 steps.map으로 Step 3개, 번호는 index로 "01", key는 index. 빈칸이 없어도 늘 보임. steps는 [복사 · {ai}에서 + 02번 할 일 · 붙여 넣기] 파생값, 02번 할 일도 uploads 개수로 정함(1개 "{사진|파일}을 첨부해요" · 2개 이상 "사진 N장을 순서대로 첨부해요" · 없으면 "새 채팅을 열어요". let 기본값 + if로 덮기. 파일 여러 개 · 사진과 파일 섞기는 TODO). 02번에만 children으로 첨부 목록(uploads가 있을 때 <ol>에 uploads.map으로 Upload, key는 uploadIndex, 번호는 2개 이상일 때만 uploadIndex + 1이고 1개면 null로 빈 칸) + "{ai} 열기 ↗" 버튼 링크(AI_LINKS 표에서 ai 이름으로 주소를 찾아 새 탭)) + 비슷한 프롬프트 구역(relatedPrompts state(처음 []): topic은 프롬프트가 와야 알 수 있어서, 두 번째 useEffect([prompt])에서 같은 topic(eq) · 자기 빼고(neq) · id 순서로 최대 2개(limit)를 따로 받는다. 이것만 실패하면 구역만 숨긴다. 제목 + 색 띠 <div> 안에 CardList. 0개면 구역째 숨김) + 아래 막대의 복사 버튼(copyText를 클립보드로. copyText는 promptText의 {name} 자리를 입력값으로 바꾼 파생값, 비운 칸(띄어쓰기만 쳐도 비운 칸)은 fallback이 있으면 그 말, 없으면 {name} 그대로) + 복사 전 빈칸 검사(fallback 없는 칸이 비었으면 복사하지 않고 errors state에 { 빈칸 name: "입력해 주세요" }를 넣어 그 칸에 보여 주고, 첫 번째 빈칸으로 focus. 글자를 치면 그 칸 오류만 지움) + 제목 옆 공유 버튼(handleShare: navigator.share가 없으면 주소를 클립보드로 복사하고 return, 있으면 제목과 주소로 공유 창을 띄운다. 창을 그냥 닫은 AbortError는 조용히 넘어간다) + 저장 버튼(savedIds state: 처음에 localStorage의 savedIds를 JSON.parse로 꺼내고, 없으면 []. isSaved는 savedIds에 지금 prompt.id가 있는지 묻는 파생값. handleSave: 저장돼 있으면 filter로 빼고 아니면 맨 앞에 넣은 newIds를 state와 localStorage 둘 다에 넣는다) + 복사 · 공유 · 저장 결과 Toast(showToast(문구) 하나로 띄운다. 2초 뒤 사라짐, 연달아 누르면 마지막 클릭부터 다시 2초)
    PromptDetail.module.css  # 상세 구역 사이 32 + intro 세 겹(사진 ↔ 글 24, info: heading ↔ details 16, 묶음 안 8) + 제목 줄(titleRow: 제목 flex 1 ↔ actions(공유 · 저장). iconButton: 누르는 영역 44 × 44, 아이콘은 24. first-child · last-child로 그림을 안쪽에 붙여 아이콘끼리 12, 바깥 투명 여백 14만큼 actions를 margin으로 당겨 사진 오른쪽 끝에 맞춤) + 한 줄 정보 · 출처 글자 + 출처 링크(inline-flex, 이름 ↔ ↗ 4) + 입력칸 구역 두 겹(blank: 제목 ↔ 칸 12, fields: 칸끼리 16) + 이용 방법 구역 두 겹(howTo는 blank와 같은 규칙으로 묶음, steps: ol 기본 번호 · 여백 지우고 단계끼리 16) + 첨부 목록(uploads: align-self stretch로 버튼과 달리 content 너비를 꽉 채움, ol 기본 번호 · 여백 지움, 맨 위 color-deco 점선 1px) + AI 열기 버튼 링크(aiLink: inline-flex, 높이 44 · 좌우 16, ink-soft 테두리 1px, small-bold, 밑줄 지움) + 비슷한 프롬프트 폴더 탭(related: 위 16 더 띄움. relatedTitle: align-self flex-start로 글자만큼, 높이 40 · 위 모서리만 둥근 color-line 탭 + color-deco 테두리(아래 없음), margin-bottom -1px + position relative로 띠 윗선을 덮음 / cardList: CardList를 감싼 color-line 띠 + 윗선, 위 16 · 아래 96. 좌우 여백과 2열은 CardList가 가진다) + 화면 아래에 붙는 막대(fixed, 내용 아래 여백 96. 비슷한 프롬프트가 있으면 .detail:has(.related)로 0, 대신 띠가 막대 뒤까지) + 복사 버튼 + 상세 대신 보여 줄 문구(empty: 로딩 · 에러가 같이 쓴다. Home의 empty와 같은 값)
    Library.jsx              # 보관함(/library): Header + 제목 · "이 기기에만 저장돼요" + 저장한 카드 목록. savedIds는 localStorage에서 읽기만 한다(setter 없음). useEffect([savedIds])에서 Supabase의 prompts를 .in("id", savedIds)로 받는다. .in은 순서를 지켜 주지 않아서, 파생값 savedPrompts가 savedIds.map + find로 저장한 순서(최근 것이 앞)대로 다시 세우고 filter로 못 찾은 것(불러오는 중, 지워진 프롬프트)을 뺀다. 화면은 셋 중 하나: message(불러오는 중 · 실패) / isEmpty(인장 + 안내 + 홈으로 가는 버튼) / CardList
    Library.module.css       # 구역 사이 24 · 맨 아래 24 + 제목 묶음(heading: 제목 ↔ 안내 8, 좌우 16) + message(홈의 empty와 같은 값) + 빈 화면(empty: 위 24, 인장 120 ↔ 글자 묶음 emptyText ↔ 버튼 homeLink 24, 글자끼리 8. 높이 288)
    NotFound.jsx             # 없는 주소 · 없는 id 안내
  components/
    Header.jsx         # 홈 · 상세 · 보관함 맨 위 머리. 로고(/logo.svg)를 누르면 홈으로, 북마크 아이콘을 누르면 보관함으로. useLocation의 pathname이 /library면(isLibrary) 채워진 북마크
    Header.module.css  # 위 여백 16 · 좌우 16, 로고 높이 32, 로고 ↔ 아이콘 양 끝. iconLink: 누르는 영역 44 × 44, 커진 만큼 margin으로 당겨 아이콘을 카드 오른쪽 끝에 맞추고 머리 높이는 그대로
    Card.jsx         # 프롬프트 하나를 보여 주는 카드. CardList 안에서만 쓴다 (사진 · 제목 · 요약 · 주제와 만든 사람)
    Card.module.css  # Card 전용 스타일 (사진 4:5, 말줄임)
    CardList.jsx         # 카드 목록 (prompts). <ul>에 Card를 Link로 감싸 상세로 이동. 홈 · 비슷한 프롬프트 · 보관함이 함께 쓴다. 거르기 · 순서는 쓰는 화면이 정해서 넘긴다
    CardList.module.css  # 2열 grid(줄 24 · 열 12) + 좌우 16. 위아래 바깥 여백은 쓰는 화면이 정한다
    Chip.jsx         # 주제 칩 하나 (label · selected · onClick)
    Chip.module.css  # Chip 전용 스타일 (폴더 탭 모양, default / selected 색)
    Step.jsx         # 이용 방법 단계 한 줄 <li> (number · text · children). 문장 아래에 children(예: 02번의 첨부 목록 · AI 열기 버튼)을 보여 준다. <ol> 안에서 map으로 반복된다
    Step.module.css  # 번호 탭 ↔ content 12(가로, 위 정렬). content는 flex 1로 번호 탭 옆 남은 너비를 다 차지(Figma W Fill), 문장 ↔ children 12(세로, flex-start라 버튼이 글자만큼 너비). 번호 탭 28 × 24 고정 · 위 두 모서리만 둥근 폴더 탭 · caption Bold(line-height 24로 세로 가운데), 문장 body
    Upload.jsx       # 이용 방법 02번의 첨부 한 줄 <li> (number · label · help). 왼쪽 번호 칸 + 오른쪽 이름 · 조건. help는 있을 때만. 02번의 <ol> 안에서 map으로 반복된다
    Upload.module.css # 노트 줄 모양: 줄마다 아래 color-deco 점선 1px. 번호 칸 너비 44 고정 · 오른쪽 color-deco 실선(여백선) · 위 12 · 28/32 Black(900) · 자간 -1 · ink-soft(upload-number 글자 스타일). 번호 칸은 가로 flex 기본 stretch라 줄 높이만큼 늘어나 여백선이 끝까지. text는 위 · 아래 · 왼쪽 12, 이름(body Bold, ink) ↔ 조건(small, ink-soft) 2. 높이는 내용이 정한다(조건 없는 줄은 더 낮다)
    Toast.jsx        # 잠깐 떴다 사라지는 안내 (message). 언제 띄우고 끌지는 쓰는 화면이 정한다
    Toast.module.css # 화면 아래 가운데에 뜨는 초콜릿색 상자 (fixed, 화면 아래에서 89 = 막대 81 + 8)
    Input.jsx        # 라벨 + 입력칸 + 아래 한 줄 (label · placeholder · name · onChange · help · error · ref). <label>로 감싸서 라벨을 눌러도 커서가 간다. 아래 한 줄은 error가 있으면 오류 글자, 없으면 help(있을 때만). ref는 안쪽 <input>에 그대로 단다 (React 19라 forwardRef 없이 prop)
    Input.module.css # wrap(라벨 묶음 ↔ 아래 한 줄 8) + 라벨 small-bold ↔ 상자 8, 상자 높이 48 · 테두리 1px · 글자 16(아이폰 확대 방지). 누르면 inset 그림자로 2px처럼 (크기 그대로). 오류면 color-error 테두리 + 그림자(focus보다 뒤에 둬서 이김) + 빨간 오류 글자, 도움말은 small · ink-soft
  lib/
    supabase.js # Supabase 연결 도구 하나 (createClient에 환경 변수의 주소와 키를 넣어 내보낸다). 데이터가 필요한 화면이 import해서 쓴다. 프롬프트는 Supabase의 prompts 표에 있고(04-flow-data의 객체 모양, 열 이름은 snake_case), 고칠 때는 표만 고친다. 빈칸의 help(입력칸 아래 도움말) · fallback(비워 두면 대신 넣을 말, 있으면 몰라도 되는 칸)은 필요한 칸에만. 첨부는 uploads 목록(칸마다 type: "photo" | "file" · label · help, 배열 순서 = 첨부 순서, 없으면 [])
  data/
    topics.js   # 주제 6개 목록 ("전체"는 화면 문구라 넣지 않음)
  styles/
    tokens.css  # 디자인 토큰 CSS 변수 (06-design-tokens.md· Figma Variables와 같은 이름)
public/
  logo.svg # Figma Brand의 logo를 SVG로 내보낸 로고 (115 × 32)
  seal.png # 빈 보관함의 밀랍 인장 (360 × 360, 투명 배경, 화면에서는 120). ChatGPT로 만든 그림
  icons/   # Figma에서 내보낸 아이콘 SVG (색을 칠한 채로). arrow-up-right.svg: 출처 링크 옆 ↗ (20 × 20, color-ink). share.svg: 상세의 공유 버튼, bookmark.svg · bookmark-fill.svg: 저장 전 · 저장한 뒤의 저장 버튼, 머리의 보관함 아이콘(보관함에 있을 때 fill) (모두 24 × 24, color-ink)
  images/  # 프롬프트 사진. 표에는 /images/1-1.jpg 같은 주소만 넣는다. 이름: {id}-{번호}.jpg, {id}-before.jpg
docs/
  decisions/ # 기술 결정 기록 (ADR)
.github/     # 이슈·PR 템플릿
vercel.json  # 배포 설정: 모든 주소를 index.html로 (SPA)
```

기능이 생기면 이 구조를 함께 갱신한다.

## 작업 흐름 (GitHub Flow)

1. **Issue** 만들기 (양식: 작업 / 버그)
2. main에서 최신을 받고 브랜치 만들기
   ```bash
   git switch main
   git pull
   git switch -c type/이슈번호-설명
   ```
3. 작업 → 커밋 (한 커밋 = 한 의도)
4. `git push -u origin 브랜치이름`
5. **PR** 만들기 (템플릿 사용, 본문에 `Closes #이슈번호`)
6. **Squash and merge**
7. 브랜치 삭제 → main으로 돌아와 `git pull`

- **main에 직접 push 금지.** GitHub Ruleset으로 막혀 있다. main은 PR로만 바뀐다.

## 이름 규칙

| 대상 | 형식 | 예시 |
|---|---|---|
| 이슈 · PR 제목 | `type: 설명` | `docs: 프로젝트 셋업 문서 추가` |
| 브랜치 | `type/이슈번호-설명` (영어 소문자, 하이픈) | `feat/3-prompt-card` |
| 커밋 | `type(scope): 설명` (설명은 한국어) | `feat(card): 복사 버튼 추가` |

- 커밋은 [Conventional Commits 1.0](https://www.conventionalcommits.org/ko/v1.0.0/)을 따른다. scope는 생략할 수 있다.
- Squash merge를 쓰므로 **PR 제목이 그대로 main의 커밋 메시지가 된다.** PR 제목도 같은 형식으로 쓴다.

| type | 언제 |
|---|---|
| `feat` | 사용자가 느끼는 새 기능 |
| `fix` | 버그 수정 |
| `docs` | 문서만 변경 |
| `style` | 코드 서식만 변경 (동작·화면 그대로) |
| `refactor` | 동작은 그대로, 구조만 변경 |
| `chore` | 설정, 패키지 같은 잡일 |

## AI(Claude)와 일하는 규칙

- **코드는 내가 직접 쓴다.** Claude는 설명 · 리뷰 · 문서를 맡는다.
- 코드를 바꾸기 전에 **계획을 먼저** 보여준다. 동의하면 작고 되돌릴 수 있는 단위로 진행한다.
- 터미널 · git 명령은 Claude가 **뜻을 설명하고, 내가 직접 입력**한다.
- 기능을 만들 때마다 **DevTools로 확인하는 방법**(Console · Elements · Network · React DevTools)을 함께 안내한다.
- 동작(비즈니스 로직)을 임의로 바꾸지 않는다. 바꿔야 하면 먼저 묻는다.
- 과한 추상화 금지. 같은 코드가 3번 반복되기 전에는 헬퍼를 만들지 않는다.
- 모르는 것(백엔드 스펙 등)은 추측해서 채우지 않는다. mock 데이터와 `TODO`로 자리만 만든다.
- 설명과 커밋 메시지는 **한국어**로 쓴다.

## 결정 기록 (ADR)

중요한 기술 결정은 `docs/decisions/`에 번호를 붙여 남긴다. "무엇을, 왜 골랐고, 무엇을 포기했는지"를 적는다.
