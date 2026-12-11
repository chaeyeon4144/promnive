# ADR 002: 화면 이동에 React Router를 쓴다

- 날짜: 2026-12-10
- 상태: 채택

## 맥락

- 지금 Promnive는 홈 화면 하나뿐이다. 카드를 눌러도 아무 일도 일어나지 않는다.
- 상세 화면이 필요하다. 그리고 상세 화면은 **가장 중요한 입구**다. 릴스로 온 사람은 링크를 타고 상세 화면에 **바로** 들어온다 ([MVP · IA](../planning/03-mvp-ia.md)).
- 그래서 "주소(`/prompts/1`)마다 다른 화면"이 필요하다. 주소를 직접 치거나 새로고침해도 그 화면이 나와야 하고, 뒤로 가기도 되어야 한다.
- Vite + React 앱은 SPA다. 서버는 어떤 주소든 `index.html` 하나를 주고, 주소에 맞는 화면은 브라우저 안의 JS가 골라야 한다.
- 이 "주소 → 화면 고르기"를 직접 짜 보았다 (12/10 연습 폴더). `history.pushState` + state로 이동하고, `popstate`를 `useEffect`로 들어 뒤로 가기를 맞췄다. 동작은 하지만, 화면이 늘어날 때마다 주소 비교 · 주소 속 id 꺼내기 · 없는 주소 처리를 직접 늘려야 한다.

## 결정

- **React Router를 쓴다.** 패키지 이름은 `react-router`다. (예전의 `react-router-dom`은 `react-router` 하나로 합쳐졌다. 강의는 `react-router-dom`을 쓰지만 import 줄만 다르다.)
- 라이브러리 모드(Declarative)로 쓴다: `main.jsx`에서 `<BrowserRouter>`로 감싸고, `<Routes>` · `<Route>`로 주소별 화면을 정한다.
- 상세 주소는 **`/prompts/:id`**로 한다. 목록 전체를 복수형(`prompts`)으로 부르고 그중 하나를 `/:id`로 고른다. 데이터 배열 이름 `PROMPTS`와도 맞다.

## 결과

**좋아지는 점**

- 주소마다 화면을 표처럼 적을 수 있다 (`<Route path element />`). 화면이 늘어도 한 곳만 보면 된다.
- 새로고침 없는 이동(`<Link>`, `useNavigate`), 뒤로 가기, 주소 속 값 꺼내기(`useParams`, `useSearchParams`)를 직접 짜지 않아도 된다.
- 실무에서 가장 많이 쓰는 React 라우터라 자료가 많고, 강의와 연습 폴더에서 이미 써 봤다.

**감수하는 점**

- 첫 외부 라이브러리라 의존성이 하나 생긴다. 버전이 오르면 쓰는 법이 바뀔 수 있다 (`react-router-dom` → `react-router`처럼).
  → 쓰는 기능을 `BrowserRouter` · `Routes` · `Route` · `Link` · `useNavigate` · `useParams` 정도로 좁게 둔다.
- **배포(Vercel)에서는 주소를 직접 치면 404가 난다.** 개발 서버(Vite)는 어떤 주소든 `index.html`을 주지만 Vercel은 기본으로 그렇게 하지 않는다.
  → 프로젝트 맨 위에 `vercel.json`을 두고 모든 주소를 `/index.html`로 보낸다 (Vercel 문서의 Vite SPA 안내). 그러면 서버의 404 화면은 나오지 않으므로, 없는 주소 · 없는 id는 앱 안에서 직접 안내한다.
- `useParams`로 꺼낸 `id`는 문자열(`"1"`)이다. 데이터의 `id`(숫자)와 비교할 때 숫자로 바꿔야 한다.

## 검토한 다른 방법

| 방법 | 고르지 않은 이유 |
|---|---|
| `history.pushState` + `popstate`를 직접 짜기 | 연습으로 원리는 익혔다. 하지만 화면 · 기능이 늘수록 직접 관리할 코드가 늘고, 라이브러리가 이미 해결한 문제를 다시 푸는 셈이다 |
| 주소 대신 state 하나로 화면 바꾸기 (`page === "detail"`) | 주소가 바뀌지 않아서 릴스 링크로 상세에 바로 들어올 수 없다. 새로고침하면 홈으로 돌아가고, 뒤로 가기도 안 된다 |
| hash 주소 (`/#/prompts/1`) | `vercel.json` 없이도 404가 안 나지만, 주소가 어색하고 hash는 원래 "페이지 안 위치"에 쓰는 자리다 |
| React Router 프레임워크 모드 · 다른 프레임워크(Next.js 등) | 서버 렌더링 · 데이터 불러오기까지 포함한 큰 구조다. 지금 필요한 건 "주소별 화면"뿐이라 과하다 |
