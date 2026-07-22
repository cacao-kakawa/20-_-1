# 아키텍처 다이어그램

`src/` 아래 모든 `.jsx`/`.js` 파일(node_modules, dist 제외)을 직접 열어 확인한 뒤,
프로젝트에서 직접 정의한 함수·컴포넌트 사이의 관계만으로 작성했습니다.
React/React DOM/React Router/Supabase/Radix 등 라이브러리 내부 호출은 제외했습니다.

대상 파일:

- `src/main.jsx`
- `src/App.jsx`
- `src/hooks/useAuth.jsx`
- `src/pages/OrderPage.jsx`
- `src/pages/AuthPage.jsx`
- `src/pages/MyOrdersPage.jsx`
- `src/pages/AdminPage.jsx`
- `src/components/MenuCard.jsx`
- `src/components/ui/button.jsx`
- `src/components/ui/card.jsx`
- `src/components/ui/input.jsx`
- `src/components/ui/label.jsx`
- `src/components/ui/tabs.jsx`
- `src/components/ui/badge.jsx`
- `src/components/ui/table.jsx`
- `src/components/ui/alert-dialog.jsx`
- `src/lib/supabase.js`
- `src/lib/utils.js`
- `src/data/menu.js` (함수/컴포넌트 없이 정적 배열만 export하므로 호출 관계 다이어그램에는 포함하지 않음)

`AdminPage.jsx`는 이제 스텁이 아니라 실제로 전체 주문을 표로 보여주고 완료 처리/삭제를 수행합니다.
이번 갱신에서 `table.jsx`, `alert-dialog.jsx` 두 shadcn 컴포넌트가 새로 추가되었습니다.

---

## 1. 함수/컴포넌트 호출 관계 다이어그램

