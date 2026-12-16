// Feature: Group orders
// Owner: 2413257
import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { useAuth } from '../../hooks/useAuth.js'
import { useVendors } from '../../hooks/useVendors.js'
import { addGroupItem, changeGroupItemQty, placeGroupOrder } from './groupOrdersApi.js'
import { useGroupOrder } from './useGroupOrder.js'
import './groupOrders.css'

function GroupOrderPage() {
  const { code } = useParams()
  const { user } = useAuth()
  const { vendors } = useVendors()
  const { group, items, total, loading, error } = useGroupOrder(code)
  const [pickupTime, setPickupTime] = useState('')
  const [actionError, setActionError] = useState('')

  if (loading) return <p className="muted" role="status">Loading…</p>
  if (error || !group) {
    return (
      <section>
        <h2 className="section-title">Group order not available</h2>
        <p className="muted">{error ?? 'This group order does not exist.'}</p>
        <p><Link to="/group-orders">Back to group orders</Link></p>
      </section>
    )
  }

  const isHost = group.hostUid === user.uid
  const isOpen = group.status === 'open'
  const menu = vendors.find((v) => v.id === group.vendorId)?.menu ?? []

  async function run(action) {
    setActionError('')
    try {
      await action()
    } catch {
      setActionError('That change was not saved. Please try again.')
    }
  }

  function handlePlace(event) {
    event.preventDefault()
    if (!pickupTime) {
      setActionError('Choose a pickup time.')
      return
    }
    run(() => placeGroupOrder(code, pickupTime))
  }

  return (
    <section>
      <p><Link to="/group-orders">← All group orders</Link></p>
      <h2 className="section-title">{group.title}</h2>
      <p className="muted">{group.vendorName} · hosted by {group.memberNames[group.hostUid]}</p>
      <span className={`status ${isOpen ? 'open' : 'closed'}`}>
        {isOpen ? 'Open' : `Placed · pickup ${group.pickupTime}`}
      </span>

      {isOpen && (
        <p className="card group-code">
          Share this code: <strong>{group.id}</strong>
        </p>
      )}

      {actionError && <p className="field-error" role="alert">{actionError}</p>}

      <div className="cart-layout">
        <div className="card">
          <h3>Everyone's items</h3>
          {group.members.map((uid) => {
            const lines = items.filter((line) => line.uid === uid)
            const subtotal = lines.reduce((sum, line) => sum + line.price * line.qty, 0)
            return (
              <div key={uid} className="group-member">
                <p className="cart-name">
                  {group.memberNames[uid]}{uid === user.uid && ' (you)'} · RM {subtotal.toFixed(2)}
                </p>
                {lines.length === 0 && <p className="muted">No items yet</p>}
                <ul className="cart-list">
                  {lines.map((line) => (
                    <li key={line.id} className="group-line">
                      <span>{line.qty}× {line.name}</span>
                      {isOpen && uid === user.uid && (
                        <span className="qty">
                          <button
                            type="button"
                            aria-label={`Remove one ${line.name}`}
                            onClick={() => run(() => changeGroupItemQty(code, line, -1))}
                          >
                            −
                          </button>
                          <button
                            type="button"
                            aria-label={`Add one ${line.name}`}
                            disabled={line.qty >= 20}
                            onClick={() => run(() => changeGroupItemQty(code, line, 1))}
                          >
                            +
                          </button>
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )
          })}
          <p className="cart-total">Total: RM {total.toFixed(2)}</p>
        </div>

        {isOpen && isHost && (
          <form className="card form" onSubmit={handlePlace} noValidate>
            <h3>Place the order</h3>
            <label htmlFor="group-pickup">Pickup time</label>
            <input
              id="group-pickup"
              type="time"
              value={pickupTime}
              onChange={(e) => setPickupTime(e.target.value)}
            />
            <button type="submit" className="btn" disabled={items.length === 0}>Place group order</button>
          </form>
        )}
        {isOpen && !isHost && (
          <p className="card muted">The host places the order when everyone is ready.</p>
        )}
      </div>

      {isOpen && (
        <>
          <h2 className="section-title">Add from the menu</h2>
          <div className="grid">
            {menu.map((item) => (
              <article key={item.id} className="card">
                <p className="tag">{item.category}</p>
                <h3>{item.name}</h3>
                <p className="price">RM {item.price.toFixed(2)}</p>
                <button
                  type="button"
                  className="btn"
                  disabled={!item.available}
                  onClick={() => run(() => addGroupItem(code, item, user))}
                >
                  {item.available ? 'Add to group' : 'Sold out'}
                </button>
              </article>
            ))}
          </div>
        </>
      )}
    </section>
  )
}

export default GroupOrderPage
