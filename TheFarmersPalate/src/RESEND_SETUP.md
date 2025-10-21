# E-Commerce Platform - Email Setup & Troubleshooting Guide

## 🚨 Email Not Working? Quick Fixes

### Check #1: Is RESEND_API_KEY Configured?
1. Go to your Supabase project dashboard
2. Navigate to **Edge Functions** → **Manage secrets**
3. Look for `RESEND_API_KEY` - if it's not there, that's your problem!
4. Add it following Step 2 below

### Check #2: Check the Logs
1. Go to Supabase Dashboard → **Edge Functions**
2. Click on your function → **Logs** tab
3. Look for error messages after making a test purchase
4. Common errors:
   - ⚠️ "RESEND_API_KEY not configured" → Add the API key
   - ❌ "401 Unauthorized" → Your API key is invalid
   - ❌ "403 Forbidden" → Your "from" email needs verification

### Check #3: Test Email Delivery
Make a test purchase and check:
- ✅ Did the purchase complete successfully?
- ✅ Did you get an alert saying email was sent?
- ✅ Check spam/junk folder
- ✅ Verify the email address you registered with is correct

---

## Features Implemented

### ✅ Stock Management
- Sellers can set initial stock when creating products
- Stock automatically decrements when purchases are made
- Quick "Add Stock" button on each product card for easy restocking
- Full edit capability to adjust stock quantities
- Visual indicators (red/orange/green) for stock levels
- Products automatically marked as "out of stock" when stock reaches 0
- Purchases blocked when items are out of stock

### ✅ Product Editing
- Edit all product details (title, description, price, stock, category, image, address)
- Protected fields that can't be accidentally changed (seller info, sold count, favorites)
- View current stock and sold count while editing
- Status automatically updates when stock changes

### ✅ Real-time Analytics
- Real sold counts based on actual purchases
- Real favorite counts based on user interactions
- Interactive favorite button (heart icon) on product details
- All counts preserved during product updates

### ✅ Email Receipts
- Automatic email sent to buyers after each purchase
- Includes order details, pickup instructions, and deadline
- Professional HTML formatting

---

## Email Receipt Setup

Your application is configured to send email receipts to buyers after purchase. Follow these steps to enable this feature:

### Step 1: Get Your Resend API Key

