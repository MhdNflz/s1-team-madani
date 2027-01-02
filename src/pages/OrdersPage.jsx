import { Link } from 'react-router'
import { useAuth } from '../hooks/useAuth.js'
import { useCart } from '../hooks/useCart.js'
import { useOrders } from '../features/order-notes/useOrders.js'

function OrdersPage() {
  const { user } = useAuth()
  const { orderError } = useCart()
  const { orders, fromCache, loading, error } = useOrders(user?.uid)

  return (
    <section>
      <h2 className="section-title">My orders</h2>
      {fromCache && <p className="cache-note">Saved copy from your last visit.</p>}
      {error && <p className="field-error" role="alert">Could not load orders: {error}</p>}
      {orderError && <p className="field-error" role="alert">Not saved: {orderError}</p>}

      {loading && orders.length === 0 ? (
        <p className="muted">Loading orders…</p>
      ) : orders.length === 0 ? (
        <p className="muted">No orders yet. <Link to="/">Browse vendors</Link></p>
      ) : (
        <ul className="order-list">
          {orders.map((order) => {
            const lines = Array.isArray(order.items)
              ? order.items
              : Array.isArray(order.lines)
                ? order.lines
                : []
            const total = Number(order.total ?? 0)

            return (
              <li key={order.id} className="card">
                <p className="cart-name">
                  Pickup {order.pickupTime || '—'} · Mahallah {order.mahallah || '—'}
                </p>
                <ul className="order-items">
                  {lines.map((l, idx) => (
                    <li key={l.id ?? `${l.item?.id ?? idx}-${l.note ?? ''}`}>
                      <span>{l.qty ?? 1}× {l.item?.name ?? l.name ?? 'Item'}</span>
                      {l.note && <span className="order-note"> — Note: {l.note}</span>}
                    </li>
                  ))}
                </ul>
                <p className="price">RM {Number.isFinite(total) ? total.toFixed(2) : '0.00'}</p>
                {order.pending && <small className="pending-note">Waiting to send</small>}
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}

export default OrdersPage
