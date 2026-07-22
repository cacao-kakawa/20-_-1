import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'

function MenuCard({ menuItem, onAdd }) {
  const { name, price, description } = menuItem

  return (
    <Card>
      <CardHeader>
        <CardTitle>{name}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <p>{price.toLocaleString()}원</p>
      </CardContent>
      <CardFooter>
        <Button type="button" onClick={() => onAdd(menuItem)}>
          담기
        </Button>
      </CardFooter>
    </Card>
  )
}

export default MenuCard
