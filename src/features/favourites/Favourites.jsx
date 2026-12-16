//Feature: Favourites food
//2415143

import { useVendors } from "../../hooks/useVendors";
import { useCart } from "../../hooks/useCart";
import MenuItemCard from "../../components/MenuItemCard";

function Favourites() {
    const {vendors, loading, error } = useVendors()
    const { favourite, addToCart } = useCart()

    if (loading) return <p>Loading favourite item...</p>
    if (error) return <p>Error loading vendor data</p>

    const allItems = vendors.flatMap((v) => v.menu || [])
    const favItems = allItems.filter((item) => favourite.includes(item.id))

    if (favItems.length === 0) {
        return (
            <div className="card">
                <h2>My Favourites</h2>
                <p className="muted">You have no favourites item yet.</p>
            </div>
        )
    }

    return (
        <section>
            <h2 className="section-title">My Favourite Dishes ({favItems.length})</h2>
            <div className="grid">
                {favItems.map((item) => (
                    <MenuItemCard key={item.id} item={item} onAdd={addToCart}/>
                ))}
            </div>
        </section>
    )
}

export default Favourites 