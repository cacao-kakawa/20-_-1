import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import { supabase } from '@/lib/supabase'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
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

function AdminPage() {
  const { user, loading: authLoading, signOut } = useAuth()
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

    fetchOrders()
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
        <h1 className="font-heading text-xl font-semibold">주문 관리</h1>
        <Button type="button" variant="ghost" size="sm" onClick={signOut}>
          로그아웃
        </Button>
      </header>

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
    </div>
  )
}

export default AdminPage
