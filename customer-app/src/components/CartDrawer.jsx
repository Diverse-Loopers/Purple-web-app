import { motion, AnimatePresence } from 'framer-motion';
import { useCart } from '../context/CartContext';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FiX, FiPlus, FiMinus, FiTrash2, FiShoppingBag } from 'react-icons/fi';
import './CartDrawer.css';

export default function CartDrawer({ open, onClose }) {
  const { cart, updateQty, removeFromCart, clearCart, cartTotal, cartCount } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleCheckout = () => {
    onClose();
    if (!user) navigate('/auth');
    else navigate('/checkout');
  };

  const DELIVERY_FEE = 20;
  const total = cartTotal + DELIVERY_FEE;

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            className="cart-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          {/* Drawer */}
          <motion.div
            className="cart-drawer"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          >
            {/* Header */}
            <div className="cart-header">
              <div>
                <h2 className="cart-title">My Cart</h2>
                <p className="cart-subtitle">{cartCount} item{cartCount !== 1 ? 's' : ''}</p>
              </div>
              <button className="cart-close" onClick={onClose}><FiX size={20} /></button>
            </div>

            {/* Items */}
            <div className="cart-items">
              {cart.length === 0 ? (
                <div className="cart-empty">
                  <FiShoppingBag size={48} />
                  <h3>Your cart is empty</h3>
                  <p>Add some items to get started!</p>
                  <button className="btn btn-primary btn-sm" onClick={onClose}>Browse Products</button>
                </div>
              ) : (
                cart.map((item) => (
                  <motion.div
                    key={item.product_id}
                    className="cart-item"
                    layout
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                  >
                    <div className="cart-item-img">
                      {item.image_url ? <img src={item.image_url} alt={item.name} /> : <span>🌿</span>}
                    </div>
                    <div className="cart-item-info">
                      <p className="cart-item-name">{item.name}</p>
                      <p className="cart-item-price">₹{item.price} × {item.qty}</p>
                    </div>
                    <div className="cart-item-controls">
                      <div className="qty-controls">
                        <button className="qty-btn" onClick={() => item.qty === 1 ? removeFromCart(item.product_id) : updateQty(item.product_id, item.qty - 1)}>
                          <FiMinus size={12} />
                        </button>
                        <span className="qty-count">{item.qty}</span>
                        <button className="qty-btn qty-btn-add" onClick={() => updateQty(item.product_id, item.qty + 1)}>
                          <FiPlus size={12} />
                        </button>
                      </div>
                      <span className="cart-item-total">₹{(item.price * item.qty).toFixed(0)}</span>
                      <button className="cart-remove" onClick={() => removeFromCart(item.product_id)}>
                        <FiTrash2 size={14} />
                      </button>
                    </div>
                  </motion.div>
                ))
              )}
            </div>

            {/* Footer */}
            {cart.length > 0 && (
              <div className="cart-footer">
                <div className="cart-summary">
                  <div className="summary-row">
                    <span>Subtotal</span><span>₹{cartTotal.toFixed(0)}</span>
                  </div>
                  <div className="summary-row">
                    <span>Delivery fee</span><span>₹{DELIVERY_FEE}</span>
                  </div>
                  <div className="summary-row total-row">
                    <span>Total</span><span>₹{total.toFixed(0)}</span>
                  </div>
                </div>
                <button className="btn btn-primary btn-full btn-lg" onClick={handleCheckout}>
                  Proceed to Checkout →
                </button>
                <button className="clear-cart" onClick={clearCart}>Clear cart</button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
