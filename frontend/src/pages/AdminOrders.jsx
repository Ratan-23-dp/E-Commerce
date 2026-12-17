import { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { adminApi } from '../api/axios';
import AdminLayout from '../components/AdminLayout';

const STATUSES = ['All', 'Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);

  const loadOrders = async () => {
    setLoading(true);
    try {
      const { data } = await adminApi.get('/orders', {
        params: statusFilter !== 'All' ? { status: statusFilter } : {},
      });
      setOrders(data.orders || []);
    } catch {
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, [statusFilter]);

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      await adminApi.patch(`/orders/${orderId}/status`, { status: newStatus });
      await loadOrders();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update status');
    }
  };

  const handleDeleteOrder = async (orderId, orderNumber) => {
    if (!window.confirm(`Delete order ${orderNumber}?`)) return;
    try {
      await adminApi.delete(`/orders/${orderId}`);
      await loadOrders();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete order');
    }
  };

  return (
    <AdminLayout title="Orders">
      <div style={{ marginBottom: 18 }}>
        <h1 style={{ fontSize: 24 }}>Order Management</h1>
        <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
          Review customer orders and update fulfillment statuses.
        </p>
      </div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
        {STATUSES.map((s) => (
          <button
            key={s}
            className={`btn btn-sm ${statusFilter === s ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setStatusFilter(s)}
          >
            {s}
          </button>
        ))}
      </div>

      <div className="card table-wrap">
        <table>
          <thead>
            <tr>
              <th>Order</th>
              <th>Customer</th>
              <th>Items</th>
              <th>Total</th>
              <th>Status</th>
              <th>Update Status</th>
              <th style={{ textAlign: 'right' }}>Delete</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={7} style={{ textAlign: 'center', padding: 32 }}>
                  Loading orders...
                </td>
              </tr>
            ) : orders.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>
                  No orders in this status
                </td>
              </tr>
            ) : (
              orders.map((order) => (
                <tr key={order._id}>
                  <td>
                    <div style={{ fontWeight: 700 }}>{order.orderNumber}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      {new Date(order.createdAt).toLocaleDateString('en-IN')}
                    </div>
                  </td>
                  <td>
                    <div style={{ fontWeight: 500 }}>{order.customer?.name || 'Customer'}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      {order.customer?.email}
                    </div>
                  </td>
                  <td>
                    {order.items.map((item, idx) => (
                      <div key={idx} style={{ fontSize: 13 }}>
                        {item.name} × {item.quantity}
                      </div>
                    ))}
                  </td>
                  <td style={{ fontWeight: 700 }}>
                    ₹{order.totalAmount.toLocaleString('en-IN')}
                  </td>
                  <td>
                    <span className={`badge badge-${order.status.toLowerCase()}`}>
                      {order.status}
                    </span>
                  </td>
                  <td>
                    <select
                      className="form-select"
                      style={{ padding: '6px 10px', fontSize: 13, minWidth: 135 }}
                      value={order.status}
                      onChange={(e) => handleStatusChange(order._id, e.target.value)}
                    >
                      {STATUSES.filter((s) => s !== 'All').map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <button
                      className="btn btn-danger btn-sm"
                      onClick={() => handleDeleteOrder(order._id, order.orderNumber)}
                      title="Delete order"
                    >
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </AdminLayout>
  );
}
