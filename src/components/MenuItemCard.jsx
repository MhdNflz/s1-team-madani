// MenuItemCard gets one item through props and reports clicks upward through onAdd.
import { useState } from "react"
import { useCart } from "../hooks/useCart"

function MenuItemCard({ item, onAdd }) {
  const [note, setNote] = useState("")
  const {favourite = [], toggleFav } = useCart()
  const isFav = favourite.includes(item.id)

  function handleAdd() {
    onAdd(item, note)
    setNote("")
  }

  return (
    <article className="card menu-card">
      <div className="thumb" aria-hidden="true">
        {item.name.charAt(0)}
      </div>

      <p className="tag">{item.category} </p>
        <button
          onClick={() => toggleFav(item.id)}
          style={{background: 'none', border: 'none', fontSize: '1.5rem',
            cursor: 'pointer', color: isFav ? 'gold':'gray'}}
        >
          {isFav ? '★':'☆'}
        </button>

      <h3>{item.name}</h3>
      <p className="muted">{item.description}</p>
      <p className="price">RM {item.price.toFixed(2)}</p>
      {item.available && (
        <input
          type="text"
          className="note-input"
          placeholder="Add note (e.g. no spicy)"
          aria-label={`Order note for ${item.name}`}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          maxLength={120}
        />
      )}
      <button className="btn" disabled={!item.available} onClick={handleAdd}>
        {item.available ? 'Add to cart' : 'Sold out'}
      </button>
    </article>
  )
}

export default MenuItemCard
