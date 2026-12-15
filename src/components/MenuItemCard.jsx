// MenuItemCard gets one item through props and reports clicks upward through onAdd.
import { useCart } from "../hooks/useCart"

function MenuItemCard({ item, onAdd }) {

  const {favourite = [], toggleFav } = useCart()
  const isFav = favourite.includes(item.id)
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
      <button className="btn" disabled={!item.available} onClick={() => onAdd(item)}>
        {item.available ? 'Add to cart' : 'Sold out'}
      </button>
    </article>
  )
}

export default MenuItemCard
