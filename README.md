# 달콤한 초콜릿 가게 — 온라인 주문 앱

React + Vite + Supabase로 만든 초콜릿/베이커리 온라인 주문 앱입니다.

## 기술 스택

- **React 19** + **Vite** (`@vitejs/plugin-react`)
- **react-router-dom v7** — 클라이언트 라우팅
- **Tailwind CSS v4** + **shadcn/radix-ui** 기반 UI 컴포넌트 (Button, Card, Input, Label, Tabs, Badge, Table, AlertDialog)
- **class-variance-authority(cva)**, **tailwind-merge**, **clsx** — 컴포넌트 variant/클래스 병합
- **Supabase** — Auth(이메일/비밀번호), Postgres(테이블 + RLS)
- **oxlint** — 린트

## 폴더 구조

```
src/
  main.jsx              앱 진입점, AuthProvider로 App 감싸기
  App.jsx                라우트 정의 (/, /auth, /my, /admin)
  hooks/useAuth.jsx       Supabase 세션을 Context로 제공하는 인증 훅
  lib/supabase.js         Supabase 클라이언트 생성 (.env 값 사용)
  lib/utils.js            cn() — clsx + tailwind-merge 유틸
  data/menu.js            메뉴 정적 데이터
  pages/OrderPage.jsx      메인 주문 페이지 (메뉴 담기 → 주문 제출)
  pages/AuthPage.jsx       로그인/회원가입 페이지
  pages/MyOrdersPage.jsx   내 주문 목록 페이지
  pages/AdminPage.jsx      관리자 페이지 (전체 주문 조회 + 완료 처리 + 삭제)
  components/MenuCard.jsx  메뉴 카드
  components/ui/*          Button/Card/Input/Label/Tabs/Badge/Table/AlertDialog
docs/architecture.md      함수·컴포넌트 호출 관계 + 데이터 흐름(mermaid) 문서
```

## 주요 기능

### 1. 메뉴 주문 (`/`, `OrderPage`)
- 메뉴를 장바구니에 담고 수량을 조절한 뒤 픽업 희망 시간을 입력해 주문
- 로그인 상태가 아니면 주문 제출 시 `/auth`로 이동
- 로그인 상태면 `orders` 테이블에 `insert({ user_id, pickup_time, items, total_price })`

### 2. 인증 (`/auth`, `AuthPage` + `useAuth`)
- `supabase.auth.signInWithPassword` / `supabase.auth.signUp`으로 로그인·회원가입
- `useAuth` 훅이 `supabase.auth.getSession()` + `onAuthStateChange`로 세션을 전역 Context에 유지
- 로그아웃은 `supabase.auth.signOut()`

### 3. 내 주문 목록 (`/my`, `MyOrdersPage`)
- 비로그인 상태면 `/auth`로 리다이렉트
- 로그인 상태면 `orders`를 **클라이언트 쿼리에 `user_id` 필터 없이** `select('*')`로 전체 조회 후 `created_at` 내림차순 정렬
- 실제 "본인 주문만 보이게" 하는 필터링은 **DB RLS 정책**이 담당 (아래 참고)
- 상태 값에 따라 배지 색상 표시: `접수` → 주황, `완료` → 초록

### 4. 관리자 (`/admin`, `AdminPage`)
- 로그인 계정의 이메일이 `a@aaa.com`이 아니면 화면에서 리다이렉트 (비로그인 → `/auth`, 다른 계정 → `/`)
- `orders` 전체를 `created_at` 내림차순으로 조회해 shadcn `Table`로 표시 (주문자/픽업시간/품목/금액/상태 Badge/시각)
- **[완료]**: `update({ status: '완료' })` 성공 시 재조회 없이 해당 행만 로컬 state에서 갱신
- **[삭제]**: shadcn `AlertDialog`로 확인 후 `delete()`, 성공 시 재조회 없이 해당 행만 로컬 state에서 제거
- 이 라우팅 가드는 화면 편의용일 뿐이고, 실제 차단은 아래 RLS 정책이 담당

## Supabase 스키마 & RLS

`orders` 테이블: `id, user_id, pickup_time, items, total_price, status(기본값 '접수'), created_at`

| 정책 | 대상 | 명령 | 조건 |
|---|---|---|---|
| `orders_insert_own` | authenticated | INSERT | `WITH CHECK (auth.uid() = user_id)` |
| `orders_select_own` | authenticated | SELECT | `USING (auth.uid() = user_id)` |
| `orders_update_own` | authenticated | UPDATE | `USING/WITH CHECK (auth.uid() = user_id)` |
| `orders_delete_own` | authenticated | DELETE | `USING (auth.uid() = user_id)` |
| `orders_select_admin` | authenticated | SELECT | `USING (auth.jwt() ->> 'email' = 'a@aaa.com')` |
| `orders_update_admin` | authenticated | UPDATE | `USING/WITH CHECK (auth.jwt() ->> 'email' = 'a@aaa.com')` |
| `orders_delete_admin` | authenticated | DELETE | `USING (auth.jwt() ->> 'email' = 'a@aaa.com')` |

`_own` 정책은 "본인 행만" 허용하고, `_admin` 정책은 로그인 계정의 이메일이 `a@aaa.com`일 때만 전체 행을 허용합니다(둘은 OR로 합쳐짐). 클라이언트 코드에서 별도의 `user_id` 필터를 걸지 않아도 이 정책들이 실제 접근 범위를 결정합니다. 자세한 흐름은 [`docs/architecture.md`](./docs/architecture.md)의 데이터 흐름 다이어그램을 참고하세요.

## 환경 변수

`.env` (git에 커밋되지 않음, `.gitignore`에서 제외):

```
VITE_SUPABASE_URL=...
VITE_SUPABASE_ANON_KEY=...
```

## 실행

```bash
npm install
npm run dev      # 개발 서버
npm run build     # 프로덕션 빌드
npm run lint      # oxlint
```

## 아키텍처 문서

컴포넌트 호출 관계와 사용자 입력 → Supabase → RLS → 화면 반영까지의 데이터 흐름을 mermaid 다이어그램으로 정리해 두었습니다: [`docs/architecture.md`](./docs/architecture.md)
