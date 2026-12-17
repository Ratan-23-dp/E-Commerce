import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, ClipboardList, Store, Users } from 'lucide-react';
import { adminApi } from '../api/axios';
import { useAuth } from '../context/AuthContext';
import AdminLayout from '../components/AdminLayout';

export default function AdminDashboard() {
  const { admin } = useAuth();
  const [data, setData] = useState({
    stats: { totalRevenue: 0, totalOrders: 0, activeProducts: 0, pendingOrders: 0 },
    recentOrders: [],
    inventoryAlerts: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminApi
      .get('/admin/stats')
      .then((res) => setData(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const todayLabel = new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <AdminLayout title="Dashboard">
      <div style={{ marginBottom: 20 }}>
        <h1 style={{ fontSize: 24, marginBottom: 2 }}>
          Good day, {admin?.name?.split(' ')[0] || 'Admin'}!
        </h1>
        <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>{todayLabel}</p>
      </div>

      {/* KPI Cards */}
      <section className="kpi-grid">
        <div className="card kpi-card">
          <div className="kpi-label">Total Revenue</div>
          <div className="kpi-value">
            ₹{data.stats.totalRevenue.toLocaleString('en-IN')}
          </div>
          <div style={{ fontSize: 12, color: 'var(--success-text)', marginTop: 4 }}>
            Active non-cancelled orders
          </div>
        </div>

        <div className="card kpi-card">
          <div className="kpi-label">Total Orders</div>
          <div className="kpi-value">{data.stats.totalOrders}</div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
            All customer orders
          </div>
        </div>

        <div className="card kpi-card">
          <div className="kpi-label">Active Products</div>
          <div className="kpi-value">{data.stats.activeProducts}</div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
            In store catalog
          </div>
        </div>

        <div className="card kpi-card">
          <div className="kpi-label">Pending Orders</div>
          <div className="kpi-value" style={{ color: 'var(--accent)' }}>
            {data.stats.pendingOrders}
          </div>
          <div style={{ fontSize: 12, color: 'var(--warning-text)', marginTop: 4 }}>
            Requires attention
          </div>
        </div>
      </section>

      {/* Quick Actions */}
      <section className="card" style={{ padding: 16, marginBottom: 20 }}>
        <div
          style={{
            fontSize: 11,
            fontWeight: 700,
            letterSpacing: '0.06em',
            color: 'var(--text-muted)',
            marginBottom: 10,
            textTransform: 'uppercase',
          }}
        >
          Quick Actions
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <Link to="/admin/products?new=1" className="btn btn-primary btn-sm">
            <Plus size={15} />
            Add Product
          </Link>
          <Link to="/admin/orders" className="btn btn-outline btn-sm">
            <ClipboardList size={15} />
            Manage Orders
          </Link>
          <Link to="/admin/customers" className="btn btn-outline btn-sm">
            <Users size={15} />
            View Customers
          </Link>
          <Link to="/" className="btn btn-outline btn-sm">
            <Store size={15} />
            Open Storefront
          </Link>
        </div>
      </section>

      {loading ? (
        <div className="card" style={{ padding: 40, textAlign: 'center' }}>
          Loading dashboard metrics...
        </div>
      ) : (
        <section className="dashboard-split">
          {/* Recent Orders */}
          <div className="card" style={{ overflow: 'hidden' }}>
            <div
              style={{
                padding: '16px 18px',
                borderBottom: '1px solid var(--border)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <h3>Recent Orders</h3>
              <Link to="/admin/orders" style={{ fontSize: 13, color: 'var(--accent)', fontWeight: 600 }}>
                View all
              </Link>
            </div>

            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Order</th>
                    <th>Customer</th>
                    <th>Amount</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {data.recentOrders.length === 0 ? (
                    <tr>
                      <td colSpan={4} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                        No orders yet
                      </td>
                    </tr>
                  ) : (
                    data.recentOrders.map((o) => (
                      <tr key={o._id}>
                        <td style={{ fontWeight: 600 }}>{o.orderNumber}</td>
                        <td>{o.customer?.name || 'Customer'}</td>
                        <td>₹{o.totalAmount.toLocaleString('en-IN')}</td>
                        <td>
                          <span className={`badge badge-${o.status.toLowerCase()}`}>
                            {o.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Inventory Alerts */}
          <div className="card" style={{ overflow: 'hidden' }}>
            <div
              style={{
                padding: '16px 18px',
                borderBottom: '1px solid var(--border)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <h3>Inventory Alerts</h3>
              <Link to="/admin/products" style={{ fontSize: 13, color: 'var(--accent)', fontWeight: 600 }}>
                Manage
              </Link>
            </div>

            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Stock</th>
                    <th>Level</th>
                  </tr>
                </thead>
                <tbody>
                  {data.inventoryAlerts.length === 0 ? (
                    <tr>
                      <td colSpan={3} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                        All products well stocked
                      </td>
                    </tr>
                  ) : (
                    data.inventoryAlerts.map((item) => (
                      <tr key={item._id}>
                        <td>
                          <div style={{ fontWeight: 500 }}>{item.name}</div>
                          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{item.sku}</div>
                        </td>
                        <td>{item.stock} left</td>
                        <td>
                          <span className={`badge badge-${item.level.toLowerCase()}`}>
                            {item.level}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}
    </AdminLayout>
  );
}
