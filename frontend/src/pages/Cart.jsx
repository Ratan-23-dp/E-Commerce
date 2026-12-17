import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { api } from '../api/axios';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';

export default function Cart() {
  const [cart, setCart] = useState({ items: [], totalItems: 0, totalAmount: 0 });
  const [loading, setLoading] = useState(true);
  const [placingOrder, setPlacingOrder] = useState(false);
  const [error, setError] = useState('');
  const [shipping, setShipping] = useState({
    fullName: '',
    address: '',
    city: '',
    phone: '',
  });

  const { customer, refreshCartCount } = useAuth();
  const navigate = useNavigate();

  const loadCart = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/cart');
      setCart(data);
    } catch {
      setError('Failed to load cart');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCart();
    if (customer?.name) {
      setShipping((prev) => ({ ...prev, fullName: customer.name }));
    }
  }, [customer]);

  const updateQuantity = async (productId, newQty) => {
    setError('');
    try {
      const { data } = await api.put(`/cart/${productId}`, { quantity: newQty });
      setCart(data);
      await refreshCartCount();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update quantity');
    }
  };

  const removeItem = async (productId) => {
    setError('');
    try {
      const { data } = await api.delete(`/cart/${productId}`);
      setCart(data);
      await refreshCartCount();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not remove item');
    }
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setError('');
    setPlacingOrder(true);
    try {
      await api.post('/orders', { shippingAddress: shipping });
      await refreshCartCount();
      navigate('/orders');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to place order');
    } finally {
      setPlacingOrder(false);
    }
  };

  return (
    <>
      <Navbar />
      <main className="container">
        <h1 style={{ fontSize: 26, marginBottom: 20 }}>Your Shopping Cart</h1>

        {error && <div className="alert alert-error">{error}</div>}

        {loading ? (
          <div className="card" style={{ padding: 48, textAlign: 'center' }}>
            Loading cart...
          </div>
        ) : cart.items.length === 0 ? (
          <div className="card" style={{ padding: 52, textAlign: 'center' }}>
            <ShoppingBag size={36} style={{ color: 'var(--text-muted)', marginBottom: 12 }} />
            <h3 style={{ marginBottom: 6 }}>Your cart is empty</h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: 18 }}>
              Explore our catalog and add items to get started.
            </p>
            <Link to="/" className="btn btn-primary">
              Browse Products
            </Link>
          </div>
        ) : (
          <div className="cart-layout">
            <div className="card" style={{ padding: 18 }}>
              {cart.items.map(({ product, quantity, subtotal }) => (
                <div
                  key={product._id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 16,
                    padding: '14px 0',
                    borderBottom: '1px solid var(--border)',
                    flexWrap: 'wrap',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14, flex: 1, minWidth: 200 }}>
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      style={{
                        width: 68,
                        height: 68,
                        objectFit: 'cover',
                        borderRadius: 10,
                        background: 'var(--surface-muted)',
                      }}
                    />
                    <div>
                      <Link to={`/product/${product._id}`} style={{ fontWeight: 600 }}>
                        {product.name}
                      </Link>
                      <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                        ₹{product.price.toLocaleString('en-IN')} each • {product.stock} in stock
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <button
                      className="btn btn-outline btn-sm"
                      onClick={() => updateQuantity(product._id, quantity - 1)}
                    >
                      <Minus size={14} />
                    </button>
                    <span style={{ minWidth: 26, textAlign: 'center', fontWeight: 600 }}>
                      {quantity}
                    </span>
                    <button
                      className="btn btn-outline btn-sm"
                      disabled={quantity >= product.stock}
                      onClick={() => updateQuantity(product._id, quantity + 1)}
                    >
                      <Plus size={14} />
                    </button>
                  </div>

                  <div style={{ minWidth: 95, textAlign: 'right', fontWeight: 700 }}>
                    ₹{subtotal.toLocaleString('en-IN')}
                  </div>

                  <button
                    className="btn btn-danger btn-sm"
                    onClick={() => removeItem(product._id)}
                    title="Remove item"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>

            <form className="card" style={{ padding: 22 }} onSubmit={handlePlaceOrder}>
              <h3 style={{ marginBottom: 14 }}>Order Summary</h3>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  marginBottom: 8,
                  fontSize: 14,
                  color: 'var(--text-muted)',
                }}
              >
                <span>Items ({cart.totalItems})</span>
                <span>₹{cart.totalAmount.toLocaleString('en-IN')}</span>
              </div>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  paddingTop: 12,
                  marginBottom: 20,
                  borderTop: '1px solid var(--border)',
                  fontSize: 18,
                  fontWeight: 700,
                }}
              >
                <span>Server Total</span>
                <span style={{ color: 'var(--accent)' }}>
                  ₹{cart.totalAmount.toLocaleString('en-IN')}
                </span>
              </div>

              <div className="form-group">
                <label className="form-label">Recipient Name</label>
                <input
                  type="text"
                  className="form-input"
                  required
                  value={shipping.fullName}
                  onChange={(e) => setShipping({ ...shipping, fullName: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Delivery Address</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="House / Street / Locality"
                  required
                  value={shipping.address}
                  onChange={(e) => setShipping({ ...shipping, address: e.target.value })}
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div className="form-group">
                  <label className="form-label">City</label>
                  <input
                    type="text"
                    className="form-input"
                    required
                    value={shipping.city}
                    onChange={(e) => setShipping({ ...shipping, city: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Phone</label>
                  <input
                    type="tel"
                    className="form-input"
                    required
                    value={shipping.phone}
                    onChange={(e) => setShipping({ ...shipping, phone: e.target.value })}
                  />
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                style={{ width: '100%', marginTop: 6 }}
                disabled={placingOrder}
              >
                {placingOrder ? 'Placing Order...' : 'Place Order'}
                <ArrowRight size={16} />
              </button>
            </form>
          </div>
        )}
      </main>
    </>
  );
}
