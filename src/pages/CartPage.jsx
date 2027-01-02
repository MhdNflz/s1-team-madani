import { useNavigate } from 'react-router'
import { useCart } from '../hooks/useCart.js'
import { useOnlineStatus } from '../hooks/useOnlineStatus.js'
import { useOrderNotePresets } from '../features/order-notes/useOrderNotePresets.js'
import CartItem from '../components/CartItem.jsx'
import CheckoutForm from '../components/CheckoutForm.jsx'

function CartPage() {
  const { cart, total, changeQty, removeFromCart, updateNote, placeOrder } = useCart()
  const navigate = useNavigate()
  const online = useOnlineStatus()
  const notePresets = useOrderNotePresets()

  function handlePlaceOrder(details) {
    placeOrder(details)
    navigate('/orders') // move to another page from code, not from a click on a link
  }

  if (cart.length === 0) {
    return (
      <section>
        <h2 className="section-title">Your cart</h2>
        <p className="muted">Your cart is empty. Pick something from a menu first.</p>
      </section>
    )
  }

  return (
    <section>
      <h2 className="section-title">Your cart</h2>
      {!online && (
        <p className="cache-note">
          You are offline. Orders and item notes placed now are saved on this device and sent when you reconnect.
        </p>
      )}
      <div className="cart-layout">
        <div className="card">
          <ul className="cart-list">
            {cart.map((line) => (
              <CartItem
                key={line.id ?? line.item.id}
                line={line}
                onChangeQty={changeQty}
                onRemove={removeFromCart}
                onUpdateNote={updateNote}
                notePresets={notePresets}
              />
            ))}
          </ul>
          <p className="cart-total">Total: RM {total.toFixed(2)}</p>
        </div>
        <CheckoutForm onPlaceOrder={handlePlaceOrder} />
      </div>
    </section>
  )
}

export default CartPage