```mermaid
flowchart TD
    subgraph F_main["src/main.jsx"]
        main_entry(["entry point<br/>createRoot(...).render(...)"])
    end

    subgraph F_App["src/App.jsx"]
        App["App()"]
    end

    subgraph F_useAuth["src/hooks/useAuth.jsx"]
        AuthProvider["AuthProvider()"]
        useAuthFn["useAuth()"]
    end

    subgraph F_OrderPage["src/pages/OrderPage.jsx"]
        OrderPage["OrderPage()"]
        addToCart["addToCart()"]
        increaseQuantity["increaseQuantity()"]
        decreaseQuantity["decreaseQuantity()"]
        handleSubmitOrder["handleSubmitOrder()"]
    end

    subgraph F_AuthPage["src/pages/AuthPage.jsx"]
        AuthPage["AuthPage()"]
        handleSignIn["handleSignIn()"]
        handleSignUp["handleSignUp()"]
    end

    subgraph F_MyOrdersPage["src/pages/MyOrdersPage.jsx"]
        MyOrdersPage["MyOrdersPage()"]
        fetchOrdersMy["fetchOrders()"]
        OrderStatusBadge["OrderStatusBadge()"]
    end

    subgraph F_AdminPage["src/pages/AdminPage.jsx"]
        AdminPage["AdminPage()"]
        fetchOrdersAdmin["fetchOrders()"]
        handleComplete["handleComplete()"]
        handleDelete["handleDelete()"]
    end

    subgraph F_MenuCard["src/components/MenuCard.jsx"]
        MenuCard["MenuCard()"]
    end

    subgraph F_button["src/components/ui/button.jsx"]
        Button["Button()"]
        buttonVariants["buttonVariants()"]
    end

    subgraph F_card["src/components/ui/card.jsx"]
        Card["Card()"]
        CardHeader["CardHeader()"]
        CardTitle["CardTitle()"]
        CardDescription["CardDescription()"]
        CardAction["CardAction()"]
        CardContent["CardContent()"]
        CardFooter["CardFooter()"]
    end

    subgraph F_input["src/components/ui/input.jsx"]
        Input["Input()"]
    end

    subgraph F_label["src/components/ui/label.jsx"]
        Label["Label()"]
    end

    subgraph F_tabs["src/components/ui/tabs.jsx"]
        Tabs["Tabs()"]
        TabsList["TabsList()"]
        TabsTrigger["TabsTrigger()"]
        TabsContent["TabsContent()"]
        tabsListVariants["tabsListVariants()"]
    end

    subgraph F_badge["src/components/ui/badge.jsx"]
        Badge["Badge()"]
        badgeVariants["badgeVariants()"]
    end

    subgraph F_table["src/components/ui/table.jsx"]
        Table["Table()"]
        TableHeader["TableHeader()"]
        TableBody["TableBody()"]
        TableFooter["TableFooter()"]
        TableRow["TableRow()"]
        TableHead["TableHead()"]
        TableCell["TableCell()"]
        TableCaption["TableCaption()"]
    end

    subgraph F_alertdialog["src/components/ui/alert-dialog.jsx"]
        AlertDialog["AlertDialog()"]
        AlertDialogTrigger["AlertDialogTrigger()"]
        AlertDialogPortal["AlertDialogPortal()"]
        AlertDialogOverlay["AlertDialogOverlay()"]
        AlertDialogContent["AlertDialogContent()"]
        AlertDialogHeader["AlertDialogHeader()"]
        AlertDialogFooter["AlertDialogFooter()"]
        AlertDialogMedia["AlertDialogMedia()"]
        AlertDialogTitle["AlertDialogTitle()"]
        AlertDialogDescription["AlertDialogDescription()"]
        AlertDialogAction["AlertDialogAction()"]
        AlertDialogCancel["AlertDialogCancel()"]
    end

    subgraph F_utils["src/lib/utils.js"]
        cnFn["cn()"]
    end

    %% 렌더 트리
    main_entry -->|renders| AuthProvider
    AuthProvider -->|renders children| App
    App -->|"route /"| OrderPage
    App -->|"route /auth"| AuthPage
    App -->|"route /my"| MyOrdersPage
    App -->|"route /admin"| AdminPage

    OrderPage -->|renders| MenuCard
    OrderPage -->|renders| Button
    OrderPage -->|renders| Input
    OrderPage -->|renders| Label
    OrderPage -->|calls| useAuthFn
    OrderPage -->|"onClick"| increaseQuantity
    OrderPage -->|"onClick"| decreaseQuantity
    OrderPage -->|"onClick"| handleSubmitOrder
    OrderPage -->|"signOut() 버튼 클릭"| AuthProvider

    MenuCard -->|renders| Card
    MenuCard -->|renders| CardHeader
    MenuCard -->|renders| CardTitle
    MenuCard -->|renders| CardDescription
    MenuCard -->|renders| CardContent
    MenuCard -->|renders| CardFooter
    MenuCard -->|renders| Button
    MenuCard -->|"onAdd(menuItem) prop 호출"| addToCart

    AuthPage -->|renders| Tabs
    AuthPage -->|renders| TabsList
    AuthPage -->|renders| TabsTrigger
    AuthPage -->|renders| TabsContent
    AuthPage -->|renders| Button
    AuthPage -->|renders| Input
    AuthPage -->|renders| Label
    AuthPage -->|"onSubmit"| handleSignIn
    AuthPage -->|"onSubmit"| handleSignUp

    MyOrdersPage -->|renders| Card
    MyOrdersPage -->|renders| CardHeader
    MyOrdersPage -->|renders| CardTitle
    MyOrdersPage -->|renders| CardDescription
    MyOrdersPage -->|renders| CardContent
    MyOrdersPage -->|renders| OrderStatusBadge
    MyOrdersPage -->|calls| useAuthFn
    MyOrdersPage -->|calls| fetchOrdersMy
    OrderStatusBadge -->|renders| Badge

    AdminPage -->|calls| useAuthFn
    AdminPage -->|calls| fetchOrdersAdmin
    AdminPage -->|renders| Table
    AdminPage -->|renders| TableHeader
    AdminPage -->|renders| TableBody
    AdminPage -->|renders| TableRow
    AdminPage -->|renders| TableHead
    AdminPage -->|renders| TableCell
    AdminPage -->|renders| Badge
    AdminPage -->|renders| Button
    AdminPage -->|renders| AlertDialog
    AdminPage -->|renders| AlertDialogTrigger
    AdminPage -->|renders| AlertDialogContent
    AdminPage -->|renders| AlertDialogHeader
    AdminPage -->|renders| AlertDialogTitle
    AdminPage -->|renders| AlertDialogDescription
    AdminPage -->|renders| AlertDialogFooter
    AdminPage -->|renders| AlertDialogCancel
    AdminPage -->|renders| AlertDialogAction
    AdminPage -->|"[완료] onClick"| handleComplete
    AdminPage -->|"AlertDialogAction onClick"| handleDelete
    AdminPage -->|"signOut() 버튼 클릭"| AuthProvider

    AlertDialogContent -->|renders| AlertDialogPortal
    AlertDialogContent -->|renders| AlertDialogOverlay
    AlertDialogAction -->|renders| Button
    AlertDialogCancel -->|renders| Button

    Button -->|calls| cnFn
    Button -->|calls| buttonVariants
    Card -->|calls| cnFn
    CardHeader -->|calls| cnFn
    CardTitle -->|calls| cnFn
    CardDescription -->|calls| cnFn
    CardAction -->|calls| cnFn
    CardContent -->|calls| cnFn
    CardFooter -->|calls| cnFn
    Input -->|calls| cnFn
    Label -->|calls| cnFn
    Tabs -->|calls| cnFn
    TabsList -->|calls| cnFn
    TabsList -->|calls| tabsListVariants
    TabsTrigger -->|calls| cnFn
    TabsContent -->|calls| cnFn
    Badge -->|calls| cnFn
    Badge -->|calls| badgeVariants
    Table -->|calls| cnFn
    TableHeader -->|calls| cnFn
    TableBody -->|calls| cnFn
    TableFooter -->|calls| cnFn
    TableRow -->|calls| cnFn
    TableHead -->|calls| cnFn
    TableCell -->|calls| cnFn
    TableCaption -->|calls| cnFn
    AlertDialogOverlay -->|calls| cnFn
    AlertDialogContent -->|calls| cnFn
    AlertDialogHeader -->|calls| cnFn
    AlertDialogFooter -->|calls| cnFn
    AlertDialogMedia -->|calls| cnFn
    AlertDialogTitle -->|calls| cnFn
    AlertDialogDescription -->|calls| cnFn
    AlertDialogAction -->|calls| cnFn
    AlertDialogCancel -->|calls| cnFn
```

