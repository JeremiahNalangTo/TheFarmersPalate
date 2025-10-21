# 📧 Email Not Working? Fix It in 5 Minutes

## The Problem
You're not receiving order confirmation emails after making purchases.

## The Solution (Follow These Steps IN ORDER)

### Step 1: Get Your Resend API Key

1. Go to [resend.com](https://resend.com) and sign up (it's free!)
2. Once logged in, click **API Keys** in the left sidebar
3. Click **Create API Key**
4. Give it a name like "Farmers Palate"
5. **COPY THE KEY** (starts with `re_...`) - you'll need it in the next step

---

### Step 2: Add API Key to Supabase

1. Open your [Supabase Dashboard](https://supabase.com/dashboard)
2. Select your project
3. In the left sidebar, click **Edge Functions**
4. Click **Manage secrets** (or **Settings** → **Edge Functions**)
5. Click **Add secret** or **New secret**
6. Enter:
   - **Name:** `RESEND_API_KEY`
   - **Value:** Paste the API key from Step 1
7. Click **Save**

**IMPORTANT:** After adding the secret, your Edge Function will automatically restart with the new configuration.

---

### Step 3: Test It

1. **Register a new account** using YOUR OWN email address (the one you used for Resend)
2. **Make a test purchase** on any product
3. **Check your inbox** (and spam/junk folder!)
4. You should see: "Purchase successful! Check your email for order confirmation."

---

## Still Not Working? Check the Logs

### How to Check Logs:

1. Go to Supabase Dashboard
2. Click **Edge Functions** in the left sidebar
3. Click on your function (should be `make-server-0ee4fe7d`)
4. Click the **Logs** tab
5. Make a test purchase
6. Look for log messages with these emoji:
   - 📧 = "Attempting to send email"
   - ✅ = "Email sent successfully" (YAY!)
   - ❌ = "Failed to send email" (see error message)
   - ⚠️ = "RESEND_API_KEY not configured"

### Common Error Messages & Solutions:

| Error Message | What It Means | How to Fix |
|--------------|---------------|------------|
| ⚠️ "RESEND_API_KEY not configured" | API key not added to Supabase | Go back to Step 2 |
| ❌ "401 Unauthorized" | Invalid API key | Check you copied the full key from Resend |
| ❌ "403 Forbidden" | Email domain issue | Make sure code uses `onboarding@resend.dev` |
| "Email sent successfully" ✅ | Email was sent! | Check spam folder if not in inbox |

---

## Why Use `onboarding@resend.dev`?

This is Resend's test email address that works immediately without domain verification!

**Limitations:**
- Only sends to email addresses verified in your Resend account
- Perfect for development and testing
- For production, you should verify your own domain

**Current Configuration:**
- From: `The Farmer's Palate <onboarding@resend.dev>`
- This is already set up in the code!

---

## For Production: Verify Your Own Domain

Want to use a custom email like `noreply@yoursite.com`?

1. In Resend dashboard, click **Domains**
2. Click **Add Domain**
3. Enter your domain (e.g., `yoursite.com`)
4. Add the DNS records Resend shows you (SPF, DKIM, DMARC)
5. Wait for verification (can take up to 48 hours)
6. Update the code in `/supabase/functions/make-server/index.tsx`:
   ```typescript
   from: "The Farmer's Palate <noreply@yoursite.com>",
   ```
7. Redeploy your Edge Function

---

## Quick Checklist ✅

Before asking for help, verify:

- [ ] I signed up for Resend
- [ ] I created an API key in Resend
- [ ] I added `RESEND_API_KEY` to Supabase Edge Functions secrets
- [ ] The secret name is EXACTLY `RESEND_API_KEY` (case-sensitive!)
- [ ] I tested with the SAME email address I used for Resend
- [ ] I checked my spam/junk folder
- [ ] I checked the Supabase logs for error messages
- [ ] The purchase completed successfully (I got the success message)

---

## What the Email Looks Like

When working, buyers receive:

**Subject:** Order Confirmation - The Farmer's Palate

**Content:**
- "Thank you for using The Farmer's Palate pre-order website!"
- Order details (quantity, product name, total price)
- Seller information
- Pickup deadline (1 week from purchase)
- Professional HTML formatting

---

## Advanced: Check If Email Was Sent

In your Resend dashboard:

1. Click **Emails** in the left sidebar
2. You'll see a list of all sent emails
3. Look for recent sends to your test email
4. Click on one to see delivery status

If nothing appears here, the email request never reached Resend (check your API key!).

---

## Still Stuck?

1. **Double-check the API key:**
   - Go to Resend → API Keys
   - Verify your key is active (not revoked)
   - Copy it again and update in Supabase

2. **Check Edge Function deployment:**
   - Supabase → Edge Functions
   - Make sure your function is deployed and running
   - Look for any deployment errors

3. **Test with a simple purchase:**
   - Use your own email
   - Purchase just 1 item
   - Check logs immediately after

4. **Verify email format:**
   - Make sure you registered with a valid email
   - No typos in the email address

---

## Success! Now What?

Once emails are working:

✅ Test with a few different email addresses (add them in Resend first)  
✅ Check spam folder for first few emails  
✅ Consider verifying your own domain for production  
✅ Monitor email delivery in Resend dashboard  

---

**Need more help?** Check the main setup guide in `RESEND_SETUP.md`
