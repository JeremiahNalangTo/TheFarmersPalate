-- Run these queries in Supabase SQL Editor to check database state

-- 1. Check all products and their stock/sold counts
SELECT 
  key as product_key,
  value->>'id' as id,
  value->>'title' as title,
  value->>'stock' as stock,
  value->>'soldCount' as sold_count,
  value->>'status' as status,
  value->>'price' as price
FROM kv_store_0ee4fe7d 
WHERE key LIKE 'products:%'
ORDER BY value->>'createdAt' DESC;

-- 2. Check recent orders
SELECT 
  key as order_key,
  value->>'id' as id,
  value->>'productTitle' as product,
  value->>'quantity' as quantity,
  value->>'totalPrice' as total,
  value->>'status' as status,
  value->>'createdAt' as created
FROM kv_store_0ee4fe7d 
WHERE key LIKE 'orders:%'
ORDER BY (value->>'createdAt')::timestamp DESC
LIMIT 10;

-- 3. Check if products table exists
SELECT COUNT(*) as product_count
FROM kv_store_0ee4fe7d 
WHERE key LIKE 'products:%';

-- 4. Check if orders table exists  
SELECT COUNT(*) as order_count
FROM kv_store_0ee4fe7d 
WHERE key LIKE 'orders:%';

-- 5. Find a specific product (replace 'YOUR_PRODUCT_ID' with actual ID)
-- SELECT * FROM kv_store_0ee4fe7d WHERE key = 'products:YOUR_PRODUCT_ID';

-- 6. Check product before and after order
-- Run this BEFORE making a purchase, note the stock
-- Then make a purchase
-- Then run it AFTER to see if stock changed
SELECT 
  value->>'title' as title,
  value->>'stock' as stock,
  value->>'soldCount' as soldCount,
  value->>'status' as status
FROM kv_store_0ee4fe7d 
WHERE key LIKE 'products:%'
LIMIT 5;
