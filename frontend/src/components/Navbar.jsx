import { Link, NavLink, useNavigate } from 'react-router-dom';
import { ShoppingBag, Package, LogOut, ShieldCheck, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { customer, logoutCustomer, cartCount } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logoutCustomer();
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand">
          <span className="brand-mark">C</span>
          <span>EazyCart</span>
        </Link>

        <nav className="nav-links">
          <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            Shop
          </NavLink>

          {customer ? (
            <>
              <NavLink
                to="/cart"
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                <ShoppingBag size={16} />
                Cart
                {cartCount > 0 && <span className="cart-pill">{cartCount}</span>}
              </NavLink>

              <NavLink
                to="/orders"
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                <Package size={16} />
                My Orders
              </NavLink>

              <span className="nav-link" style={{ color: 'var(--text)', cursor: 'default' }}>
                <User size={15} />
                {customer.name.split(' ')[0]}
              </span>

              <button onClick={handleLogout} className="btn btn-outline btn-sm">
                <LogOut size={14} />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-outline btn-sm">
                Customer Login
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                Sign Up
              </Link>
            </>
          )}

          <Link
            to="/admin/login"
            className="nav-link"
            style={{ color: 'var(--accent)', fontWeight: 600 }}
            title="Separate Admin Portal"
          >
            <ShieldCheck size={16} />
            Admin Portal
          </Link>
        </nav>
      </div>
    </header>
  );
}
