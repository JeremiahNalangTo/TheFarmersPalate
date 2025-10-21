# 🚀 Email Quick Fix - 2 Minutes

## The Problem
Not receiving order confirmation emails.

## The Fix (Do this now!)

### 1. Get Resend API Key (1 min)
```
→ Go to resend.com
→ Sign up (free)
→ Click "API Keys"
→ Click "Create API Key"  
→ Copy the key (starts with re_...)
```

### 2. Add to Supabase (1 min)
```
→ Go to supabase.com/dashboard
→ Select your project
→ Click "Edge Functions" 
→ Click "Manage secrets"
→ Add secret:
   Name: RESEND_API_KEY
   Value: [paste your key]
→ Save
```

### 3. Test It
```
→ Register with your own email
→ Buy any product
→ Check email (and spam folder!)
```

## Done! 🎉

If it still doesn't work, check logs:
```
Supabase → Edge Functions → Your function → Logs
```

Look for:
- ⚠️ = API key not configured
- ❌ = Error (read the message)
- ✅ = Success! (check spam folder)

---

## Need More Help?

Read these (in order):
1. **EMAIL_TROUBLESHOOTING.md** - Step-by-step fixes
2. **RESEND_SETUP.md** - Detailed guide
3. **README_EMAIL.md** - System overview

---

**Pro Tip:** The code is already configured to use Resend's test email `onboarding@resend.dev` which works immediately. You only need to add the API key!