참고:
- `src/lib/supabase.js`(supabase 클라이언트 생성)는 다른 파일에서 값으로 import만 되고, 프로젝트가
  정의한 함수를 호출/렌더링하는 관계가 아니라서 이 다이어그램에는 넣지 않았습니다. (실제 사용 흐름은
  아래 2번 데이터 흐름 다이어그램에서 다룹니다.)
- `CardAction`, `TableFooter`, `TableCaption`, `AlertDialogMedia`는 각 파일에 정의만 되어 있고
  현재 어떤 페이지에서도 사용되지 않아, 렌더링해오는 화살표 없이 `cn()` 호출만 존재합니다(실제 코드 그대로).
- `OrderStatusBadge`(MyOrdersPage.jsx)와 `AdminPage.jsx`의 상태 표시는 각자 파일 안에서 `STATUS_STYLES`
  객체로 색을 정하고 `Badge`를 직접 렌더링하는 방식으로, 공용 컴포넌트로 뽑혀 있지 않습니다(중복 코드지만
  실제 코드 그대로 반영).

---

## 2. 데이터 흐름 다이어그램 (사용자 입력 → Supabase → RLS → 화면)

코드상 실제로 존재하는 `orders` 테이블 흐름은 네 가지입니다: `OrderPage.jsx`의 INSERT,
`MyOrdersPage.jsx`의 SELECT(자기 것만), `AdminPage.jsx`의 SELECT(전체) · UPDATE(완료 처리) · DELETE.