1. Go to [resend.com](https://resend.com) and sign up for a free account
2. Once logged in, navigate to **API Keys** in the dashboard
3. Click **Create API Key**
4. Give it a name (e.g., "Farmers Palate Production")
5. Copy the API key (it starts with `re_...`)

### Step 2: Add the API Key to Supabase

1. Go to your Supabase project dashboard at [supabase.com](https://supabase.com)
2. Navigate to **Edge Functions** in the left sidebar
3. Click on **Manage secrets** (or go to Settings → Edge Functions)
4. Click **Add secret** or **New secret**
5. Set the secret name as: `RESEND_API_KEY`
6. Paste your Resend API key as the value
7. Click **Save**

### Step 3: Test with Default "From" Address (Easiest)

The code is now configured to use Resend's test email address: `onboarding@resend.dev`

This works immediately without any domain verification! However, it has limitations:
- Only sends to the email you verified in Resend (your own email)
- Perfect for testing and development
- For production, follow Step 4 below

**To test:**
1. Sign up with your own email address
2. Make a purchase
3. Check your inbox (and spam folder!)

### Step 4: Verify Your Own Domain (For Production)

For production use with custom email addresses:

1. In Resend dashboard, go to **Domains**
2. Click **Add Domain**
3. Enter your domain (e.g., `farmerspalate.com`)
4. Follow the instructions to add DNS records (SPF, DKIM, DMARC)
5. Once verified, update the "from" email in `/supabase/functions/make-server/index.tsx` around line 342:
   ```typescript
   from: "The Farmer's Palate <noreply@yourdomain.com>",
   ```
6. Redeploy your edge function

### Step 5: Test the Email Feature

1. **Register with your own email** (the one you use for Resend)
2. **Make a test purchase** on your application
3. **Check for success message**: 
   - "Purchase successful! Check your email for order confirmation." ✅
   - If you see "Email confirmation could not be sent" ❌, check the logs
4. **Check your email inbox** (and spam folder!)
5. **Check Supabase Edge Function logs** for detailed error messages:
   - Go to **Edge Functions** → Select your function → **Logs**
   - Look for 📧, ✅, or ❌ emoji indicators

## Email Features Included

✅ Automatic email receipts sent after every purchase  
✅ Order details (product, quantity, total price)  
✅ Pickup instructions with 1-week deadline  
✅ Seller information  
✅ Professional HTML formatting  

## Current Configuration

- **From Email:** `The Farmer's Palate <onboarding@resend.dev>` (Resend test address)
- **Trigger:** Sent automatically when an order is placed
- **Content:** Order details, pickup date, and instructions
- **Limitations:** Test address only sends to verified emails in Resend account

## Troubleshooting Guide

### Problem: "Email confirmation could not be sent" message

**Solution Steps:**
1. Check Supabase Edge Function logs:
   - Go to Supabase Dashboard → Edge Functions → Your function → Logs
   - Look for error messages starting with ⚠️ or ❌

2. If you see "RESEND_API_KEY not configured":
   - Go to Supabase → Edge Functions → Manage secrets
   - Add `RESEND_API_KEY` with your Resend API key
   - Restart the edge function

3. If you see "401 Unauthorized":
   - Your API key is invalid or expired
   - Get a new API key from Resend dashboard
   - Update the secret in Supabase

4. If you see "403 Forbidden" or domain errors:
   - You're using a custom "from" email that's not verified
   - Use the default `onboarding@resend.dev` (already configured)
   - OR verify your domain in Resend

### Problem: Email going to spam folder

**Solutions:**
- This is expected with the test `onboarding@resend.dev` address
- Check spam/junk folder
- For production: Verify your own domain in Resend with proper DNS records

### Problem: Not receiving any emails

**Checklist:**
- [ ] RESEND_API_KEY is added to Supabase secrets
- [ ] You registered with a valid email address
- [ ] You checked spam/junk folder
- [ ] You're using the email address verified in Resend (for test mode)
- [ ] Logs show "✅ Email receipt sent successfully"

### Problem: Emails work in development but not production

**Solution:**
- Make sure `RESEND_API_KEY` is set in **production** environment
- Check that you redeployed the edge function after making changes
- Verify you're using the correct Resend API key (not test mode if in production)

### Need Help?

**Check the logs first!** The edge function now provides detailed logging:
- 📧 "Attempting to send email to: [email]"
- ✅ "Email receipt sent successfully"  
- ❌ "Failed to send email" with error details
- ⚠️ "RESEND_API_KEY not configured"

**Common Error Codes:**
- `401`: Invalid API key
- `403`: Email domain not verified
- `422`: Invalid email format or content
- `429`: Rate limit exceeded (too many emails)

---

## 🚀 Quick Start (3 Steps)

1. **Sign up for Resend** at [resend.com](https://resend.com) (free account)
2. **Copy your API key** from Resend dashboard
3. **Add to Supabase**: 
   - Dashboard → Edge Functions → Manage secrets
   - Name: `RESEND_API_KEY`
   - Value: Your API key (starts with `re_...`)
   - Save

That's it! Test by making a purchase with your own email address.

---

## 📧 Email Preview

Here's what buyers will receive:

**Subject:** Order Confirmation - The Farmer's Palate

**Content:**
- Thank you message
- Order details (product, quantity, total price)
- Seller information
- Pickup deadline (1 week from order date)
- Professional formatting

---

## Additional Resources

- [Resend Documentation](https://resend.com/docs)
- [Resend API Reference](https://resend.com/docs/api-reference/emails/send-email)
- [Supabase Edge Functions Secrets](https://supabase.com/docs/guides/functions/secrets)

## Need More Help?

1. **Check Supabase Logs** - This is where all email errors are logged
2. **Verify API Key** - Make sure it's valid in Resend dashboard
3. **Test with your own email** - The test mode only sends to verified emails
4. **Check spam folder** - Test emails often end up there
