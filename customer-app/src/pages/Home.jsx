import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import api from '../lib/axios';
import ProductCard from '../components/ProductCard';
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import './Home.css';

export default function Home() {
  const [banners, setBanners] = useState([]);
  const [categories, setCategories] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [bannerIdx, setBannerIdx] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/products/banners/active'),
      api.get('/products/categories/all'),
      api.get('/products?featured=true&limit=8'),
      api.get('/products?limit=20'),
    ]).then(([b, c, f, p]) => {
      setBanners(b.data.banners || []);
      setCategories(c.data.categories || []);
      setFeatured(f.data.products || []);
      setAllProducts(p.data.products || []);
    }).finally(() => setLoading(false));
  }, []);

  // Banner auto-rotate
  useEffect(() => {
    if (banners.length <= 1) return;
    const t = setInterval(() => setBannerIdx((i) => (i + 1) % banners.length), 4000);
    return () => clearInterval(t);
  }, [banners.length]);

  const defaultBanners = [
    { id: '1', title: 'Fresh Pan delivered in 10 mins!', gradient: 'linear-gradient(135deg, #F8C800 0%, #0C831F 100%)' },
    { id: '2', title: 'Premium Gutkha & Cigarettes', gradient: 'linear-gradient(135deg, #0C831F 0%, #064d12 100%)' },
    { id: '3', title: 'Free delivery on orders above ₹199', gradient: 'linear-gradient(135deg, #1E1E1E 0%, #3d3d3d 100%)' },
  ];

  const displayBanners = banners.length > 0 ? banners : defaultBanners;

  return (
    <div className="home-page">
      <div className="container">

        {/* ── Banner Carousel ── */}
        <div className="banner-section">
          <div className="banner-carousel">
            {displayBanners.map((b, i) => (
              <motion.div
                key={b.id}
                className="banner-slide"
                style={{ background: b.gradient || undefined }}
                animate={{ opacity: i === bannerIdx ? 1 : 0, x: `${(i - bannerIdx) * 100}%` }}
                transition={{ duration: 0.5 }}
              >
                {b.image_url
                  ? <img src={b.image_url} alt={b.title} className="banner-img" />
                  : (
                    <div className="banner-content">
                      <h2>{b.title}</h2>
                      <Link to="/products" className="btn btn-primary btn-sm">Shop Now →</Link>
                    </div>
                  )
                }
              </motion.div>
            ))}

            {/* Arrow Controls */}
            <button className="banner-arrow banner-prev"
              onClick={() => setBannerIdx((i) => (i - 1 + displayBanners.length) % displayBanners.length)}>
              <FiChevronLeft size={20} />
            </button>
            <button className="banner-arrow banner-next"
              onClick={() => setBannerIdx((i) => (i + 1) % displayBanners.length)}>
              <FiChevronRight size={20} />
            </button>

            {/* Dots */}
            <div className="banner-dots">
              {displayBanners.map((_, i) => (
                <button key={i} className={`banner-dot ${i === bannerIdx ? 'active' : ''}`}
                  onClick={() => setBannerIdx(i)} />
              ))}
            </div>
          </div>
        </div>

        {/* ── Categories ── */}
        <section className="home-section">
          <h2 className="section-title">🛍️ Shop by Category</h2>
          {loading ? (
            <div className="categories-grid">
              {[...Array(6)].map((_, i) => <div key={i} className="skeleton cat-skeleton" />)}
            </div>
          ) : (
            <div className="categories-grid">
              {categories.map((cat, i) => (
                <motion.div key={cat.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <Link to={`/products?category=${cat.id}`} className="cat-card">
                    <span className="cat-icon">{cat.icon || '🌿'}</span>
                    <span className="cat-name">{cat.name}</span>
                  </Link>
                </motion.div>
              ))}
            </div>
          )}
        </section>

        {/* ── Featured Products ── */}
        {(featured.length > 0 || loading) && (
          <section className="home-section">
            <div className="section-header">
              <h2 className="section-title">⭐ Featured Items</h2>
              <Link to="/products" className="view-all">View All →</Link>
            </div>
            {loading ? (
              <div className="products-grid">
                {[...Array(4)].map((_, i) => <div key={i} className="skeleton product-skeleton" />)}
              </div>
            ) : (
              <div className="products-grid">
                {featured.slice(0, 8).map((p) => <ProductCard key={p.id} product={p} />)}
              </div>
            )}
          </section>
        )}

        {/* ── All Products ── */}
        <section className="home-section">
          <div className="section-header">
            <h2 className="section-title">🌿 All Products</h2>
            <Link to="/products" className="view-all">Browse All →</Link>
          </div>
          {loading ? (
            <div className="products-grid">
              {[...Array(8)].map((_, i) => <div key={i} className="skeleton product-skeleton" />)}
            </div>
          ) : allProducts.length === 0 ? (
            <div className="empty-state">
              <span className="icon">🌿</span>
              <h3>No products yet</h3>
              <p>Products will appear here once added by the admin.</p>
            </div>
          ) : (
            <div className="products-grid">
              {allProducts.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          )}
        </section>

        {/* ── Why Us ── */}
        <section className="why-us-section">
          {[
            { icon: '⚡', title: '10-Min Delivery', desc: 'Fastest delivery in your area' },
            { icon: '✅', title: 'Quality Assured', desc: 'Only genuine products' },
            { icon: '💰', title: 'Best Prices', desc: 'Lowest prices guaranteed' },
            { icon: '🔒', title: 'Secure Payments', desc: 'Safe & encrypted checkout' },
          ].map((item, i) => (
            <motion.div key={i} className="why-card"
              initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
              <span className="why-icon">{item.icon}</span>
              <div>
                <h4 className="why-title">{item.title}</h4>
                <p className="why-desc">{item.desc}</p>
              </div>
            </motion.div>
          ))}
        </section>

      </div>
    </div>
  );
}