```mermaid
flowchart TD
    subgraph FlowA["Flow A · 주문 제출 (src/pages/OrderPage.jsx)"]
        A1["사용자 입력<br/>메뉴 담기 클릭 / 수량 +,- / 픽업 시간 입력"]
        A2["state 갱신<br/>cart, pickupTime"]
        A3["'주문하기' 버튼 클릭<br/>handleSubmitOrder()"]
        A4["supabase.from('orders').insert(...)<br/>{ user_id: user.id, pickup_time, items, total_price }"]
        A5{{"RLS 검사 지점<br/>정책 orders_insert_own (INSERT)<br/>WITH CHECK (auth.uid() = user_id)<br/>⚠ 화면이 아니라 DB가 검증함"}}
        A6["Supabase 응답<br/>{ error } 또는 성공"]
        A7["state 갱신<br/>setMessage / setCart([]) / setPickupTime('')"]
        A8["화면 반영<br/>'주문이 접수되었습니다' 또는 에러 메시지 표시"]

        A1 --> A2 --> A3 --> A4 --> A5 --> A6 --> A7 --> A8
    end

    subgraph FlowB["Flow B · 내 주문 조회 (src/pages/MyOrdersPage.jsx)"]
        B1["사용자 입력<br/>/my 경로 진입"]
        B2["state 확인<br/>useAuth()의 user, loading"]
        B3{"user 없음?"}
        B4["/auth로 이동<br/>navigate('/auth')"]
        B5["fetchOrders() 호출"]
        B6["supabase.from('orders').select('*')<br/>.order('created_at', desc)<br/>⚠ user_id 필터 없음"]
        B7{{"RLS 필터링 지점<br/>정책 orders_select_own (SELECT)<br/>USING (auth.uid() = user_id)<br/>⚠ 화면이 아니라 DB가 본인 행만 필터링"}}
        B8["Supabase 응답<br/>{ data, error }"]
        B9["state 갱신<br/>setOrders(data) 또는 setError(message)"]
        B10["화면 반영<br/>주문 카드 목록 렌더링 (품목/금액/상태 Badge/시각)"]

        B1 --> B2 --> B3
        B3 -->|"true"| B4
        B3 -->|"false"| B5 --> B6 --> B7 --> B8 --> B9 --> B10
    end

    subgraph FlowC["Flow C · 사장 전체 조회 및 완료 처리 (src/pages/AdminPage.jsx)"]
        C1["사용자 입력<br/>/admin 경로 진입"]
        C2["state 확인<br/>useAuth()의 user, loading"]
        C3{"user 없음 또는<br/>user.email ≠ a@aaa.com?"}
        C4["/auth 또는 /로 이동<br/>navigate('/auth') / navigate('/')<br/>⚠ 화면 편의용 가드일 뿐, 실제 차단은 RLS가 함"]
        C5["fetchOrders() 호출"]
        C6["supabase.from('orders').select('*')<br/>.order('created_at', desc)<br/>⚠ 필터 없이 전체 조회 시도"]
        C7{{"RLS 필터링 지점<br/>정책 orders_select_admin (SELECT)<br/>USING (auth.jwt()->>'email' = 'a@aaa.com')<br/>⚠ 사장이 아니면 이 행들이 아예 안 내려옴"}}
        C8["Supabase 응답<br/>{ data, error }"]
        C9["state 갱신<br/>setOrders(data) 또는 setError(message)"]
        C10["화면 반영<br/>Table로 주문자/픽업시간/품목/금액/상태 Badge/시각 렌더링"]
        C11["[완료] 버튼 클릭<br/>handleComplete(order.id)"]
        C12["supabase.from('orders')<br/>.update({ status: '완료' }).eq('id', orderId)"]
        C13{{"RLS 검사 지점<br/>정책 orders_update_admin (UPDATE)<br/>USING/WITH CHECK (auth.jwt()->>'email' = 'a@aaa.com')"}}
        C14["Supabase 응답<br/>{ error } 또는 성공"]
        C15["state 갱신<br/>setOrders(prev => 해당 id만 status 교체)<br/>⚠ 재조회 없이 로컬 배열만 수정"]
        C16["화면 반영<br/>해당 행의 상태 Badge만 즉시 '완료'로 변경"]

        C1 --> C2 --> C3
        C3 -->|"true"| C4
        C3 -->|"false"| C5 --> C6 --> C7 --> C8 --> C9 --> C10
        C10 --> C11 --> C12 --> C13 --> C14 --> C15 --> C16
    end

    subgraph FlowD["Flow D · 사장 주문 삭제 (src/pages/AdminPage.jsx)"]
        D1["[삭제] 버튼 클릭<br/>AlertDialogTrigger"]
        D2["AlertDialog 확인창 표시<br/>'주문을 삭제할까요?'"]
        D3["AlertDialogAction 클릭<br/>handleDelete(order.id)"]
        D4["supabase.from('orders')<br/>.delete().eq('id', orderId)"]
        D5{{"RLS 검사 지점<br/>정책 orders_delete_admin (DELETE)<br/>USING (auth.jwt()->>'email' = 'a@aaa.com')"}}
        D6["Supabase 응답<br/>{ error } 또는 성공"]
        D7["state 갱신<br/>setOrders(prev => 해당 id 제외한 배열)<br/>⚠ 재조회 없이 로컬 배열에서만 제거"]
        D8["화면 반영<br/>해당 행이 표에서 즉시 사라짐"]

        D1 --> D2 --> D3 --> D4 --> D5 --> D6 --> D7 --> D8
    end

    classDef rls fill:#f97316,stroke:#7c2d12,color:#fff,font-weight:bold;
    class A5,B7,C7,C13,D5 rls;
```

