# 🔍 DEBUG: Stock Not Updating Issue

## Current Status
Stock and sold count are NOT updating after purchases. We've added extensive logging to debug this.

## How to Debug This Issue

### Step 1: Open Supabase Dashboard
1. Go to https://supabase.com/dashboard
2. Select your project
3. Go to **Edge Functions** → **make-server** → **Logs**
4. Keep this tab open

### Step 2: Open Browser Console
1. Press **F12** in your application
2. Go to **Console** tab
3. Clear the console (click 🚫 icon)

### Step 3: Make a Test Purchase
1. In your app, select a product
2. **Note the current stock** (e.g., "Stock: 50")
3. Click "Proceed to Checkout"
4. Select quantity (e.g., 5)
5. Complete the purchase

### Step 4: Check Browser Console
Look for these messages:
```
✅ ===== ORDER CREATED =====
Order details: {...}
Product ID: abc-123
Quantity purchased: 5
```

### Step 5: Check Supabase Logs
In the Edge Function logs, you should see:

**BEFORE ORDER:**
```
📦 BEFORE ORDER - Product abc-123: {
  stock: 50,
  soldCount: 10,
  status: 'available'
}
```

**DURING UPDATE:**
```
📦 UPDATING - Product abc-123: {
  oldStock: 50,
  newStock: 45,
  oldSoldCount: 10,
  newSoldCount: 15,
  quantity: 5,
  newStatus: 'available'
}
```

**AFTER UPDATE (VERIFICATION):**
```
✅ AFTER UPDATE - Product abc-123: {
  stock: 45,
  soldCount: 15,
  status: 'available'
}
```

**WHEN FETCHING PRODUCT:**
```
🔍 GET Product abc-123: {
  stock: 45,
  soldCount: 15,
  status: 'available'
}
```

## What to Look For

### ✅ SUCCESS INDICATORS
- [ ] "BEFORE ORDER" shows correct initial stock
- [ ] "UPDATING" shows correct calculation (stock -=  qty, soldCount += qty)
- [ ] "AFTER UPDATE" shows the updated values were saved
- [ ] "GET Product" returns the new values
- [ ] Frontend displays new stock

### ❌ ERROR INDICATORS

#### Issue 1: Update Not Saved
**Symptoms:**
- "UPDATING" shows correct new values
- "AFTER UPDATE" shows OLD values (not updated)

**Cause:** KV store write failure

**Solution:** Check database permissions and table existence

#### Issue 2: Update Saved But Not Retrieved
**Symptoms:**
- "AFTER UPDATE" shows NEW values
- "GET Product" shows OLD values

**Cause:** Caching or wrong product ID

**Solution:** Check product ID matches, clear cache

#### Issue 3: No Logs at All
**Symptoms:**
- No Edge Function logs appear

**Cause:** Edge Function not deployed or not being called

**Solution:** 
1. Check Network tab for the API call
2. Redeploy Edge Function
3. Check Supabase project ID

## Diagnostic Commands

### Check if Order Was Created
In Supabase SQL Editor:
```sql
SELECT * FROM kv_store_0ee4fe7d 
WHERE key LIKE 'orders:%' 
ORDER BY (value->>'createdAt')::timestamp DESC 
LIMIT 5;
```

### Check Product Current State
In Supabase SQL Editor (replace `PRODUCT_ID` with actual ID):
```sql
SELECT * FROM kv_store_0ee4fe7d 
WHERE key = 'products:PRODUCT_ID';
```

### Check All Products
In Supabase SQL Editor:
```sql
SELECT 
  key,
  value->>'title' as title,
  value->>'stock' as stock,
  value->>'soldCount' as soldCount,
  value->>'status' as status
FROM kv_store_0ee4fe7d 
WHERE key LIKE 'products:%';
```

## Common Issues & Fixes

### Issue: Stock Updates in Database But Not in UI

**Check 1: Refresh Key Working?**
In App.tsx, verify:
```typescript
const [refreshKey, setRefreshKey] = useState(0);

const handleCheckoutSuccess = () => {
  setRefreshKey(prev => prev + 1); // This should increment
  // ...
};
```

**Check 2: Component Keys Present?**
In App.tsx, verify:
```typescript
<ProductList key={refreshKey} ... />
<ProductDetails key={`${selectedProductId}-${refreshKey}`} ... />
```

**Check 3: useEffect Dependency?**
In ProductDetails.tsx, verify:
```typescript
useEffect(() => {
  fetchProductDetails();
}, [productId]); // Should re-run when productId changes
```

### Issue: Database Not Updating At All

**Check 1: Edge Function Endpoint Correct?**
Should be: `https://PROJECT_ID.supabase.co/functions/v1/make-server-0ee4fe7d/orders`

**Check 2: Authorization Token Valid?**
In Network tab, check request headers include:
```
Authorization: Bearer <valid_token>
```

**Check 3: Product ID Valid?**
Check the productId being sent in the request body

### Issue: Race Condition

**Symptoms:**
- Sometimes updates, sometimes doesn't
- Inconsistent behavior

**Possible Cause:**
- Multiple requests updating same product
- KV store not handling concurrent writes

**Solution:**
- Add delay between sequential operations
- Implement optimistic locking

## Expected Timeline

For each purchase:
1. POST /orders call: ~500ms - 1s
2. Stock update in database: immediate
3. Return to browse page: immediate  
4. GET /products call: ~300ms - 500ms
5. Updated stock displayed: immediate

**Total time:** 1-2 seconds from purchase to seeing updated stock

## Next Steps Based on Logs

### If "AFTER UPDATE" Shows Correct Values
✅ Backend is working correctly
❌ Frontend refresh is the issue
→ Check refreshKey mechanism
→ Verify component remounting
→ Check for caching

### If "AFTER UPDATE" Shows Old Values
❌ Backend update is failing
→ Check KV store write permissions
→ Check for errors in logs
→ Verify table exists and is accessible

### If No Logs Appear
❌ Edge Function not running
→ Check function is deployed
→ Check Network tab for API call
→ Verify project ID and endpoint

## Manual Test in Supabase

To manually verify the update logic:

1. Go to Supabase SQL Editor
2. Find a product:
```sql
SELECT * FROM kv_store_0ee4fe7d WHERE key LIKE 'products:%' LIMIT 1;
```

3. Note the stock and soldCount

4. Make a purchase through your app

5. Re-run the query

6. **Expected:** Stock decreased, soldCount increased
7. **If not:** Issue is in the backend update logic

## Contact Points

If issue persists after following this guide:

1. **Share Supabase Logs** - Screenshot the Edge Function logs showing the product update
2. **Share Browser Console** - Screenshot showing the order creation
3. **Share Database State** - Screenshot of the SQL query showing product before/after
4. **Share Network Tab** - Screenshot of the POST /orders request and response

## Quick Fix Attempt

If all else fails, try this nuclear option:

1. Go to Supabase Dashboard
2. Edge Functions → make-server
3. Click "Redeploy"
4. Wait for deployment to complete
5. Try purchase again
6. Check logs

---

**Current Version:** With extensive logging added
**Next:** Follow this guide and report findings
