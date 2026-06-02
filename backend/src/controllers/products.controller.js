const { supabaseAdmin } = require('../supabase/client');

// GET /api/products
const getProducts = async (req, res) => {
  try {
    const { category_id, search, featured, limit = 50, offset = 0 } = req.query;

    let query = supabaseAdmin
      .from('products')
      .select('*, categories(id, name, icon)')
      .eq('is_active', true)
      .order('created_at', { ascending: false })
      .range(Number(offset), Number(offset) + Number(limit) - 1);

    if (category_id) query = query.eq('category_id', category_id);
    if (featured === 'true') query = query.eq('is_featured', true);
    if (search) query = query.ilike('name', `%${search}%`);

    const { data, error, count } = await query;
    if (error) throw error;

    res.json({ products: data, total: count });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch products' });
  }
};

// GET /api/products/:id
const getProduct = async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('products')
      .select('*, categories(id, name, icon)')
      .eq('id', req.params.id)
      .single();

    if (error || !data) return res.status(404).json({ error: 'Product not found' });
    res.json({ product: data });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch product' });
  }
};

// GET /api/products/categories/all
const getCategories = async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('categories')
      .select('*')
      .eq('is_active', true)
      .order('sort_order');

    if (error) throw error;
    res.json({ categories: data });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
};

// POST /api/products (admin)
const createProduct = async (req, res) => {
  try {
    const { name, description, price, mrp, category_id, stock, unit, image_url, is_featured } = req.body;
    const { data, error } = await supabaseAdmin
      .from('products')
      .insert({ name, description, price, mrp, category_id, stock, unit, image_url, is_featured })
      .select()
      .single();

    if (error) throw error;
    res.status(201).json({ product: data });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create product' });
  }
};

// PUT /api/products/:id (admin)
const updateProduct = async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('products')
      .update({ ...req.body, updated_at: new Date() })
      .eq('id', req.params.id)
      .select()
      .single();

    if (error) throw error;
    res.json({ product: data });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update product' });
  }
};

// DELETE /api/products/:id (admin)
const deleteProduct = async (req, res) => {
  try {
    const { error } = await supabaseAdmin
      .from('products')
      .update({ is_active: false })
      .eq('id', req.params.id);

    if (error) throw error;
    res.json({ message: 'Product deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete product' });
  }
};

// POST /api/products/categories (admin)
const createCategory = async (req, res) => {
  try {
    const { name, icon, image_url, sort_order } = req.body;
    const { data, error } = await supabaseAdmin
      .from('categories')
      .insert({ name, icon, image_url, sort_order })
      .select()
      .single();

    if (error) throw error;
    res.status(201).json({ category: data });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create category' });
  }
};

// GET /api/products/banners/active
const getBanners = async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('banners')
      .select('*')
      .eq('is_active', true)
      .order('sort_order');

    if (error) throw error;
    res.json({ banners: data });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch banners' });
  }
};

module.exports = { getProducts, getProduct, getCategories, createProduct, updateProduct, deleteProduct, createCategory, getBanners };
