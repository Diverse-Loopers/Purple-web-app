import { useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import api from '../lib/axios';
import toast from 'react-hot-toast';

export default function OTPVerify() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [otp, setOtp] = useState(['', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const inputs = useRef([]);

  const handleChange = (val, idx) => {
    if (!/^\d*$/.test(val)) return;
    const next = [...otp];
    next[idx] = val.slice(-1);
    setOtp(next);
    setError('');
    if (val && idx < 3) inputs.current[idx + 1]?.focus();
  };

  const handleKeyDown = (e, idx) => {
    if (e.key === 'Backspace' && !otp[idx] && idx > 0) {
      inputs.current[idx - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    const paste = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 4);
    if (paste.length === 4) {
      setOtp(paste.split(''));
      inputs.current[3]?.focus();
    }
  };

  const handleSubmit = async () => {
    const code = otp.join('');
    if (code.length !== 4) return setError('Please enter the complete 4-digit OTP');

    setLoading(true);
    setError('');
    try {
      await api.post(`/otp/verify/${id}`, { otp: code });
      // Mark as delivered
      await api.patch(`/orders/${id}/status`, { status: 'delivered' });
      setSuccess(true);
      toast.success('🎉 Delivery completed!');
      setTimeout(() => navigate('/'), 2500);
    } catch (err) {
      setError(err?.response?.data?.error || 'Invalid OTP. Please try again.');
      setOtp(['', '', '', '']);
      inputs.current[0]?.focus();
    } finally {
      setLoading(false);
    }
  };

  if (success) return (
    <div style={{
      minHeight: '100vh', display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center', padding: 24, textAlign: 'center',
    }}>
      <motion.div
        initial={{ scale: 0 }} animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 200, damping: 12 }}
      >
        <div style={{ fontSize: 80, marginBottom: 16 }}>🎉</div>
        <h2 style={{ fontSize: 24, fontWeight: 800, color: '#0C831F' }}>Delivery Complete!</h2>
        <p style={{ color: '#6B7280', marginTop: 8 }}>Great job! Earnings have been recorded.</p>
      </motion.div>
    </div>
  );

  return (
    <div>
      <div className="agent-header">
        <button onClick={() => navigate(-1)} style={{ background: 'none', border: 'none', fontSize: 22, cursor: 'pointer', padding: '0 8px 0 0' }}>
          ←
        </button>
        <div>
          <div className="agent-header-title">🔐 OTP Verification</div>
          <div className="agent-header-sub">Order #{id.slice(-8).toUpperCase()}</div>
        </div>
      </div>

      <div className="agent-page" style={{ textAlign: 'center' }}>
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}>
          {/* Icon */}
          <div style={{
            width: 90, height: 90, borderRadius: '50%',
            background: 'linear-gradient(135deg, #F8C800, #0C831F)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 40, margin: '24px auto 20px',
            boxShadow: '0 8px 32px rgba(248,200,0,0.35)',
          }}>🔐</div>

          <h2 style={{ fontSize: 22, fontWeight: 800, marginBottom: 8 }}>Enter Delivery OTP</h2>
          <p style={{ color: '#6B7280', fontSize: 14, marginBottom: 32, lineHeight: 1.6 }}>
            Ask the customer for their 4-digit OTP.<br />
            Enter it below to confirm delivery.
          </p>

          {/* OTP Inputs */}
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', marginBottom: 24 }} onPaste={handlePaste}>
            {otp.map((digit, i) => (
              <motion.input
                key={i}
                ref={el => inputs.current[i] = el}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={e => handleChange(e.target.value, i)}
                onKeyDown={e => handleKeyDown(e, i)}
                animate={{ scale: digit ? [1, 1.12, 1] : 1 }}
                transition={{ duration: 0.15 }}
                style={{
                  width: 64, height: 64, textAlign: 'center',
                  fontSize: 28, fontWeight: 800, letterSpacing: 0,
                  border: `2px solid ${digit ? '#0C831F' : '#E5E7EB'}`,
                  borderRadius: 14, outline: 'none',
                  background: digit ? '#dcfce7' : '#fff',
                  color: '#1e1e1e', transition: 'all 0.15s',
                  boxShadow: digit ? '0 4px 16px rgba(12,131,31,0.2)' : 'none',
                }}
              />
            ))}
          </div>

          {/* Error */}
          {error && (
            <motion.div
              initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }}
              style={{
                background: '#fee2e2', color: '#dc2626', borderRadius: 10,
                padding: '10px 16px', fontSize: 13, fontWeight: 600,
                marginBottom: 20, textAlign: 'left',
              }}
            >
              ⚠️ {error}
            </motion.div>
          )}

          {/* Submit */}
          <button
            className="btn btn-full btn-lg"
            style={{
              background: '#0C831F', color: '#fff', borderRadius: 14,
              boxShadow: '0 8px 24px rgba(12,131,31,0.3)',
            }}
            onClick={handleSubmit}
            disabled={loading || otp.some(d => !d)}
          >
            {loading ? (
              <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div className="spinner" style={{ width: 18, height: 18, borderWidth: 2, borderTopColor: '#fff', borderColor: 'rgba(255,255,255,0.3)' }} />
                Verifying...
              </span>
            ) : '✅ Verify & Complete Delivery'}
          </button>

          <p style={{ marginTop: 20, fontSize: 12, color: '#9CA3AF' }}>
            The OTP is shown on the customer's<br />
            order tracking page in their app.
          </p>
        </motion.div>
      </div>
    </div>
  );
}
