import { motion } from 'framer-motion';
import { useCart } from '../context/CartContext';
import { FiPlus, FiMinus, FiShoppingCart } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import './ProductCard.css';

export default function ProductCard({ product }) {
  const { cart, addToCart, updateQty, removeFromCart } = useCart();
  const cartItem = cart.find((i) => i.product_id === product.id);
  const discount = product.mrp ? Math.round(((product.mrp - product.price) / product.mrp) * 100) : null;

  return (
    <motion.div
      className="product-card"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4, boxShadow: '0 8px 24px rgba(0,0,0,0.12)' }}
      transition={{ duration: 0.2 }}
    >
      <Link to={`/product/${product.id}`} className="product-card-img-wrap">
        {product.image_url ? (
          <img src={product.image_url} alt={product.name} className="product-card-img" loading="lazy" />
        ) : (
          <div className="product-card-img-placeholder">🌿</div>
        )}
        {discount && <span className="discount-tag">{discount}% OFF</span>}
        {product.stock === 0 && <div className="out-of-stock-overlay">Out of Stock</div>}
      </Link>

      <div className="product-card-body">
        <Link to={`/product/${product.id}`}>
          <p className="product-name">{product.name}</p>
          <p className="product-unit">{product.unit}</p>
        </Link>

        <div className="product-price-row">
          <div>
            <span className="product-price">₹{product.price}</span>
            {product.mrp && product.mrp > product.price && (
              <span className="product-mrp">₹{product.mrp}</span>
            )}
          </div>

          {/* Cart Controls */}
          {cartItem ? (
            <div className="qty-controls">
              <button
                className="qty-btn"
                onClick={() => cartItem.qty === 1 ? removeFromCart(product.id) : updateQty(product.id, cartItem.qty - 1)}
              >
                <FiMinus size={12} />
              </button>
              <span className="qty-count">{cartItem.qty}</span>
              <button className="qty-btn qty-btn-add" onClick={() => updateQty(product.id, cartItem.qty + 1)}>
                <FiPlus size={12} />
              </button>
            </div>
          ) : (
            <button
              className="add-btn"
              onClick={() => addToCart(product)}
              disabled={product.stock === 0}
            >
              <FiShoppingCart size={13} /> ADD
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
}
