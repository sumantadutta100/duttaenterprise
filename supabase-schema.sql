-- ============================================================================
-- M/S DUTTA ENTERPRISE - Supabase PostgreSQL Schema
-- Run this script in your Supabase Project -> SQL Editor
-- ============================================================================

-- 1. Shop Settings (single-row config, id = 'default')
CREATE TABLE IF NOT EXISTS shop_settings (
  id TEXT PRIMARY KEY DEFAULT 'default',
  shop_name TEXT NOT NULL DEFAULT 'M/S DUTTA ENTERPRISE',
  gstin TEXT NOT NULL DEFAULT '19CTHPD7177B1ZN',
  phone TEXT NOT NULL DEFAULT '9733046215',
  address TEXT NOT NULL DEFAULT 'Bohar, Memari, Purba Bardhaman, West Bengal - 713146',
  state_name TEXT NOT NULL DEFAULT 'West Bengal',
  state_code TEXT NOT NULL DEFAULT '19',
  invoice_prefix TEXT NOT NULL DEFAULT 'DE',
  default_print_size TEXT NOT NULL DEFAULT 'A5',
  scrap_battery_stock INTEGER NOT NULL DEFAULT 0,
  last_backup_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Seed default shop profile
INSERT INTO shop_settings (
  id, shop_name, gstin, phone, address, state_name, state_code, invoice_prefix, default_print_size, scrap_battery_stock
) VALUES (
  'default',
  'M/S DUTTA ENTERPRISE',
  '19CTHPD7177B1ZN',
  '9564449068',
  'Bohar, Memari, Purba Bardhaman, West Bengal - 713422',
  'West Bengal',
  '19',
  'DE',
  'A5',
  0
) ON CONFLICT (id) DO NOTHING;

-- 2. Products (Inventory & Pricing)
CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY,
  category TEXT NOT NULL,
  brand TEXT NOT NULL,
  model_name TEXT NOT NULL,
  size_spec TEXT NOT NULL DEFAULT '',
  hsn TEXT NOT NULL,
  gst_rate NUMERIC(5,2) NOT NULL DEFAULT 18,
  mrp NUMERIC(12,2) NOT NULL DEFAULT 0,
  buy_rate NUMERIC(12,2) NOT NULL DEFAULT 0,
  stock INTEGER NOT NULL DEFAULT 0,
  min_alert INTEGER NOT NULL DEFAULT 3,
  warranty_months INTEGER NOT NULL DEFAULT 0,
  supplier_name TEXT DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
CREATE INDEX IF NOT EXISTS idx_products_brand ON products(brand);

-- 3. Customers (Udhar Khata & Auto-fill Directory)
CREATE TABLE IF NOT EXISTS customers (
  id TEXT PRIMARY KEY,
  party_id TEXT DEFAULT '',
  name TEXT NOT NULL,
  phone TEXT NOT NULL UNIQUE,
  email TEXT DEFAULT '',
  address TEXT DEFAULT '',
  vehicle_no TEXT DEFAULT '',
  gstin TEXT DEFAULT '',
  total_billed NUMERIC(12,2) NOT NULL DEFAULT 0,
  total_paid NUMERIC(12,2) NOT NULL DEFAULT 0,
  balance_due NUMERIC(12,2) NOT NULL DEFAULT 0,
  payment_history JSONB NOT NULL DEFAULT '[]'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_customers_phone ON customers(phone);

-- 4. Invoices (POS Bills & GST Register)
CREATE TABLE IF NOT EXISTS invoices (
  id TEXT PRIMARY KEY,
  invoice_no TEXT NOT NULL UNIQUE,
  date_iso TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  customer_id TEXT REFERENCES customers(id) ON DELETE SET NULL,
  customer_name TEXT NOT NULL DEFAULT 'Walk-in Customer',
  customer_phone TEXT DEFAULT '',
  vehicle_no TEXT DEFAULT '',
  buyer_gstin TEXT DEFAULT '',
  pricing_mode TEXT NOT NULL DEFAULT 'inclusive', -- 'inclusive' | 'exclusive'
  tax_type TEXT NOT NULL DEFAULT 'CGST_SGST',      -- 'CGST_SGST' | 'IGST'
  payment_mode TEXT NOT NULL DEFAULT 'Cash',       -- 'Cash' | 'UPI' | 'Card' | 'Credit / Udhar'
  payment_status TEXT NOT NULL DEFAULT 'Paid',     -- 'Paid' | 'Pending' | 'Partial'
  paid_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
  paid_date TEXT DEFAULT '',
  items JSONB NOT NULL DEFAULT '[]'::jsonb,
  taxable_total NUMERIC(12,2) NOT NULL DEFAULT 0,
  cgst_total NUMERIC(12,2) NOT NULL DEFAULT 0,
  sgst_total NUMERIC(12,2) NOT NULL DEFAULT 0,
  igst_total NUMERIC(12,2) NOT NULL DEFAULT 0,
  old_battery_exchange_count INTEGER NOT NULL DEFAULT 0,
  old_battery_deduction NUMERIC(12,2) NOT NULL DEFAULT 0,
  grand_total NUMERIC(12,2) NOT NULL DEFAULT 0,
  net_payable NUMERIC(12,2) NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_invoices_date ON invoices(date_iso DESC);
CREATE INDEX IF NOT EXISTS idx_invoices_status ON invoices(payment_status);

-- 5. Warranties (Digital Battery Warranty Register)
CREATE TABLE IF NOT EXISTS warranties (
  id TEXT PRIMARY KEY,
  serial_no TEXT NOT NULL,
  product_id TEXT REFERENCES products(id) ON DELETE SET NULL,
  product_name TEXT NOT NULL,
  invoice_no TEXT NOT NULL,
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  purchase_date DATE NOT NULL,
  warranty_months INTEGER NOT NULL DEFAULT 48,
  expiry_date DATE NOT NULL,
  notes TEXT DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_warranties_serial ON warranties(serial_no);
CREATE INDEX IF NOT EXISTS idx_warranties_phone ON warranties(customer_phone);

-- 6. Purchases (Distributor Stock-In Log)
CREATE TABLE IF NOT EXISTS purchases (
  id TEXT PRIMARY KEY,
  date_iso TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  supplier_name TEXT NOT NULL,
  supplier_bill_no TEXT NOT NULL,
  product_id TEXT REFERENCES products(id) ON DELETE SET NULL,
  product_label TEXT NOT NULL,
  qty_added INTEGER NOT NULL,
  buy_rate NUMERIC(12,2) NOT NULL,
  selling_mrp NUMERIC(12,2) NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_purchases_date ON purchases(date_iso DESC);

-- ============================================================================
-- Row Level Security (RLS)
-- Note: For a single-shop internal control panel using the Supabase anon key,
-- these policies allow full read/write. Restrict with auth.uid() if you add
-- multi-user Supabase Auth later.
-- ============================================================================
ALTER TABLE shop_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE warranties ENABLE ROW LEVEL SECURITY;
ALTER TABLE purchases ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow all on shop_settings" ON shop_settings;
CREATE POLICY "Allow all on shop_settings" ON shop_settings FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow all on products" ON products;
CREATE POLICY "Allow all on products" ON products FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow all on customers" ON customers;
CREATE POLICY "Allow all on customers" ON customers FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow all on invoices" ON invoices;
CREATE POLICY "Allow all on invoices" ON invoices FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow all on warranties" ON warranties;
CREATE POLICY "Allow all on warranties" ON warranties FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow all on purchases" ON purchases;
CREATE POLICY "Allow all on purchases" ON purchases FOR ALL USING (true) WITH CHECK (true);

-- Grant table privileges to anon & authenticated roles (required by PostgREST)
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE shop_settings, products, customers, invoices, warranties, purchases TO anon, authenticated;

-- Ensure new columns exist if tables were created from an earlier version
ALTER TABLE products ADD COLUMN IF NOT EXISTS supplier_name TEXT DEFAULT '';
ALTER TABLE customers ADD COLUMN IF NOT EXISTS party_id TEXT DEFAULT '';
ALTER TABLE customers ADD COLUMN IF NOT EXISTS email TEXT DEFAULT NULL;
ALTER TABLE customers ADD COLUMN IF NOT EXISTS address TEXT DEFAULT '';
ALTER TABLE invoices ADD COLUMN IF NOT EXISTS paid_date TEXT DEFAULT '';

-- Allow multiple customers with no email while keeping non-empty emails unique
ALTER TABLE customers DROP CONSTRAINT IF EXISTS customers_email_key;
CREATE UNIQUE INDEX IF NOT EXISTS idx_customers_email_unique ON customers(email) WHERE email IS NOT NULL AND email <> '';

-- ============================================================================
-- PRE-RELEASE DATABASE RESET (Optional: run in Supabase SQL Editor to clear
-- all test transactions before live shop launch)
-- ============================================================================
-- TRUNCATE TABLE invoices, warranties, purchases, customers, products RESTART IDENTITY CASCADE;
-- UPDATE shop_settings SET scrap_battery_stock = 0, last_backup_at = NULL WHERE id = 'default';
