import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  Store,
  LogOut,
  Plus,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AdminLayout({ title, children }) {
  const { admin, logoutAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logoutAdmin();
    navigate('/admin/login');
  };

  const initials = admin?.name
    ? admin.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : 'AD';

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div>
          <div style={{ padding: '4px 8px 14px', borderBottom: '1px solid var(--border)' }}>
            <Link to="/admin/dashboard" className="brand">
              <span className="brand-mark">C</span>
              <span>EazyCart</span>
            </Link>
            <div style={{ marginTop: 10, display: 'flex', alignItems: 'center', gap: 10 }}>
              <div
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: '50%',
                  background: 'var(--accent-soft)',
                  color: 'var(--accent)',
                  display: 'grid',
                  placeItems: 'center',
                  fontWeight: 700,
                  fontSize: 13,
                }}
              >
                {initials}
              </div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{admin?.name || 'Admin'}</div>
                <span
                  style={{
                    fontSize: 10,
                    fontWeight: 700,
                    color: 'var(--accent)',
                    letterSpacing: '0.06em',
                  }}
                >
                  ADMIN
                </span>
              </div>
            </div>
          </div>

          <div className="sidebar-section-label">Overview</div>
          <NavLink
            to="/admin/dashboard"
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
          >
            <LayoutDashboard size={17} />
            Dashboard
          </NavLink>

          <div className="sidebar-section-label">Catalog</div>
          <NavLink
            to="/admin/products"
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
          >
            <Package size={17} />
            Products
          </NavLink>

          <div className="sidebar-section-label">Commerce</div>
          <NavLink
            to="/admin/orders"
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
          >
            <ShoppingCart size={17} />
            Orders
          </NavLink>
          <NavLink
            to="/admin/customers"
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
          >
            <Users size={17} />
            Customers
          </NavLink>

          <div className="sidebar-section-label">Storefront</div>
          <Link to="/" className="sidebar-link">
            <Store size={17} />
            View Customer Shop
          </Link>
        </div>

        <button
          onClick={handleLogout}
          className="btn btn-outline"
          style={{ width: '100%', justifyContent: 'flex-start', marginTop: 18 }}
        >
          <LogOut size={16} />
          Logout Admin
        </button>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <div style={{ fontSize: 14, color: 'var(--text-muted)' }}>
            Admin <span style={{ margin: '0 6px' }}>/</span>
            <strong style={{ color: 'var(--text)' }}>{title}</strong>
          </div>

          <Link to="/admin/products?new=1" className="btn btn-primary btn-sm">
            <Plus size={15} />
            Quick Add Product
          </Link>
        </header>

        <main className="admin-content">{children}</main>
      </div>
    </div>
  );
}
