import { Link } from 'react-router-dom';
import { ShoppingCart } from 'lucide-react';

export default function ProductCard({ product, onAddToCart, addingId }) {
  const outOfStock = product.stock <= 0;
  const lowStock = product.stock > 0 && product.stock <= 5;

  return (
    <div className="card product-card">
      <Link to={`/product/${product._id}`} className="product-img-wrap">
        <img src={product.imageUrl} alt={product.name} loading="lazy" />
        {outOfStock && (
          <span
            className="badge badge-low"
            style={{ position: 'absolute', top: 10, left: 10 }}
          >
            Out of Stock
          </span>
        )}
        {lowStock && (
          <span
            className="badge badge-medium"
            style={{ position: 'absolute', top: 10, left: 10 }}
          >
            Only {product.stock} left
          </span>
        )}
      </Link>

      <div className="product-body">
        <div className="product-category">{product.category}</div>
        <Link to={`/product/${product._id}`} className="product-title">
          {product.name}
        </Link>
        <p className="product-desc">{product.description}</p>

        <div className="product-footer">
          <span className="price">₹{product.price.toLocaleString('en-IN')}</span>
          <button
            className="btn btn-primary btn-sm"
            disabled={outOfStock || addingId === product._id}
            onClick={() => onAddToCart(product._id)}
          >
            <ShoppingCart size={14} />
            {outOfStock ? 'Sold Out' : addingId === product._id ? 'Adding...' : 'Add'}
          </button>
        </div>
      </div>
    </div>
  );
}
