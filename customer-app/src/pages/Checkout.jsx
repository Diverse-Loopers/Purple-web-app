import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useCart } from '../context/CartContext';
import api from '../lib/axios';
import toast from 'react-hot-toast';
import { FiMapPin, FiTag, FiTruck } from 'react-icons/fi';
import './Checkout.css';

export default function Checkout() {
  const { cart, cartTotal, clearCart } = useCart();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ address: '', notes: '', coupon_code: '' });
  const [couponApplied, setCouponApplied] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('dummy');
  const [showPayModal, setShowPayModal] = useState(false);
  const [pendingOrder, setPendingOrder] = useState(null);

  const DELIVERY_FEE = 20;
  const discount = couponApplied?.discount || 0;
  const total = cartTotal - discount + DELIVERY_FEE;

  const applyCoupon = async () => {
    if (!form.coupon_code) return;
    try {
      // We validate at order time; just show feedback
      toast.success('Coupon will be applied at checkout!');
      setCouponApplied({ code: form.coupon_code, discount: 0 });
    } catch { toast.error('Invalid coupon'); }
  };

  const handlePlaceOrder = async () => {
    if (!form.address.trim()) return toast.error('Please enter your delivery address');
    if (cart.length === 0) return toast.error('Your cart is empty');
    setLoading(true);
    try {
      const res = await api.post('/orders', {
        items: cart.map(i => ({ product_id: i.product_id, qty: i.qty })),
        delivery_address: form.address,
        notes: form.notes,
        coupon_code: form.coupon_code || undefined,
        payment_method: paymentMethod,
      });
      const placedOrder = res.data.order;

      if (paymentMethod === 'cod') {
        // COD: no payment needed, just confirm and navigate
        clearCart();
        toast.success('🎉 Order placed successfully! Pay on delivery.');
        navigate(`/order/${placedOrder.id}`);
      } else {
        // Online payment: show payment modal
        setPendingOrder(placedOrder);
        setShowPayModal(true);
      }
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to place order');
    } finally {
      setLoading(false);
    }
  };

  const handlePayment = async () => {
    if (!pendingOrder) return;
    setLoading(true);
    try {
      // Create dummy payment order
      const payRes = await api.post('/payments/create-order', { order_id: pendingOrder.id });
      // Verify (dummy: always succeeds)
      await api.post('/payments/verify', {
        razorpay_order_id: payRes.data.razorpay_order.id,
        razorpay_payment_id: `pay_dummy_${Date.now()}`,
        order_id: pendingOrder.id,
      });
      clearCart();
      toast.success('🎉 Order placed & payment successful!');
      navigate(`/order/${pendingOrder.id}`);
    } catch (err) {
      toast.error('Payment failed');
    } finally {
      setLoading(false);
      setShowPayModal(false);
    }
  };

  return (
    <div className="checkout-page page">
      <div className="container">
        <h1 className="page-heading">Checkout</h1>

        <div className="checkout-grid">
          {/* Left: Form */}
          <div className="checkout-form-section">
            <div className="checkout-card">
              <h3 className="checkout-card-title"><FiMapPin /> Delivery Address</h3>
              <div className="form-group">
                <label className="form-label">Full Address *</label>
                <textarea
                  className="form-input"
                  rows={3}
                  placeholder="House no, street, area, landmark..."
                  value={form.address}
                  onChange={e => setForm(f => ({ ...f, address: e.target.value }))}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Delivery Notes (optional)</label>
                <input
                  className="form-input"
                  placeholder="Special instructions for delivery agent..."
                  value={form.notes}
                  onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
                />
              </div>
            </div>

            <div className="checkout-card">
              <h3 className="checkout-card-title"><FiTag /> Coupon Code</h3>
              <div className="coupon-row">
                <input
                  className="form-input"
                  placeholder="Enter coupon code"
                  value={form.coupon_code}
                  onChange={e => setForm(f => ({ ...f, coupon_code: e.target.value.toUpperCase() }))}
                />
                <button className="btn btn-outline btn-sm" onClick={applyCoupon}>Apply</button>
              </div>
              {couponApplied && <p className="coupon-success">✅ Coupon {couponApplied.code} applied!</p>}
            </div>

            <div className="checkout-card">
              <h3 className="checkout-card-title"><FiTruck /> Payment Method</h3>
              {['dummy', 'cod'].map(m => (
                <label key={m} className="payment-option">
                  <input type="radio" name="payment" value={m}
                    checked={paymentMethod === m} onChange={() => setPaymentMethod(m)} />
                  <span>
                    {m === 'dummy' ? '💳 Online Payment (Razorpay)' : '💵 Cash on Delivery'}
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* Right: Summary */}
          <div className="order-summary">
            <div className="checkout-card">
              <h3 className="checkout-card-title">Order Summary</h3>
              <div className="summary-items">
                {cart.map(item => (
                  <div key={item.product_id} className="summary-item">
                    <span className="summary-item-name">{item.name} × {item.qty}</span>
                    <span>₹{(item.price * item.qty).toFixed(0)}</span>
                  </div>
                ))}
              </div>
              <div className="divider" />
              <div className="summary-totals">
                <div className="summary-row"><span>Subtotal</span><span>₹{cartTotal.toFixed(0)}</span></div>
                {discount > 0 && <div className="summary-row green-row"><span>Coupon Discount</span><span>-₹{discount}</span></div>}
                <div className="summary-row"><span>Delivery Fee</span><span>₹{DELIVERY_FEE}</span></div>
                <div className="summary-row total-row"><span>Total</span><span>₹{total.toFixed(0)}</span></div>
              </div>
              <button className="btn btn-primary btn-full btn-lg" onClick={handlePlaceOrder} disabled={loading}>
                {loading ? 'Placing Order...' : `Place Order ₹${total.toFixed(0)} →`}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Payment Modal */}
      {showPayModal && (
        <div className="modal-overlay" onClick={() => setShowPayModal(false)}>
          <motion.div className="payment-modal" onClick={e => e.stopPropagation()}
            initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
            <h2>💳 Complete Payment</h2>
            <p className="modal-amount">Total: <strong>₹{total.toFixed(0)}</strong></p>
            <div className="modal-pay-options">
              {['UPI', 'Card', 'Net Banking', 'Wallet'].map(opt => (
                <button key={opt} className="pay-option-btn" onClick={handlePayment}>
                  {opt}
                </button>
              ))}
            </div>
            <p className="modal-note">🔒 This is a demo payment — all options auto-succeed.</p>
            <button className="btn btn-primary btn-full" onClick={handlePayment} disabled={loading}>
              {loading ? 'Processing...' : 'Pay Now →'}
            </button>
            <button className="modal-cancel" onClick={() => setShowPayModal(false)}>Cancel</button>
          </motion.div>
        </div>
      )}
    </div>
  );
}
