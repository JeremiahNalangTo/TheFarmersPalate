# ✅ Email Setup Checklist

Print this page and check off each step as you complete it!

---

## Phase 1: Get API Key

- [ ] Go to [resend.com](https://resend.com)
- [ ] Create a free account
- [ ] Verify your email address
- [ ] Click "API Keys" in the sidebar
- [ ] Click "Create API Key"
- [ ] Copy the API key (starts with `re_...`)
- [ ] Save it somewhere safe (you'll need it next)

---

## Phase 2: Configure Supabase

- [ ] Go to [supabase.com/dashboard](https://supabase.com/dashboard)
- [ ] Select your project
- [ ] Click "Edge Functions" in left sidebar
- [ ] Click "Manage secrets" button
- [ ] Click "Add secret" or "New secret"
- [ ] Enter name: `RESEND_API_KEY` (exact spelling!)
- [ ] Paste the API key from Phase 1
- [ ] Click "Save"
- [ ] Wait 10 seconds for function to restart

---

## Phase 3: Test the System

- [ ] Open your marketplace website
- [ ] Register a NEW account using YOUR email address
- [ ] Login with the new account
- [ ] Find any product
- [ ] Click "Purchase" or "Buy Now"
- [ ] Complete the purchase
- [ ] Look for success message
- [ ] Check your email inbox
- [ ] If not in inbox, check SPAM folder
- [ ] Verify email has correct order details

---

## Phase 4: Check Logs (If Email Didn't Arrive)

- [ ] Go back to Supabase Dashboard
- [ ] Click "Edge Functions"
- [ ] Click on your function name
- [ ] Click "Logs" tab
- [ ] Look for recent log entries
- [ ] Find the most recent purchase attempt
- [ ] Check for emoji indicators:
  - [ ] 📧 = Attempting to send
  - [ ] ✅ = Success (check spam if not in inbox)
  - [ ] ❌ = Failed (read error message)
  - [ ] ⚠️ = Not configured (go back to Phase 2)

---

## Phase 5: Troubleshoot (If Needed)

### If you see ⚠️ "RESEND_API_KEY not configured"
- [ ] Go back to Phase 2
- [ ] Double-check the secret name is EXACTLY: `RESEND_API_KEY`
- [ ] Try deleting and re-adding the secret
- [ ] Wait 30 seconds and test again

### If you see ❌ "401 Unauthorized"
- [ ] Go to Resend dashboard
- [ ] Check if your API key is still active
- [ ] Try creating a new API key
- [ ] Update the secret in Supabase with new key

### If you see ❌ "403 Forbidden"
- [ ] Check the code uses `onboarding@resend.dev` as from address
- [ ] This should already be configured
- [ ] If not, update line ~340 in `/supabase/functions/make-server/index.tsx`

### If you see ✅ but no email
- [ ] Check spam/junk folder thoroughly
- [ ] Check you used the correct email address
- [ ] Go to Resend dashboard → Emails
- [ ] Look for sent emails
- [ ] Check delivery status

---

## Phase 6: Verify Everything Works

- [ ] Make 2-3 test purchases
- [ ] Use different products
- [ ] Check email arrives each time
- [ ] Verify email content is correct
- [ ] Check pickup date is 1 week from purchase
- [ ] Verify seller name is shown
- [ ] Check product details are accurate

---

## Phase 7: Production Readiness (Optional)

### For Live Website

- [ ] Get your own domain name
- [ ] Go to Resend → Domains
- [ ] Add your domain
- [ ] Add DNS records (SPF, DKIM, DMARC)
- [ ] Wait for domain verification
- [ ] Update code to use your domain email
- [ ] Redeploy Edge Function
- [ ] Test with custom domain

### Monitoring Setup

- [ ] Bookmark Resend dashboard
- [ ] Check email delivery rates weekly
- [ ] Monitor bounce rates
- [ ] Set up alerts in Resend (if available)
- [ ] Keep API key secure and documented

---

## Success Criteria

You're done when:

✅ Test purchase completes successfully  
✅ Email arrives in inbox (or spam)  
✅ Email has correct order information  
✅ Logs show ✅ success message  
✅ Multiple test purchases work  

---

## Quick Reference

### Important Links
- Resend Dashboard: https://resend.com/emails
- Supabase Dashboard: https://supabase.com/dashboard
- Edge Function Logs: Dashboard → Edge Functions → Your Function → Logs

### Secret Configuration
- Name: `RESEND_API_KEY`
- Value: Your API key from Resend (starts with `re_...`)
- Location: Supabase → Edge Functions → Manage secrets

### Default Configuration
- From Email: `onboarding@resend.dev`
- Location: `/supabase/functions/make-server/index.tsx`
- Line: ~340

### Log Indicators
- 📧 = Sending
- ✅ = Success
- ❌ = Failed
- ⚠️ = Not configured

---

## Need Help?

If you're stuck:

1. **First:** Read EMAIL_TROUBLESHOOTING.md
2. **Then:** Check RESEND_SETUP.md
3. **Finally:** Review README_EMAIL.md

---

## Time Estimate

- Phase 1-3: **5 minutes**
- Phase 4-6: **5 minutes**
- Phase 7: **30-60 minutes** (optional, for production)

**Total: 10 minutes to get emails working!**

---

## Notes Section

Use this space to write down your API key, domain, or any issues you encountered:

```
API Key: _______________________________________________

Domain: ________________________________________________

Issues Found:
- 
- 
- 

Solutions That Worked:
- 
- 
- 
```

---

**Print this page and follow along step-by-step!**
