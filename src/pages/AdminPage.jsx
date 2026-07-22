import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import { supabase } from '@/lib/supabase'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@/components/ui/table'
import {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from '@/components/ui/alert-dialog'

const OWNER_EMAIL = 'a@aaa.com'

const STATUS_STYLES = {
  접수: 'border-transparent bg-orange-100 text-orange-700',
  완료: 'border-transparent bg-green-100 text-green-700',
}

const EMPTY_MENU_FORM = { name: '', price: '', description: '' }

function AdminPage() {
  const { user, loading: authLoading, signOut } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [menuItems, setMenuItems] = useState([])
  const [menuLoading, setMenuLoading] = useState(true)
  const [menuError, setMenuError] = useState('')
  const [menuForm, setMenuForm] = useState(EMPTY_MENU_FORM)
  const [editingMenuId, setEditingMenuId] = useState(null)
  const [savingMenu, setSavingMenu] = useState(false)

  useEffect(() => {
    if (authLoading) return

    if (!user) {
      navigate('/auth')
      return
    }

    if (user.email !== OWNER_EMAIL) {
      navigate('/')
      return
    }

    const fetchOrders = async () => {
      setLoading(true)
      setError('')

      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) {
        setError(error.message)
      } else {
        setOrders(data)
      }

      setLoading(false)
    }

    const fetchMenu = async () => {
      setMenuLoading(true)
      setMenuError('')

      const { data, error } = await supabase.from('menu').select('*').order('id')

      if (error) {
        setMenuError(error.message)
      } else {
        setMenuItems(data)
      }

      setMenuLoading(false)
    }

    fetchOrders()
    fetchMenu()
  }, [authLoading, user, navigate])

  const handleComplete = async (orderId) => {
    const { error } = await supabase
      .from('orders')
      .update({ status: '완료' })
      .eq('id', orderId)

    if (error) {
      setError(error.message)
      return
    }

    setOrders((prev) =>
      prev.map((order) => (order.id === orderId ? { ...order, status: '완료' } : order))
    )
  }

  const handleDelete = async (orderId) => {
    const { error } = await supabase.from('orders').delete().eq('id', orderId)

    if (error) {
      setError(error.message)
      return
    }

    setOrders((prev) => prev.filter((order) => order.id !== orderId))
  }

  const handleMenuFormChange = (field) => (event) => {
    setMenuForm((prev) => ({ ...prev, [field]: event.target.value }))
  }

  const handleEditMenuClick = (item) => {
    setEditingMenuId(item.id)
    setMenuForm({
      name: item.name,
      price: String(item.price),
      description: item.description ?? '',
    })
  }

  const handleCancelEditMenu = () => {
    setEditingMenuId(null)
    setMenuForm(EMPTY_MENU_FORM)
  }

  const handleMenuFormSubmit = async (event) => {
    event.preventDefault()
    setMenuError('')

    if (!menuForm.name.trim() || !menuForm.price) {
      setMenuError('상품명과 가격을 입력해주세요')
      return
    }

    setSavingMenu(true)

    const payload = {
      name: menuForm.name.trim(),
      price: Number(menuForm.price),
      description: menuForm.description.trim() || null,
    }

    const { data, error } = await supabase
      .from('menu')
      .update(payload)
      .eq('id', editingMenuId)
      .select()
      .single()

    setSavingMenu(false)

    if (error) {
      setMenuError(error.message)
      return
    }

    setMenuItems((prev) => prev.map((item) => (item.id === editingMenuId ? data : item)))
    handleCancelEditMenu()
  }

  const handleToggleSoldOut = async (item) => {
    const { data, error } = await supabase
      .from('menu')
      .update({ is_sold_out: !item.is_sold_out })
      .eq('id', item.id)
      .select()
      .single()

    if (error) {
      setMenuError(error.message)
      return
    }

    setMenuItems((prev) => prev.map((menuItem) => (menuItem.id === item.id ? data : menuItem)))
  }

  const handleDeleteMenu = async (menuId) => {
    const { error } = await supabase.from('menu').delete().eq('id', menuId)

    if (error) {
      setMenuError(error.message)
      return
    }

    setMenuItems((prev) => prev.filter((item) => item.id !== menuId))

    if (editingMenuId === menuId) {
      handleCancelEditMenu()
    }
  }

  if (authLoading) {
    return <p className="p-6 text-sm text-muted-foreground">불러오는 중...</p>
  }

  if (!user || user.email !== OWNER_EMAIL) {
    return null
  }

  if (loading) {
    return <p className="p-6 text-sm text-muted-foreground">불러오는 중...</p>
  }

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-6 py-8">
      <header className="flex items-center justify-between">
        <h1 className="font-heading text-xl font-semibold">관리자</h1>
        <div className="flex items-center gap-2">
          <Button type="button" variant="ghost" size="sm" asChild>
            <Link to="/">홈으로</Link>
          </Button>
          <Button type="button" variant="ghost" size="sm" onClick={signOut}>
            로그아웃
          </Button>
        </div>
      </header>

      <Tabs defaultValue={location.state?.tab ?? 'orders'}>
        <TabsList>
          <TabsTrigger value="orders">주문 관리</TabsTrigger>
          <TabsTrigger value="menu">메뉴 관리</TabsTrigger>
        </TabsList>

        <TabsContent value="orders" className="flex flex-col gap-4 pt-4">
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}

          <div className="overflow-hidden rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>주문자</TableHead>
                  <TableHead>픽업 시간</TableHead>
                  <TableHead>품목</TableHead>
                  <TableHead>금액</TableHead>
                  <TableHead>상태</TableHead>
                  <TableHead>시각</TableHead>
                  <TableHead className="text-right">관리</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell>{order.user_id?.slice(0, 8)}</TableCell>
                    <TableCell>{order.pickup_time}</TableCell>
                    <TableCell className="whitespace-pre-line">{order.items}</TableCell>
                    <TableCell>{order.total_price?.toLocaleString()}원</TableCell>
                    <TableCell>
                      <Badge
                        className={STATUS_STYLES[order.status]}
                        variant={STATUS_STYLES[order.status] ? undefined : 'secondary'}
                      >
                        {order.status}
                      </Badge>
                    </TableCell>
                    <TableCell>{new Date(order.created_at).toLocaleString('ko-KR')}</TableCell>
                    <TableCell className="flex justify-end gap-2">
                      <Button
                        type="button"
                        size="sm"
                        disabled={order.status === '완료'}
                        onClick={() => handleComplete(order.id)}
                      >
                        완료
                      </Button>

                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button type="button" size="sm" variant="destructive">
                            삭제
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>주문을 삭제할까요?</AlertDialogTitle>
                            <AlertDialogDescription>
                              이 작업은 되돌릴 수 없습니다.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>취소</AlertDialogCancel>
                            <AlertDialogAction onClick={() => handleDelete(order.id)}>
                              삭제
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </TableCell>
                  </TableRow>
                ))}

                {orders.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center text-muted-foreground">
                      주문이 없습니다.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        <TabsContent value="menu" className="flex flex-col gap-4 pt-4">
          {menuError && (
            <p role="alert" className="text-sm text-destructive">
              {menuError}
            </p>
          )}

          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              새 메뉴는 별도 페이지에서 등록합니다.
            </p>
            <Button type="button" asChild>
              <Link to="/admin/menu/new">새 메뉴 등록</Link>
            </Button>
          </div>

          {editingMenuId && (
            <form
              onSubmit={handleMenuFormSubmit}
              className="flex flex-col gap-4 rounded-lg border p-4 sm:flex-row sm:items-end sm:flex-wrap"
            >
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="menu-name">상품명</Label>
                <Input
                  id="menu-name"
                  value={menuForm.name}
                  onChange={handleMenuFormChange('name')}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="menu-price">가격</Label>
                <Input
                  id="menu-price"
                  type="number"
                  min="0"
                  value={menuForm.price}
                  onChange={handleMenuFormChange('price')}
                />
              </div>
              <div className="flex flex-1 flex-col gap-1.5">
                <Label htmlFor="menu-description">설명</Label>
                <Input
                  id="menu-description"
                  value={menuForm.description}
                  onChange={handleMenuFormChange('description')}
                />
              </div>
              <div className="flex gap-2">
                <Button type="submit" disabled={savingMenu}>
                  수정 완료
                </Button>
                <Button type="button" variant="outline" onClick={handleCancelEditMenu}>
                  취소
                </Button>
              </div>
            </form>
          )}

          <div className="overflow-hidden rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>상품명</TableHead>
                  <TableHead>가격</TableHead>
                  <TableHead>설명</TableHead>
                  <TableHead>품절</TableHead>
                  <TableHead className="text-right">관리</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {menuItems.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>{item.name}</TableCell>
                    <TableCell>{item.price?.toLocaleString()}원</TableCell>
                    <TableCell className="whitespace-pre-line text-muted-foreground">
                      {item.description}
                    </TableCell>
                    <TableCell>
                      <Switch
                        checked={item.is_sold_out}
                        onCheckedChange={() => handleToggleSoldOut(item)}
                      />
                    </TableCell>
                    <TableCell className="flex justify-end gap-2">
                      <Button type="button" size="sm" variant="outline" onClick={() => handleEditMenuClick(item)}>
                        수정
                      </Button>

                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button type="button" size="sm" variant="destructive">
                            삭제
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>메뉴를 삭제할까요?</AlertDialogTitle>
                            <AlertDialogDescription>
                              이 작업은 되돌릴 수 없습니다.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>취소</AlertDialogCancel>
                            <AlertDialogAction onClick={() => handleDeleteMenu(item.id)}>
                              삭제
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </TableCell>
                  </TableRow>
                ))}

                {!menuLoading && menuItems.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center text-muted-foreground">
                      등록된 메뉴가 없습니다.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}

export default AdminPage
