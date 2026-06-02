-- ============================================
-- PURVANCHAL PAN SHOP – SUPABASE SCHEMA v3
-- Run this ENTIRE file in Supabase SQL Editor
-- ============================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- DROP EXISTING POLICIES (clean slate)
-- ============================================
DO $$
BEGIN
  -- Drop all existing policies on our tables (ignore errors if they don't exist)
  EXECUTE 'DROP POLICY IF EXISTS "Public read active products" ON public.products';
  EXECUTE 'DROP POLICY IF EXISTS "Public read active categories" ON public.categories';
  EXECUTE 'DROP POLICY IF EXISTS "Public read active banners" ON public.banners';
  EXECUTE 'DROP POLICY IF EXISTS "Public read active coupons" ON public.coupons';
END $$;

-- ============================================
-- USERS
-- ============================================
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT UNIQUE,
  phone TEXT UNIQUE,
  name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'admin', 'agent')),
  address TEXT,
  lat DOUBLE PRECISION,
  lng DOUBLE PRECISION,
  avatar_url TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- CATEGORIES
-- ============================================
CREATE TABLE IF NOT EXISTS public.categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  icon TEXT,
  image_url TEXT,
  sort_order INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- PRODUCTS
-- ============================================
CREATE TABLE IF NOT EXISTS public.products (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  category_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  description TEXT,
  price DECIMAL(10,2) NOT NULL,
  mrp DECIMAL(10,2),
  image_url TEXT,
  stock INTEGER DEFAULT 0,
  unit TEXT DEFAULT 'piece',
  is_active BOOLEAN DEFAULT TRUE,
  is_featured BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- BANNERS
-- ============================================
CREATE TABLE IF NOT EXISTS public.banners (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT,
  image_url TEXT NOT NULL,
  link TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- COUPONS
-- ============================================
CREATE TABLE IF NOT EXISTS public.coupons (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  code TEXT UNIQUE NOT NULL,
  discount_type TEXT NOT NULL CHECK (discount_type IN ('flat', 'percent')),
  discount_value DECIMAL(10,2) NOT NULL,
  min_order DECIMAL(10,2) DEFAULT 0,
  max_discount DECIMAL(10,2),
  max_uses INTEGER DEFAULT 100,
  used_count INTEGER DEFAULT 0,
  expires_at TIMESTAMPTZ,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- ORDERS
-- ============================================
CREATE TABLE IF NOT EXISTS public.orders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  agent_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  coupon_id UUID REFERENCES public.coupons(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (
    status IN ('pending','confirmed','preparing','picked_up','out_for_delivery','delivered','cancelled')
  ),
  subtotal DECIMAL(10,2) NOT NULL,
  discount DECIMAL(10,2) DEFAULT 0,
  delivery_fee DECIMAL(10,2) DEFAULT 20,
  total DECIMAL(10,2) NOT NULL,
  delivery_address TEXT NOT NULL,
  delivery_lat DOUBLE PRECISION,
  delivery_lng DOUBLE PRECISION,
  notes TEXT,
  estimated_delivery_mins INTEGER DEFAULT 30,
  actual_delivery_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- ORDER ITEMS
-- ============================================
CREATE TABLE IF NOT EXISTS public.order_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id UUID REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id UUID REFERENCES public.products(id) ON DELETE SET NULL,
  product_name TEXT NOT NULL,
  product_image TEXT,
  qty INTEGER NOT NULL,
  unit_price DECIMAL(10,2) NOT NULL,
  total_price DECIMAL(10,2) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- PAYMENTS
-- ============================================
CREATE TABLE IF NOT EXISTS public.payments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id UUID REFERENCES public.orders(id) ON DELETE CASCADE,
  razorpay_order_id TEXT,
  razorpay_payment_id TEXT,
  razorpay_signature TEXT,
  amount DECIMAL(10,2) NOT NULL,
  currency TEXT DEFAULT 'INR',
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending','paid','failed','refunded')),
  method TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- DELIVERY TRACKING
-- ============================================
CREATE TABLE IF NOT EXISTS public.delivery_tracking (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id UUID REFERENCES public.orders(id) ON DELETE CASCADE UNIQUE,
  agent_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  lat DOUBLE PRECISION NOT NULL,
  lng DOUBLE PRECISION NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- OTP VERIFICATIONS
-- ============================================
CREATE TABLE IF NOT EXISTS public.otp_verifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id UUID REFERENCES public.orders(id) ON DELETE CASCADE UNIQUE,
  otp_hash TEXT NOT NULL,
  otp_plain TEXT NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  is_used BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- AGENT EARNINGS
-- ============================================
CREATE TABLE IF NOT EXISTS public.agent_earnings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  agent_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  order_id UUID REFERENCES public.orders(id) ON DELETE CASCADE,
  amount DECIMAL(10,2) NOT NULL DEFAULT 30,
  date DATE DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- DISABLE RLS ON ALL TABLES
-- (Required because backend uses anon key)
-- When you add a real service_role key, you
-- can re-enable RLS and it will work properly.
-- ============================================
ALTER TABLE public.users DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.products DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.banners DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.coupons DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.delivery_tracking DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.otp_verifications DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.agent_earnings DISABLE ROW LEVEL SECURITY;

-- ============================================
-- SEED: Default Categories
-- ============================================
INSERT INTO public.categories (name, icon, sort_order) VALUES
  ('Pan',            '🍃', 1),
  ('Gutkha',         '🌿', 2),
  ('Cigarettes',     '🚬', 3),
  ('Soft Drinks',    '🥤', 4),
  ('Snacks',         '🍟', 5),
  ('Mouth Freshener','🌸', 6),
  ('Chai & Coffee',  '☕', 7),
  ('Biscuits',       '🍪', 8)
ON CONFLICT DO NOTHING;

-- ============================================
-- SEED: Admin User
-- Password: Admin@123
-- ============================================
INSERT INTO public.users (id, name, email, phone, password_hash, role, is_active)
VALUES (
  '912beeeb-785e-4c09-a8e8-c398eaa00c48',
  'Admin',
  'admin@purvanchalPan.com',
  '9999999999',
  '$2a$10$vDeRqeQMjLXwSBQvOBpsku2UsDYsXWEg.g9Q8098M9RFbI9IgR.Km',
  'admin',
  true
) ON CONFLICT (id) DO UPDATE SET
  password_hash = EXCLUDED.password_hash,
  role = EXCLUDED.role,
  is_active = EXCLUDED.is_active;

-- ============================================
-- SEED: Delivery Agent
-- Password: Agent@123
-- ============================================
INSERT INTO public.users (name, email, phone, password_hash, role, is_active)
VALUES (
  'Raju Agent',
  'raju@purvanchalPan.com',
  '8888888888',
  '$2a$10$rnAqKqo9Aju0/YU8hvTZL.mMtn2Hs2mDzD331TMx4jJdEB56tx/AS',
  'agent',
  true
) ON CONFLICT DO NOTHING;

-- ============================================
-- SEED: Sample Products
-- ============================================
DO $$
DECLARE
  pan_id UUID;
  gut_id UUID;
  cig_id UUID;
  drink_id UUID;
  snack_id UUID;
  fresh_id UUID;
  chai_id UUID;
  biscuit_id UUID;
BEGIN
  SELECT id INTO pan_id    FROM categories WHERE name = 'Pan'             LIMIT 1;
  SELECT id INTO gut_id    FROM categories WHERE name = 'Gutkha'          LIMIT 1;
  SELECT id INTO cig_id    FROM categories WHERE name = 'Cigarettes'      LIMIT 1;
  SELECT id INTO drink_id  FROM categories WHERE name = 'Soft Drinks'     LIMIT 1;
  SELECT id INTO snack_id  FROM categories WHERE name = 'Snacks'          LIMIT 1;
  SELECT id INTO fresh_id  FROM categories WHERE name = 'Mouth Freshener' LIMIT 1;
  SELECT id INTO chai_id   FROM categories WHERE name = 'Chai & Coffee'   LIMIT 1;
  SELECT id INTO biscuit_id FROM categories WHERE name = 'Biscuits'       LIMIT 1;

  INSERT INTO public.products (name, description, price, mrp, stock, unit, is_active, is_featured, category_id) VALUES
    ('Pan Raja Special',    'Fresh sweet pan with premium gulkand and cherry',  15,  20,  100, 'piece', true, true,  pan_id),
    ('Classic Meetha Pan',  'Traditional sweet pan with coconut',                10,  15,  150, 'piece', true, true,  pan_id),
    ('Sada Pan',            'Plain betel leaf pan',                              5,   8,   200, 'piece', true, false, pan_id),
    ('Banarasi Pan',        'Premium Banarasi style meetha pan',                 25,  30,   80, 'piece', true, false, pan_id),
    ('Rajnigandha Silver',  'Premium mouth freshener sachet',                    20,  20,  100, 'pack',  true, true,  gut_id),
    ('Pan Parag',           'Classic pan masala',                                10,  10,  200, 'pack',  true, false, gut_id),
    ('Gold Flake Kings',    'Premium filter cigarettes',                         180, 200,  50, 'pack',  true, true,  cig_id),
    ('Classic Milds',       'Smooth filter cigarettes',                          150, 170,  50, 'pack',  true, false, cig_id),
    ('Navy Cut',            'Strong unfiltered cigarettes',                      120, 140,  40, 'pack',  true, false, cig_id),
    ('Pepsi 250ml',         'Chilled Pepsi can',                                 20,  25, 100, 'can',   true, true,  drink_id),
    ('Coca-Cola 300ml',     'Chilled Coca-Cola bottle',                          20,  25, 100, 'bottle',true, true,  drink_id),
    ('Maaza Mango 200ml',   'Fresh mango drink',                                 20,  22,  80, 'bottle',true, false, drink_id),
    ('Thumbs Up 250ml',     'Thunder taste cola',                                20,  25,  90, 'can',   true, false, drink_id),
    ('Lay''s Classic',      'Salted potato chips',                               20,  20, 120, 'pack',  true, true,  snack_id),
    ('Kurkure Masala',      'Spicy crunchy snack',                               20,  20, 100, 'pack',  true, true,  snack_id),
    ('Uncle Chips',         'Spicy treat chips',                                 20,  20, 100, 'pack',  true, false, snack_id),
    ('Polo Mint',           'Refreshing circular mint',                           5,   5, 200, 'pack',  true, true,  fresh_id),
    ('Center Fresh',        'Powerful minty chewing gum',                          5,   5, 200, 'pack',  true, false, fresh_id),
    ('Halls',               'Menthol candy for freshness',                         5,   5, 200, 'pack',  true, false, fresh_id),
    ('Chai Premix',         'Instant tea premix sachet',                          10,  12,  80, 'sachet',true, true,  chai_id),
    ('Nescafe Sachet',      'Instant coffee sachet',                             10,  12,  80, 'sachet',true, true,  chai_id),
    ('Good Day Biscuit',    'Butter cashew biscuits',                            30,  35,  90, 'pack',  true, true,  biscuit_id),
    ('Parle-G',             'Classic glucose biscuits – G for Genius',           10,  10, 200, 'pack',  true, true,  biscuit_id),
    ('Hide & Seek',         'Chocolate chip cookies',                            35,  40,  60, 'pack',  true, false, biscuit_id)
  ON CONFLICT DO NOTHING;
END $$;

-- Verify
SELECT 'SCHEMA SETUP COMPLETE!' AS status;
SELECT count(*) AS total_users FROM public.users;
SELECT count(*) AS total_categories FROM public.categories;
SELECT count(*) AS total_products FROM public.products;
