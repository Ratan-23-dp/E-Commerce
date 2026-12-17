import { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { adminApi } from '../api/axios';
import AdminLayout from '../components/AdminLayout';

export default function AdminCustomers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadCustomers = async () => {
    setLoading(true);
    try {
      const { data } = await adminApi.get('/admin/customers');
      setCustomers(data.customers || []);
    } catch {
      setCustomers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCustomers();
  }, []);

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Remove customer "${name}"?`)) return;
    try {
      await adminApi.delete(`/admin/customers/${id}`);
      await loadCustomers();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to remove customer');
    }
  };

  return (
    <AdminLayout title="Customers">
      <div style={{ marginBottom: 18 }}>
        <h1 style={{ fontSize: 24 }}>Customers</h1>
        <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
          Registered customer accounts and purchase history summary.
        </p>
      </div>

      <div className="card table-wrap">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Orders</th>
              <th>Total Spent</th>
              <th>Joined</th>
              <th style={{ textAlign: 'right' }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', padding: 32 }}>
                  Loading customers...
                </td>
              </tr>
            ) : customers.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>
                  No registered customers yet
                </td>
              </tr>
            ) : (
              customers.map((c) => (
                <tr key={c._id}>
                  <td style={{ fontWeight: 600 }}>{c.name}</td>
                  <td>{c.email}</td>
                  <td>{c.orderCount}</td>
                  <td style={{ fontWeight: 600 }}>₹{c.totalSpent.toLocaleString('en-IN')}</td>
                  <td>{new Date(c.createdAt).toLocaleDateString('en-IN')}</td>
                  <td style={{ textAlign: 'right' }}>
                    <button
                      className="btn btn-danger btn-sm"
                      onClick={() => handleDelete(c._id, c.name)}
                      title="Remove customer"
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
