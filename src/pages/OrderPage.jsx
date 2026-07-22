import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import cacaoGoldImg from '@/assets/cacao-gold.png'
import MenuCard from '@/components/MenuCard'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { useAuth } from '@/hooks/useAuth'
import { supabase } from '@/lib/supabase'

function OrderPage() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const [menu, setMenu] = useState([])
  const [menuLoading, setMenuLoading] = useState(true)
  const [menuError, setMenuError] = useState('')
  const [cart, setCart] = useState([])
  const [pickupTime, setPickupTime] = useState('')
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    const fetchMenu = async () => {
      setMenuLoading(true)
      setMenuError('')

      const { data, error } = await supabase.from('menu').select('*').order('id')

      if (error) {
        setMenuError(error.message)
      } else {
        setMenu(data)
      }

      setMenuLoading(false)
    }

    fetchMenu()
  }, [])

  const addToCart = (menuItem) => {
    if (menuItem.is_sold_out) return

    setCart((prev) => {
      const existing = prev.find((item) => item.id === menuItem.id)
      if (existing) {
        return prev.map((item) =>
          item.id === menuItem.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      }
      return [...prev, { ...menuItem, quantity: 1 }]
    })
  }

  const increaseQuantity = (id) => {
    setCart((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, quantity: item.quantity + 1 } : item
      )
    )
  }

  const decreaseQuantity = (id) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.id === id ? { ...item, quantity: item.quantity - 1 } : item
        )
        .filter((item) => item.quantity > 0)
    )
  }

  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0)
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)

  const handleSubmitOrder = async () => {
    if (!user) {
      navigate('/auth')
      return
    }

    if (!pickupTime.trim()) {
      setMessage('픽업 희망 시간을 입력해주세요')
      return
    }

    setSubmitting(true)

    const items = cart.map((item) => `${item.name} x${item.quantity}`).join('\n')

    const { error } = await supabase.from('orders').insert({
      user_id: user.id,
      pickup_time: pickupTime,
      items,
      total_price: total,
    })

    setSubmitting(false)

    if (error) {
      setMessage(error.message)
      return
    }

    setMessage('주문이 접수되었습니다')
    setCart([])
    setPickupTime('')
  }

  return (
    <div className="flex min-h-svh flex-col bg-background">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b px-6 py-4">
        <div className="flex items-center gap-3">
          <img
            src={cacaoGoldImg}
            alt="달콤한 초콜릿 가게"
            className="h-20 w-auto object-contain"
          />
          <h1 className="font-heading text-xl font-semibold">달콤한 초콜릿 가게</h1>
          <Badge variant="secondary">장바구니 {itemCount}</Badge>
        </div>
        <nav className="flex items-center gap-4 text-sm">
          {user ? (
            <>
              <span className="text-muted-foreground">{user.email}</span>
              <Link to="/my" className="font-medium hover:underline">
                내 주문
              </Link>
              <Link to="/admin" className="font-medium hover:underline">
                관리자
              </Link>
              <Button type="button" variant="ghost" size="sm" onClick={signOut}>
                로그아웃
              </Button>
            </>
          ) : (
            <Link to="/auth" className="font-medium hover:underline">
              로그인
            </Link>
          )}
        </nav>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-8">
        <section className="flex flex-col gap-4">
          <h2 className="font-heading text-lg font-medium">오늘의 메뉴</h2>

          {menuError && <p className="text-sm text-destructive">{menuError}</p>}

          {menuLoading ? (
            <p className="text-sm text-muted-foreground">메뉴를 불러오는 중...</p>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {menu.map((item) => (
                <MenuCard key={item.id} menuItem={item} onAdd={addToCart} />
              ))}
            </div>
          )}
        </section>
      </main>

      <footer className="border-t bg-muted/30 px-6 py-6">
        <div className="mx-auto flex w-full max-w-5xl flex-col gap-4">
          <h2 className="font-heading text-lg font-medium">주문서</h2>

          {cart.length === 0 ? (
            <p className="text-sm text-muted-foreground">담은 품목이 없습니다</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {cart.map((item) => (
                <li key={item.id} className="flex items-center justify-between gap-3 text-sm">
                  <span className="flex-1">{item.name}</span>
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      size="icon-sm"
                      variant="outline"
                      onClick={() => decreaseQuantity(item.id)}
                    >
                      -
                    </Button>
                    <span className="w-4 text-center">{item.quantity}</span>
                    <Button
                      type="button"
                      size="icon-sm"
                      variant="outline"
                      onClick={() => increaseQuantity(item.id)}
                    >
                      +
                    </Button>
                  </div>
                  <span className="w-20 text-right tabular-nums">
                    {(item.price * item.quantity).toLocaleString()}원
                  </span>
                </li>
              ))}
            </ul>
          )}

          <p className="text-base font-semibold">합계 {total.toLocaleString()}원</p>

          <div className="flex max-w-xs flex-col gap-1.5">
            <Label htmlFor="pickup-time">픽업 희망 시간</Label>
            <Input
              id="pickup-time"
              type="text"
              placeholder="예: 오늘 오후 6시"
              value={pickupTime}
              onChange={(e) => setPickupTime(e.target.value)}
            />
          </div>

          <Button
            type="button"
            className="w-full sm:w-fit"
            onClick={handleSubmitOrder}
            disabled={submitting}
          >
            {user ? '주문하기' : '로그인하고 주문하기'}
          </Button>

          {message && <p className="text-sm text-muted-foreground">{message}</p>}
        </div>
      </footer>
    </div>
  )
}

export default OrderPage
