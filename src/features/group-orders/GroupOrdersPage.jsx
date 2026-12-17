// Feature: Group orders
// Owner: 2413257
import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useAuth } from '../../hooks/useAuth.js'
import { useVendors } from '../../hooks/useVendors.js'
import { createGroupOrder, joinGroupOrder } from './groupOrdersApi.js'
import { useMyGroupOrders } from './useMyGroupOrders.js'
import './groupOrders.css'

function GroupOrdersPage() {
  const { user } = useAuth()
  const { vendors } = useVendors()
  const { groups, loading, error } = useMyGroupOrders(user.uid)
  const navigate = useNavigate()

  const [title, setTitle] = useState('')
  const [vendorId, setVendorId] = useState('')
  const [code, setCode] = useState('')
  const [createError, setCreateError] = useState('')
  const [joinError, setJoinError] = useState('')
  const [busy, setBusy] = useState(false)

  async function handleCreate(event) {
    event.preventDefault()
    const vendor = vendors.find((v) => v.id === vendorId)
    if (title.trim().length < 3) {
      setCreateError('Enter a group name (at least 3 characters).')
      return
    }
    if (!vendor) {
      setCreateError('Choose a shop.')
      return
    }

    setCreateError('')
    setBusy(true)
    try {
      const newCode = await createGroupOrder({ title, vendor, user })
      navigate(`/group-orders/${newCode}`)
    } catch {
      setCreateError('Could not create the group order. Please try again.')
      setBusy(false)
    }
  }

  async function handleJoin(event) {
    event.preventDefault()
    if (!/^[A-Z0-9]{6}$/.test(code.trim())) {
      setJoinError('Enter the 6-character code.')
      return
    }

    setJoinError('')
    setBusy(true)
    try {
      const joinedCode = await joinGroupOrder(code, user)
      navigate(`/group-orders/${joinedCode}`)
    } catch (err) {
      setJoinError(
        err.code === 'permission-denied' || err.code === 'not-found'
          ? 'No open group order has that code.'
          : 'Could not join. Please try again.',
      )
      setBusy(false)
    }
  }

  return (
    <section>
      <h2 className="section-title">Group orders</h2>
      <p className="muted">One order for your mahallah floor or club. Share the code and everyone adds their own items.</p>

      <div className="group-forms">
        <form className="card form" onSubmit={handleCreate} noValidate>
          <h3>Start a group order</h3>
          <label htmlFor="group-title">Group name</label>
          <input
            id="group-title"
            value={title}
            maxLength={60}
            placeholder="Mahallah Ali, floor 3"
            onChange={(e) => setTitle(e.target.value)}
          />
          <label htmlFor="group-vendor">Shop</label>
          <select id="group-vendor" value={vendorId} onChange={(e) => setVendorId(e.target.value)}>
            <option value="">Select…</option>
            {vendors.map((v) => (
              <option key={v.id} value={v.id}>{v.name}</option>
            ))}
          </select>
          {createError && <p className="field-error" role="alert">{createError}</p>}
          <button type="submit" className="btn" disabled={busy}>Create</button>
        </form>

        <form className="card form" onSubmit={handleJoin} noValidate>
          <h3>Join with a code</h3>
          <label htmlFor="group-code">Code</label>
          <input
            id="group-code"
            className="group-code-input"
            value={code}
            maxLength={6}
            autoComplete="off"
            onChange={(e) => setCode(e.target.value.toUpperCase())}
          />
          {joinError && <p className="field-error" role="alert">{joinError}</p>}
          <button type="submit" className="btn" disabled={busy}>Join</button>
        </form>
      </div>

      <h2 className="section-title">My group orders</h2>
      {loading && <p className="muted" role="status">Loading…</p>}
      {error && <p className="field-error" role="alert">Could not load your group orders.</p>}
      {!loading && !error && groups.length === 0 && (
        <p className="muted">You are not in any group order yet.</p>
      )}
      <div className="vendor-grid">
        {groups.map((group) => (
          <Link key={group.id} to={`/group-orders/${group.id}`} className="card">
            <h3>{group.title}</h3>
            <p className="muted">{group.vendorName} · {group.members.length} joined</p>
            <span className={`status ${group.status === 'open' ? 'open' : 'closed'}`}>
              {group.status === 'open' ? 'Open' : 'Placed'}
            </span>
          </Link>
        ))}
      </div>
    </section>
  )
}

export default GroupOrdersPage
