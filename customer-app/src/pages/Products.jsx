import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../lib/axios';
import ProductCard from '../components/ProductCard';
import { FiSearch, FiFilter } from 'react-icons/fi';
import './Products.css';

export default function Products() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [searchParams, setSearchParams] = useSearchParams();
  const activeCategory = searchParams.get('category') || '';

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (activeCategory) params.set('category_id', activeCategory);
      if (search) params.set('search', search);
      params.set('limit', '60');
      const res = await api.get(`/products?${params}`);
      setProducts(res.data.products || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    api.get('/products/categories/all').then(r => setCategories(r.data.categories || []));
  }, []);

  useEffect(() => { fetchProducts(); }, [activeCategory, search]);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchProducts();
  };

  return (
    <div className="products-page page">
      <div className="container">
        {/* Search bar */}
        <form className="search-bar" onSubmit={handleSearch}>
          <FiSearch className="search-icon" size={18} />
          <input
            className="search-input"
            placeholder="Search for pan, gutkha, cigarettes..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && <button type="button" className="search-clear" onClick={() => setSearch('')}>✕</button>}
        </form>

        {/* Category Filters */}
        <div className="category-pills">
          <button
            className={`cat-pill ${!activeCategory ? 'active' : ''}`}
            onClick={() => setSearchParams({})}
          >All</button>
          {categories.map(cat => (
            <button
              key={cat.id}
              className={`cat-pill ${activeCategory === cat.id ? 'active' : ''}`}
              onClick={() => setSearchParams({ category: cat.id })}
            >
              {cat.icon} {cat.name}
            </button>
          ))}
        </div>

        {/* Results count */}
        {!loading && (
          <p className="results-count">
            {products.length} product{products.length !== 1 ? 's' : ''} found
            {activeCategory && ` in ${categories.find(c => c.id === activeCategory)?.name}`}
          </p>
        )}

        {/* Product Grid */}
        {loading ? (
          <div className="products-grid">
            {[...Array(12)].map((_, i) => <div key={i} className="skeleton" style={{ height: '240px', borderRadius: '12px' }} />)}
          </div>
        ) : products.length === 0 ? (
          <div className="empty-state">
            <span className="icon">🔍</span>
            <h3>No products found</h3>
            <p>Try a different category or search term</p>
          </div>
        ) : (
          <div className="products-grid">
            {products.map(p => <ProductCard key={p.id} product={p} />)}
          </div>
        )}
      </div>
    </div>
  );
}
