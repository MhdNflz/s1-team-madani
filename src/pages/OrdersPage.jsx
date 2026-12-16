import { Link } from 'react-router'
import { useCart } from '../hooks/useCart.js'

function OrdersPage() {
  const { orders } = useCart()
  const safeOrders = Array.isArray(orders) ? orders : []

  if (safeOrders.length === 0) {
    return (
      <section>
        <h2 className="section-title">My orders</h2>
        <p className="muted">No orders yet. <Link to="/">Browse vendors</Link></p>
      </section>
    )
  }

  return (
    <section>
      <h2 className="section-title">My orders</h2>
      <ul className="order-list">
        {safeOrders.map((order, index) => {
          const lines = Array.isArray(order?.lines)
            ? order.lines
            : Array.isArray(order?.items)
              ? order.items
              : []
          const summary = lines
            .map((l) => {
              const name = l?.item?.name ?? l?.name
              return name ? `${l?.qty ?? 1}× ${name}` : null
            })
            .filter(Boolean)
            .join(', ')
          const total = Number(order?.total ?? 0)

          return (
            <li key={order?.id ?? index} className="card">
              <p className="cart-name">
                Pickup {order?.pickupTime || '—'} · Mahallah {order?.mahallah || '—'}
              </p>
              <p className="muted">
                {summary || 'No item details'}
              </p>
              <p className="price">RM {Number.isFinite(total) ? total.toFixed(2) : '0.00'}</p>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

export default OrdersPage
