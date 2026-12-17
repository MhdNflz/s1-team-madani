// Feature: Group orders
// Owner: 2413257
import {
  arrayUnion,
  deleteDoc,
  doc,
  increment,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore'
import { db } from '../../firebase.js'

const CODE_LETTERS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
const CODE_LENGTH = 6

function makeCode() {
  const numbers = crypto.getRandomValues(new Uint32Array(CODE_LENGTH))
  return Array.from(numbers, (n) => CODE_LETTERS[n % CODE_LETTERS.length]).join('')
}

function displayNameOf(user) {
  return user.displayName || user.email || 'Student'
}

export async function createGroupOrder({ title, vendor, user }) {
  const code = makeCode()
  await setDoc(doc(db, 'groupOrders', code), {
    title: title.trim(),
    vendorId: vendor.id,
    vendorName: vendor.name,
    hostUid: user.uid,
    members: [user.uid],
    memberNames: { [user.uid]: displayNameOf(user) },
    status: 'open',
    createdAt: serverTimestamp(),
  })
  return code
}

export async function joinGroupOrder(codeInput, user) {
  const code = codeInput.trim().toUpperCase()
  await updateDoc(doc(db, 'groupOrders', code), {
    members: arrayUnion(user.uid),
    [`memberNames.${user.uid}`]: displayNameOf(user),
  })
  return code
}

export function addGroupItem(code, menuItem, user) {
  const lineId = `${user.uid}_${menuItem.id}`
  return setDoc(
    doc(db, 'groupOrders', code, 'items', lineId),
    {
      uid: user.uid,
      itemId: menuItem.id,
      name: menuItem.name,
      price: menuItem.price,
      qty: increment(1),
    },
    { merge: true },
  )
}

export function changeGroupItemQty(code, line, delta) {
  const lineRef = doc(db, 'groupOrders', code, 'items', line.id)
  if (line.qty + delta <= 0) return deleteDoc(lineRef)
  return updateDoc(lineRef, { qty: increment(delta) })
}

export function placeGroupOrder(code, pickupTime) {
  return updateDoc(doc(db, 'groupOrders', code), {
    status: 'placed',
    pickupTime,
    placedAt: serverTimestamp(),
  })
}
