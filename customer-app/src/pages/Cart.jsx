import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { FiPlus, FiMinus, FiTrash2, FiShoppingBag } from 'react-icons/fi';
import './Cart.css';

export default function Cart() {
  const { cart, updateQty, removeFromCart, clearCart, cartTotal } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const DELIVERY = 20;
  const total = cartTotal + DELIVERY;

  if (cart.length === 0) return (
    <div className="cart-page page">
      <div className="container">
        <div className="empty-state">
          <FiShoppingBag size={52} className="empty-icon" />
          <h3>Your cart is empty</h3>
          <p>Add some items from our store</p>
          <button className="btn btn-primary" onClick={() => navigate('/products')}>Browse Products</button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="cart-page page">
      <div className="container">
        <div className="cart-page-header">
          <h1 className="page-heading">My Cart</h1>
          <button className="clear-cart-btn" onClick={clearCart}>Clear All</button>
        </div>

        <div className="cart-page-grid">
          <div className="cart-page-items">
            {cart.map(item => (
              <motion.div key={item.product_id} className="cart-page-item" layout
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <div className="cpi-img">
                  {item.image_url ? <img src={item.image_url} alt={item.name} /> : '🌿'}
                </div>
                <div className="cpi-info">
                  <p className="cpi-name">{item.name}</p>
                  <p className="cpi-price">₹{item.price}</p>
                </div>
                <div className="cpi-controls">
                  <div className="cpi-qty">
                    <button onClick={() => item.qty === 1 ? removeFromCart(item.product_id) : updateQty(item.product_id, item.qty - 1)}>
                      <FiMinus size={12} />
                    </button>
                    <span>{item.qty}</span>
                    <button onClick={() => updateQty(item.product_id, item.qty + 1)}>
                      <FiPlus size={12} />
                    </button>
                  </div>
                  <p className="cpi-total">₹{(item.price * item.qty).toFixed(0)}</p>
                  <button className="cpi-delete" onClick={() => removeFromCart(item.product_id)}>
                    <FiTrash2 size={14} />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>

          <div className="cart-page-summary card card-body">
            <h3 className="summary-heading">Price Details</h3>
            <div className="summary-rows">
              <div className="summary-row"><span>Subtotal ({cart.reduce((s,i)=>s+i.qty,0)} items)</span><span>₹{cartTotal.toFixed(0)}</span></div>
              <div className="summary-row"><span>Delivery Fee</span><span>₹{DELIVERY}</span></div>
              <div className="divider" />
              <div className="summary-row total-row"><span>Total Amount</span><span>₹{total.toFixed(0)}</span></div>
            </div>
            <button className="btn btn-primary btn-full btn-lg" onClick={() => navigate('/checkout')}>
              Proceed to Checkout →
            </button>
            <p className="savings-note">🎉 You'll save more with coupons at checkout!</p>
          </div>
        </div>
      </div>
    </div>
  );
}
