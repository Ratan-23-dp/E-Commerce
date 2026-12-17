import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, RotateCcw } from 'lucide-react';
import { api } from '../api/axios';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import ProductCard from '../components/ProductCard';

export default function Home() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [addingId, setAddingId] = useState(null);
  const [toast, setToast] = useState('');

  // Search & filter state
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [sort, setSort] = useState('newest');

  const { customer, refreshCartCount } = useAuth();
  const navigate = useNavigate();

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2600);
  };

  useEffect(() => {
    api
      .get('/products/categories')
      .then((res) => setCategories(res.data.categories || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const params = {};
        if (search.trim()) params.search = search.trim();
        if (category !== 'All') params.category = category;
        if (minPrice !== '') params.minPrice = minPrice;
        if (maxPrice !== '') params.maxPrice = maxPrice;
        if (sort !== 'newest') params.sort = sort;

        const { data } = await api.get('/products', { params });
        setProducts(data.products || []);
      } catch {
        showToast('Failed to load products');
      } finally {
        setLoading(false);
      }
    };

    const timer = setTimeout(fetchProducts, 250);
    return () => clearTimeout(timer);
  }, [search, category, minPrice, maxPrice, sort]);

  const handleAddToCart = async (productId) => {
    if (!customer) {
      navigate('/login');
      return;
    }

    setAddingId(productId);
    try {
      await api.post('/cart', { productId, quantity: 1 });
      await refreshCartCount();
      showToast('Added to cart');
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not add to cart');
    } finally {
      setAddingId(null);
    }
  };

  const resetFilters = () => {
    setSearch('');
    setCategory('All');
    setMinPrice('');
    setMaxPrice('');
    setSort('newest');
  };

  return (
    <>
      <Navbar />
      <main className="container">
        <section className="hero-banner">
          <div>
            <h1>Curated Tech & Workspace Essentials</h1>
            <p>
              Clean gear built for everyday productivity. Browse, filter, and order in seconds.
            </p>
          </div>
          {customer && (
            <div style={{ fontSize: 14, color: 'var(--text-muted)' }}>
              Signed in as <strong style={{ color: 'var(--text)' }}>{customer.name}</strong>
            </div>
          )}
        </section>

        <section className="card filters-bar">
          <div style={{ position: 'relative' }}>
            <Search
              size={16}
              style={{
                position: 'absolute',
                left: 12,
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--text-muted)',
              }}
            />
            <input
              type="text"
              className="form-input"
              style={{ paddingLeft: 36 }}
              placeholder="Search products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            className="form-select"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="All">All Categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <input
            type="number"
            min="0"
            className="form-input"
            placeholder="Min ₹"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
          />

          <input
            type="number"
            min="0"
            className="form-input"
            placeholder="Max ₹"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
          />

          <select className="form-select" value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="newest">Newest</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>

          <button className="btn btn-outline btn-sm" onClick={resetFilters} title="Reset filters">
            <RotateCcw size={14} />
            Reset
          </button>
        </section>

        {loading ? (
          <div className="card" style={{ padding: 48, textAlign: 'center', color: 'var(--text-muted)' }}>
            Loading products...
          </div>
        ) : products.length === 0 ? (
          <div className="card" style={{ padding: 48, textAlign: 'center' }}>
            <h3 style={{ marginBottom: 6 }}>No matching products found</h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: 16 }}>
              Try adjusting your search or price filters.
            </p>
            <button className="btn btn-outline btn-sm" onClick={resetFilters}>
              Clear Filters
            </button>
          </div>
        ) : (
          <section className="products-grid">
            {products.map((product) => (
              <ProductCard
                key={product._id}
                product={product}
                onAddToCart={handleAddToCart}
                addingId={addingId}
              />
            ))}
          </section>
        )}
      </main>

      {toast && <div className="toast">{toast}</div>}
    </>
  );
}
