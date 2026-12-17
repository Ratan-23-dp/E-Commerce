import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ShoppingCart, CheckCircle2, AlertCircle } from 'lucide-react';
import { api } from '../api/axios';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { customer, refreshCartCount } = useAuth();

  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    const loadProduct = async () => {
      setLoading(true);
      try {
        const { data } = await api.get(`/products/${id}`);
        setProduct(data.product);
      } catch {
        setProduct(null);
      } finally {
        setLoading(false);
      }
    };
    loadProduct();
  }, [id]);

  const handleAdd = async () => {
    if (!customer) {
      navigate('/login');
      return;
    }

    setAdding(true);
    setFeedback(null);
    try {
      await api.post('/cart', { productId: product._id, quantity });
      await refreshCartCount();
      setFeedback({ type: 'success', text: 'Added to your cart!' });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Failed to add to cart',
      });
    } finally {
      setAdding(false);
    }
  };

  return (
    <>
      <Navbar />
      <main className="container">
        <Link to="/" className="btn btn-outline btn-sm" style={{ marginBottom: 20 }}>
          <ArrowLeft size={15} />
          Back to Shop
        </Link>

        {loading ? (
          <div className="card" style={{ padding: 48, textAlign: 'center' }}>
            Loading product...
          </div>
        ) : !product ? (
          <div className="card" style={{ padding: 48, textAlign: 'center' }}>
            <h3>Product not found</h3>
          </div>
        ) : (
          <div className="card detail-layout" style={{ padding: 28 }}>
            <div
              style={{
                borderRadius: 12,
                overflow: 'hidden',
                background: 'var(--surface-muted)',
                height: 360,
              }}
            >
              <img
                src={product.imageUrl}
                alt={product.name}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </div>

            <div>
              <div className="product-category" style={{ fontSize: 12 }}>
                {product.category} • {product.sku}
              </div>
              <h1 style={{ fontSize: 28, marginBottom: 10 }}>{product.name}</h1>
              <div style={{ fontSize: 26, fontWeight: 700, marginBottom: 14, color: 'var(--accent)' }}>
                ₹{product.price.toLocaleString('en-IN')}
              </div>

              <p style={{ color: 'var(--text-muted)', marginBottom: 20, lineHeight: 1.65 }}>
                {product.description}
              </p>

              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 22 }}>
                {product.stock > 0 ? (
                  <span className="badge badge-delivered">
                    <CheckCircle2 size={14} style={{ marginRight: 5 }} />
                    In Stock ({product.stock} available)
                  </span>
                ) : (
                  <span className="badge badge-low">
                    <AlertCircle size={14} style={{ marginRight: 5 }} />
                    Out of Stock
                  </span>
                )}
              </div>

              {feedback && (
                <div className={`alert ${feedback.type === 'success' ? 'alert-success' : 'alert-error'}`}>
                  {feedback.text}
                </div>
              )}

              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <input
                  type="number"
                  min={1}
                  max={Math.max(1, product.stock)}
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))}
                  className="form-input"
                  style={{ width: 90 }}
                  disabled={product.stock <= 0}
                />
                <button
                  className="btn btn-primary"
                  disabled={product.stock <= 0 || adding}
                  onClick={handleAdd}
                >
                  <ShoppingCart size={16} />
                  {adding ? 'Adding...' : 'Add to Cart'}
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </>
  );
}
