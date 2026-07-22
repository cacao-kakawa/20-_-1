import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import { supabase } from '@/lib/supabase'
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

const STATUS_STYLES = {
  접수: 'border-transparent bg-orange-100 text-orange-700',
  완료: 'border-transparent bg-green-100 text-green-700',
}

function OrderStatusBadge({ status }) {
  return (
    <Badge className={STATUS_STYLES[status]} variant={STATUS_STYLES[status] ? undefined : 'secondary'}>
      {status}
    </Badge>
  )
}

function MyOrdersPage() {
  const { user, loading: authLoading } = useAuth()
  const navigate = useNavigate()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (authLoading) return

    if (!user) {
      navigate('/auth')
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

    fetchOrders()
  }, [authLoading, user, navigate])

  if (authLoading || loading) {
    return <p>불러오는 중...</p>
  }

  return (
    <div>
      <h1>내 주문</h1>

      {error && <p role="alert">{error}</p>}

      {orders.length === 0 ? (
        <p>주문 내역이 없습니다</p>
      ) : (
        <ul>
          {orders.map((order) => (
            <li key={order.id}>
              <Card>
                <CardHeader>
                  <CardTitle>{order.items}</CardTitle>
                  <CardDescription>
                    {new Date(order.created_at).toLocaleString('ko-KR')}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p>{order.total_price?.toLocaleString()}원</p>
                  <OrderStatusBadge status={order.status} />
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default MyOrdersPage
