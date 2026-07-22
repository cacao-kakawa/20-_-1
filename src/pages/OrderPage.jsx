import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { menu } from '@/data/menu'
import MenuCard from '@/components/MenuCard'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useAuth } from '@/hooks/useAuth'
import { supabase } from '@/lib/supabase'

function OrderPage() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const [cart, setCart] = useState([])
  const [pickupTime, setPickupTime] = useState('')
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const addToCart = (menuItem) => {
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
    <div>
      <header>
        <h1>달콤한 초콜릿 가게</h1>
        <span>장바구니 {itemCount}</span>
        <nav>
          {user ? (
            <>
              <span>{user.email}</span>
              <Link to="/my">내 주문</Link>
              <Link to="/admin">관리자</Link>
              <button type="button" onClick={signOut}>
                로그아웃
              </button>
            </>
          ) : (
            <Link to="/auth">로그인</Link>
          )}
        </nav>
      </header>

      <main>
        <section>
          <h2>오늘의 메뉴</h2>
          {menu.map((item) => (
            <MenuCard key={item.id} menuItem={item} onAdd={addToCart} />
          ))}
        </section>
      </main>

      <footer>
        <h2>주문서</h2>
        {cart.length === 0 ? (
          <p>담은 품목이 없습니다</p>
        ) : (
          <ul>
            {cart.map((item) => (
              <li key={item.id}>
                <span>{item.name}</span>
                <Button
                  type="button"
                  size="icon-sm"
                  variant="outline"
                  onClick={() => decreaseQuantity(item.id)}
                >
                  -
                </Button>
                <span>{item.quantity}</span>
                <Button
                  type="button"
                  size="icon-sm"
                  variant="outline"
                  onClick={() => increaseQuantity(item.id)}
                >
                  +
                </Button>
                <span>{(item.price * item.quantity).toLocaleString()}원</span>
              </li>
            ))}
          </ul>
        )}
        <p>합계 {total.toLocaleString()}원</p>
        <div>
          <Label htmlFor="pickup-time">픽업 희망 시간</Label>
          <Input
            id="pickup-time"
            type="text"
            placeholder="예: 오늘 오후 6시"
            value={pickupTime}
            onChange={(e) => setPickupTime(e.target.value)}
          />
        </div>
        <Button type="button" onClick={handleSubmitOrder} disabled={submitting}>
          {user ? '주문하기' : '로그인하고 주문하기'}
        </Button>
        {message && <p>{message}</p>}
      </footer>
    </div>
  )
}

export default OrderPage
