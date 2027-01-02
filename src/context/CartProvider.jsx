import { useState } from 'react'
import { CartContext } from './cart-context.js'
import { useAuth } from '../hooks/useAuth.js'
import { useLocalStorage } from '../hooks/useLocalStorage.js'
import { addCartLine } from '../features/order-notes/OrderNotePerItem.jsx'
import { createOrderRecord, queueOrderWrite } from '../features/order-notes/useOrders.js'

function getLineId(line) {
  return line.id ?? line.item.id
}

// CartProvider owns the cart and the orders, and shares them with every component below it.
// No more passing cart props through Header, pages and lists (prop drilling).
export function CartProvider({ children }) {
  const { user } = useAuth()
  const [cart, setCart] = useLocalStorage('campuseats-cart', [])
  const [orderError, setOrderError] = useState('')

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
    setOrderError('')
    if (!user) {
      setOrderError('Sign in required to place an order.')
      return null
    }
    const orderRecord = createOrderRecord({ user, details, lines: cart })
    queueOrderWrite(orderRecord, setOrderError)
    setCart([])
    return orderRecord
  }

  const count = cart.reduce((sum, line) => sum + line.qty, 0)
  const total = cart.reduce((sum, line) => sum + line.item.price * line.qty, 0)

  const value = {
    cart,
    count,
    total,
    orderError,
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
