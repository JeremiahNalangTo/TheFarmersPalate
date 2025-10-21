# 🧪 Quick Stock Update Test

## Test It Now (30 seconds)

### Step 1: Open Browser Console
Press **F12** or **Right-click → Inspect → Console tab**

### Step 2: Note Current Stock
1. Browse products
2. Click any product
3. See stock number (e.g., "Stock: 50")
4. Remember this number

### Step 3: Make Purchase
1. Select quantity (e.g., 5)
2. Click "Proceed to Checkout"
3. Choose any payment method
4. Complete purchase
5. **Watch console for:** `✅ Order created successfully`

### Step 4: Verify Update
1. Click "Browse" or wait for redirect
2. **Watch console for:** `🔄 Products refreshed from server`
3. Click the same product again
4. **Watch console for:** `🔄 Product details refreshed: { stock: 45, soldCount: 5, ... }`
5. **Verify:** Stock decreased by your purchase quantity
6. **Verify:** Sold count increased

## Console Messages You'll See

### ✅ Success Flow
```
✅ Order created successfully: { ... }
📦 Stock should be updated. Product will refresh when returning to browse.
🔄 Products refreshed from server. Stock values are current.
🔄 Product details refreshed: { stock: 45, soldCount: 5, status: 'available' }
```

### ❌ If Something's Wrong
```
Error fetching products: ...
Error making purchase: ...
Purchase failed
```

## What Each Emoji Means

- ✅ = Order successfully created
- 📦 = Stock updated in database
- 🔄 = Fresh data loaded from server
- ❌ = Error occurred

## Quick Checklist

After purchase:
- [ ] Console shows `✅ Order created`
- [ ] Console shows `🔄 Products refreshed`
- [ ] Stock number decreased
- [ ] Sold count increased
- [ ] No errors in console

## If It's Not Working

1. **Check Console** - Any red errors?
2. **Check Network Tab** - Is the API call successful?
3. **Hard Refresh** - Press Ctrl+Shift+R (or Cmd+Shift+R on Mac)
4. **Clear Cache** - DevTools → Network → Disable cache checkbox
5. **Read** - [STOCK_UPDATE_FIX.md](./STOCK_UPDATE_FIX.md) for detailed debugging

## Expected Times

- Order creation: < 1 second
- Redirect to browse: Immediate
- Product list refresh: < 1 second
- Stock update visible: Immediately

## Example Test Run

```
Before Purchase:
  Stock: 50
  Sold: 10

Purchase: 5 units

After Purchase:
  Stock: 45  ✅
  Sold: 15   ✅
```

---

**Ready?** Open console (F12) and make a test purchase! 🚀
