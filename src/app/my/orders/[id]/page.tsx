import MobileOrderDetail from '@/features/OrderDetail/MobileOrderDetail'

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function MyOrderPage({ params }: PageProps) {
  const { id } = await params
  return <MobileOrderDetail orderId={id} />
}
