import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

function MenuCard({ menuItem, onAdd }) {
  const { name, price, description, is_sold_out: isSoldOut } = menuItem

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <CardTitle>{name}</CardTitle>
          {isSoldOut && <Badge variant="destructive">품절</Badge>}
        </div>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <p>{price.toLocaleString()}원</p>
      </CardContent>
      <CardFooter>
        <Button type="button" disabled={isSoldOut} onClick={() => onAdd(menuItem)}>
          {isSoldOut ? '품절' : '담기'}
        </Button>
      </CardFooter>
    </Card>
  )
}

export default MenuCard
