import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package } from 'lucide-react';
import { api } from '../api/axios';
import Navbar from '../components/Navbar';

const statusClass = (status) => `badge badge-${status.toLowerCase()}`;

export default function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/orders/my-orders')
      .then((res) => setOrders(res.data.orders || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <Navbar />
      <main className="container">
        <h1 style={{ fontSize: 26, marginBottom: 20 }}>My Orders</h1>

        {loading ? (
          <div className="card" style={{ padding: 48, textAlign: 'center' }}>
            Loading your orders...
          </div>
        ) : orders.length === 0 ? (
          <div className="card" style={{ padding: 52, textAlign: 'center' }}>
            <Package size={36} style={{ color: 'var(--text-muted)', marginBottom: 12 }} />
            <h3 style={{ marginBottom: 6 }}>No orders placed yet</h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: 18 }}>
              Your past and active orders will appear here.
            </p>
            <Link to="/" className="btn btn-primary">
              Start Shopping
            </Link>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {orders.map((order) => (
              <div key={order._id} className="card" style={{ padding: 20 }}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: 10,
                    paddingBottom: 12,
                    borderBottom: '1px solid var(--border)',
                    marginBottom: 14,
                  }}
                >
                  <div>
                    <span style={{ fontWeight: 700, marginRight: 10 }}>{order.orderNumber}</span>
                    <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                      {new Date(order.createdAt).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <span className={statusClass(order.status)}>{order.status}</span>
                    <strong style={{ fontSize: 16 }}>
                      ₹{order.totalAmount.toLocaleString('en-IN')}
                    </strong>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {order.items.map((item, idx) => (
                    <div
                      key={idx}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        fontSize: 14,
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        {item.imageUrl && (
                          <img
                            src={item.imageUrl}
                            alt={item.name}
                            style={{ width: 42, height: 42, objectFit: 'cover', borderRadius: 8 }}
                          />
                        )}
                        <span>
                          {item.name} <span style={{ color: 'var(--text-muted)' }}>× {item.quantity}</span>
                        </span>
                      </div>
                      <span>₹{(item.price * item.quantity).toLocaleString('en-IN')}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </>
  );
}
