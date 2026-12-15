import { useState } from "react";
import { Link, useParams } from "react-router";
import { useVendors } from "../hooks/useVendors.js";
import MenuList from "../components/MenuList.jsx";
import CategoryFilter from "../features/category-filter/CategoryFilter.jsx";
import VendorReviews from "../features/ratings/VendorReviews.jsx";
import { Loading, ErrorMessage } from "../components/Status.jsx";

// VendorPage manages the selected category for each vendor.
function VendorPage() {
  const { id } = useParams();
  const { vendors, loading, error, reload } = useVendors();
  const [selectedCategory, setSelectedCategory] = useState("All");

  if (loading) return <Loading />;
  if (error) return <ErrorMessage message={error} onRetry={reload} />;

  const vendor = vendors.find((v) => v.id === id);

  if (!vendor) {
    return (
      <section>
        <h2 className="section-title">Vendor not found</h2>
        <p className="muted">
          There is no vendor called “{id}”. <Link to="/">Back to vendors</Link>
        </p>
      </section>
    );
  }

  const categories = [...new Set(vendor.menu.map((item) => item.category))];

  const filteredItems =
    selectedCategory === "All"
      ? vendor.menu
      : vendor.menu.filter((item) => item.category === selectedCategory);

  return (
    <section>
      <p>
        <Link to="/">← All vendors</Link>
      </p>

      <h2 className="section-title">{vendor.name}</h2>
      <p className="muted">
        {vendor.location} · {vendor.openHours}
      </p>

      <CategoryFilter
        categories={categories}
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
      />

      <MenuList items={filteredItems} />

      <VendorReviews vendor={vendor} />
    </section>
  );
}

export default VendorPage;
