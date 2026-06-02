import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import api from '../lib/axios';
import { useCart } from '../context/CartContext';
import { FiArrowLeft, FiPlus, FiMinus, FiShoppingCart } from 'react-icons/fi';
import './ProductDetail.css';

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { cart, addToCart, updateQty, removeFromCart } = useCart();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);

  const cartItem = cart.find(i => i.product_id === id);
  const discount = product?.mrp ? Math.round(((product.mrp - product.price) / product.mrp) * 100) : null;

  useEffect(() => {
    api.get(`/products/${id}`)
      .then(r => setProduct(r.data.product))
      .catch(() => navigate('/products'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return (
    <div className="container page"><div className="skeleton" style={{ height: 400, borderRadius: 16 }} /></div>
  );

  if (!product) return null;

  return (
    <div className="product-detail-page page">
      <div className="container">
        <button className="back-btn" onClick={() => navigate(-1)}>
          <FiArrowLeft size={18} /> Back
        </button>

        <div className="product-detail-grid">
          {/* Image */}
          <motion.div className="detail-img-wrap"
            initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
            {product.image_url
              ? <img src={product.image_url} alt={product.name} className="detail-img" />
              : <div className="detail-img-placeholder">🌿</div>
            }
            {discount && <span className="detail-discount-tag">{discount}% OFF</span>}
          </motion.div>

          {/* Info */}
          <motion.div className="detail-info"
            initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
            {product.categories && (
              <span className="tag tag-green">{product.categories.icon} {product.categories.name}</span>
            )}
            <h1 className="detail-name">{product.name}</h1>
            <p className="detail-unit">{product.unit}</p>

            {product.description && (
              <p className="detail-desc">{product.description}</p>
            )}

            <div className="detail-price-row">
              <span className="detail-price">₹{product.price}</span>
              {product.mrp && product.mrp > product.price && (
                <span className="detail-mrp">MRP ₹{product.mrp}</span>
              )}
              {discount && <span className="tag tag-green">{discount}% OFF</span>}
            </div>

            <div className="detail-stock">
              <span className={product.stock > 0 ? 'in-stock' : 'no-stock'}>
                {product.stock > 0 ? `✓ In Stock (${product.stock} left)` : '✗ Out of Stock'}
              </span>
            </div>

            {/* Add to Cart */}
            {cartItem ? (
              <div className="detail-qty-row">
                <div className="detail-qty-controls">
                  <button className="detail-qty-btn"
                    onClick={() => cartItem.qty === 1 ? removeFromCart(id) : updateQty(id, cartItem.qty - 1)}>
                    <FiMinus />
                  </button>
                  <span className="detail-qty">{cartItem.qty}</span>
                  <button className="detail-qty-btn detail-qty-add" onClick={() => updateQty(id, cartItem.qty + 1)}>
                    <FiPlus />
                  </button>
                </div>
                <button className="btn btn-primary btn-lg" onClick={() => navigate('/cart')}>
                  <FiShoppingCart /> Go to Cart
                </button>
              </div>
            ) : (
              <div className="detail-qty-row">
                <div className="detail-qty-controls">
                  <button className="detail-qty-btn" onClick={() => setQty(q => Math.max(1, q - 1))}>
                    <FiMinus />
                  </button>
                  <span className="detail-qty">{qty}</span>
                  <button className="detail-qty-btn detail-qty-add" onClick={() => setQty(q => q + 1)}>
                    <FiPlus />
                  </button>
                </div>
                <button
                  className="btn btn-primary btn-lg"
                  onClick={() => { [...Array(qty)].forEach(() => addToCart(product)); }}
                  disabled={product.stock === 0}
                >
                  <FiShoppingCart /> Add to Cart
                </button>
              </div>
            )}

            <div className="delivery-info-box">
              <div className="delivery-row"><span>⚡</span><span><strong>10 min</strong> express delivery</span></div>
              <div className="delivery-row"><span>✅</span><span>100% authentic product</span></div>
              <div className="delivery-row"><span>🔒</span><span>Secure payment options</span></div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
