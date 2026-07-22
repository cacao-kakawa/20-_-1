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
    return <p className="p-6 text-sm text-muted-foreground">불러오는 중...</p>
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-6 py-8">
      <h1 className="font-heading text-xl font-semibold">내 주문</h1>

      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}

      {orders.length === 0 ? (
        <p className="text-sm text-muted-foreground">주문 내역이 없습니다</p>
      ) : (
        <ul className="flex flex-col gap-4">
          {orders.map((order) => (
            <li key={order.id}>
              <Card>
                <CardHeader>
                  <CardTitle className="whitespace-pre-line">{order.items}</CardTitle>
                  <CardDescription>
                    {new Date(order.created_at).toLocaleString('ko-KR')}
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex items-center justify-between">
                  <p className="font-medium">{order.total_price?.toLocaleString()}원</p>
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
