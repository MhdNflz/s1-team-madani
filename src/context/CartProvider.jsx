import { CartContext } from './cart-context.js'
import { useLocalStorage } from '../hooks/useLocalStorage.js'
import { addCartLine } from '../features/order-notes/OrderNotePerItem.jsx'

function getLineId(line) {
  return line.id ?? line.item.id
}

// CartProvider owns the cart and the orders, and shares them with every component below it.
// No more passing cart props through Header, pages and lists (prop drilling).
export function CartProvider({ children }) {
  const [cart, setCart] = useLocalStorage('campuseats-cart', [])
  const [orders, setOrders] = useLocalStorage('campuseats-orders', [])

  //favourites feature
  const [favourite, setFavourite] = useLocalStorage('campuseats-fav', [])
  
  const toggleFav = (itemId) => {
    setFavourite((prev) =>
      prev.includes(itemId) ? prev.filter((x) => x !== itemId) : [...prev,itemId]
    )
  }

  function addToCart(item, note = '') {
    setCart((prev) => addCartLine(prev, item, note))
  }

  function changeQty(lineId, delta) {
    setCart((prev) =>
      prev
        .map((line) => (getLineId(line) === lineId ? { ...line, qty: line.qty + delta } : line))
        .filter((line) => line.qty > 0),
    )
  }

  function removeFromCart(lineId) {
    setCart((prev) => prev.filter((line) => getLineId(line) !== lineId))
  }

  function updateNote(lineId, note) {
    setCart((prev) =>
      prev.map((line) => (getLineId(line) === lineId ? { ...line, note } : line)),
    )
  }

  function placeOrder(details) {
    const lines = cart.map((line) => ({
      ...line,
      note: (line.note ?? '').trim(),
    }))
    const order = {
      id: `ord-${Date.now()}`,
      createdAt: new Date().toISOString(),
      ...details,
      lines,
      total: lines.reduce((sum, line) => sum + line.item.price * line.qty, 0),
    }
    setOrders((prev) => [order, ...prev])
    setCart([])
    return order
  }

  const count = cart.reduce((sum, line) => sum + line.qty, 0)
  const total = cart.reduce((sum, line) => sum + line.item.price * line.qty, 0)

  const value = {
    cart,
    orders,
    count,
    total,
    addToCart,
    changeQty,
    removeFromCart,
    updateNote,
    placeOrder,
    favourite,
    toggleFav,
  }
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}