참고:
- `handleSubmitOrder`/`handleSignIn`/`handleSignUp`이 부르는 `supabase.auth`(로그인/로그아웃/세션) 관련
  흐름은 `orders` 테이블 RLS와 무관한 별도 인증 흐름이라 이 데이터 흐름 다이어그램에서는 제외했습니다.
- 주황색 다이아몬드 노드가 "화면이 아니라 RLS가 필터링/검증하는 지점"입니다.
  - Flow A: `orders_insert_own` 정책이 `user_id`가 로그인한 본인과 일치하는지 검사(WITH CHECK).
  - Flow B: `orders_select_own` 정책이 조회 결과를 본인 행으로만 제한(USING). 클라이언트 쿼리에는
    `user_id` 필터가 없다는 점이 핵심입니다.
  - Flow C: `orders_select_admin` / `orders_update_admin` 정책이 로그인 계정의 이메일이
    `a@aaa.com`인지를 검사합니다. `AdminPage.jsx`의 이메일 리다이렉트는 화면 편의용일 뿐, 실제 차단은
    이 두 정책이 담당합니다 — 사장이 아닌 사람이 브라우저에서 API를 직접 호출해도 빈 배열/에러가 됩니다.
  - Flow D: `orders_delete_admin` 정책도 동일하게 이메일이 `a@aaa.com`인 요청만 허용합니다.
- Flow C/D의 완료 처리·삭제는 성공 응답을 받은 뒤 **재조회(`select` 재호출) 없이** 로컬 `orders` state
  배열만 고쳐서 화면에 반영합니다(요청사항이었던 "새로고침 없이 해당 행만 갱신").
