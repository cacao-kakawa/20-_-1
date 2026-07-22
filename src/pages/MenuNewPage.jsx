import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import { supabase } from '@/lib/supabase'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

const OWNER_EMAIL = 'a@aaa.com'

function MenuNewPage() {
  const { user, loading: authLoading } = useAuth()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [price, setPrice] = useState('')
  const [description, setDescription] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (authLoading) return

    if (!user) {
      navigate('/auth')
      return
    }

    if (user.email !== OWNER_EMAIL) {
      navigate('/')
    }
  }, [authLoading, user, navigate])

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    if (!name.trim() || !price) {
      setError('상품명과 가격을 입력해주세요')
      return
    }

    setSaving(true)

    const { error } = await supabase.from('menu').insert({
      name: name.trim(),
      price: Number(price),
      description: description.trim() || null,
    })

    setSaving(false)

    if (error) {
      setError(error.message)
      return
    }

    navigate('/admin', { state: { tab: 'menu' } })
  }

  if (authLoading) {
    return <p className="p-6 text-sm text-muted-foreground">불러오는 중...</p>
  }

  if (!user || user.email !== OWNER_EMAIL) {
    return null
  }

  return (
    <div className="mx-auto flex w-full max-w-sm flex-col gap-6 px-6 py-8">
      <h1 className="font-heading text-xl font-semibold">새 메뉴 등록</h1>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="menu-name">상품명</Label>
          <Input id="menu-name" value={name} onChange={(e) => setName(e.target.value)} />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="menu-price">가격</Label>
          <Input
            id="menu-price"
            type="number"
            min="0"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="menu-description">설명</Label>
          <Input
            id="menu-description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}

        <div className="flex gap-2">
          <Button type="submit" className="w-full" disabled={saving}>
            {saving ? '등록 중...' : '메뉴 등록'}
          </Button>
          <Button type="button" variant="outline" asChild>
            <Link to="/admin">취소</Link>
          </Button>
        </div>
      </form>
    </div>
  )
}

export default MenuNewPage
