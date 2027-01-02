// One row in the cart. It shows data and reports button clicks upward; it owns no state.
import { NotePresetChips } from '../features/order-notes/OrderNotePerItem.jsx'

function CartItem({ line, onChangeQty, onRemove, onUpdateNote, notePresets = [] }) {
  const { item, qty } = line
  const lineId = line.id ?? item.id
  const note = line.note ?? ''

  return (
    <li className="cart-line">
      <div>
        <p className="cart-name">{item.name}</p>
        <p className="muted">RM {item.price.toFixed(2)} each</p>
        <input
          type="text"
          className="cart-note-input"
          placeholder="Add note (optional)"
          aria-label={`Order note for ${item.name}`}
          value={note}
          onChange={(e) => onUpdateNote?.(lineId, e.target.value)}
          maxLength={120}
        />
        <NotePresetChips
          presets={notePresets}
          value={note}
          onChange={(next) => onUpdateNote?.(lineId, next)}
        />
      </div>
      <div className="qty">
        <button type="button" aria-label={`Remove one ${item.name}`} onClick={() => onChangeQty(lineId, -1)}>−</button>
        <span>{qty}</span>
        <button type="button" aria-label={`Add one ${item.name}`} onClick={() => onChangeQty(lineId, 1)}>+</button>
      </div>
      <p className="line-total">RM {(item.price * qty).toFixed(2)}</p>
      <button type="button" className="link danger" onClick={() => onRemove(lineId)}>Remove</button>
    </li>
  )
}

export default CartItem
