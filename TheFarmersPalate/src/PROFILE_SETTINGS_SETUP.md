# 🎨 Profile Settings Feature - Setup Guide

## New Feature Added! ✨

Users can now edit their profiles with:
- ✅ Upload profile picture
- ✅ Change name
- ✅ Change email address
- ✅ Change password
- ✅ Beautiful tabbed interface

## Setup Required (2 minutes)

### Step 1: Create Storage Bucket for Profile Pictures

1. Go to **Supabase Dashboard**
2. Click on **Storage** in the left sidebar
3. Click **"New Bucket"**
4. Enter details:
   - **Name:** `avatars`
   - **Public bucket:** ✅ Check this (so profile pictures are publicly accessible)
   - **File size limit:** 5MB (or your preference)
5. Click **"Create bucket"**

### Step 2: Set Storage Policies

After creating the bucket, set up policies:

1. Click on the `avatars` bucket
2. Go to **"Policies"** tab
3. Create the following policies:

#### Policy 1: Allow Public Read
```sql
CREATE POLICY "Public Access"
ON storage.objects FOR SELECT
USING ( bucket_id = 'avatars' );
```

#### Policy 2: Allow Authenticated Upload
```sql
CREATE POLICY "Authenticated users can upload"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK ( bucket_id = 'avatars' );
```

#### Policy 3: Allow Users to Update Their Own
```sql
CREATE POLICY "Users can update own avatar"
ON storage.objects FOR UPDATE
TO authenticated
USING ( bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1] );
```

#### Policy 4: Allow Users to Delete Their Own
```sql
CREATE POLICY "Users can delete own avatar"
ON storage.objects FOR DELETE
TO authenticated
USING ( bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1] );
```

### Alternative: Quick Setup (Copy-Paste)

Or use the Supabase SQL Editor and run this all at once:

```sql
-- Create policies for avatars bucket
CREATE POLICY "Public Access"
ON storage.objects FOR SELECT
USING ( bucket_id = 'avatars' );

CREATE POLICY "Authenticated users can upload"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK ( bucket_id = 'avatars' );

CREATE POLICY "Users can update own avatar"
ON storage.objects FOR UPDATE
TO authenticated
USING ( bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1] );

CREATE POLICY "Users can delete own avatar"
ON storage.objects FOR DELETE
TO authenticated
USING ( bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1] );
```

## How to Use

### Accessing Profile Settings

**Option 1: From Navigation Bar**
1. Log in to your account
2. Click **"Settings"** button in the top navigation

**Option 2: From User Dashboard** (Coming soon)
- Profile settings button will be added to dashboards

### Features Available

#### Profile Tab
- **Upload Profile Picture**
  - Click camera icon on avatar
  - Select image (max 5MB)
  - Supported: JPG, PNG, GIF, WebP
  - Auto-upload to Supabase Storage
  
- **Change Name**
  - Edit the name field
  - Click "Save Profile"
  
- **View Account Info**
  - Email (read-only here, edit in Security tab)
  - Account type (User/Admin)

#### Security Tab
- **Change Email**
  - Enter new email address
  - Click "Update Email"
  - Confirm via email sent to new address
  
- **Change Password**
  - Enter current password
  - Enter new password (min 6 characters)
  - Confirm new password
  - Click "Update Password"
  - Password visibility toggles for all fields

## Technical Details

### Files Modified/Created

**New Files:**
- `/components/ProfileSettings.tsx` - Main profile settings component

**Modified Files:**
- `/App.tsx` - Added ProfileSettings integration
- `/supabase/functions/make-server/index.tsx` - Added profile update endpoint

### API Endpoints

**New Endpoint:**
```
PUT /make-server-0ee4fe7d/user/profile
Authorization: Bearer <token>
Body: {
  name: string,
  profilePicture: string (URL)
}
```

### Storage Structure

Profile pictures are stored in Supabase Storage:
```
avatars/
  └── profile-pictures/
      └── {userId}-{timestamp}.{ext}
```

Example: `avatars/profile-pictures/abc123-1697654321000.jpg`

### Security Features

- ✅ Authentication required for all profile operations
- ✅ Users can only update their own profile
- ✅ Current password required to change password
- ✅ Email confirmation for email changes
- ✅ File type validation (images only)
- ✅ File size validation (max 5MB)
- ✅ Secure file storage in Supabase

## User Experience

### Profile Picture Upload Flow
1. User clicks camera icon
2. Selects image from device
3. Validation (type, size)
4. Upload to Supabase Storage
5. Generate public URL
6. Preview shown immediately
7. Click "Save Profile" to persist

### Email Change Flow
1. User enters new email
2. Clicks "Update Email"
3. Supabase sends confirmation to new email
4. User clicks confirmation link
5. Email updated

### Password Change Flow
1. User enters current password
2. Backend verifies current password
3. If correct, updates to new password
4. Success confirmation shown

## Testing Checklist

After setup, test these:

### Profile Tab
- [ ] Click Settings button in navigation
- [ ] Modal opens with Profile tab active
- [ ] Upload a profile picture
- [ ] See loading spinner during upload
- [ ] Preview shows new picture
- [ ] Change name
- [ ] Click "Save Profile"
- [ ] Success message appears
- [ ] Close and reopen - changes persisted

### Security Tab
- [ ] Switch to Security tab
- [ ] Change email to new address
- [ ] Check email for confirmation
- [ ] Enter current password
- [ ] Enter new password (test validation)
- [ ] Confirm matches new password
- [ ] Click "Update Password"
- [ ] Success message appears
- [ ] Log out and log in with new password

### Validation Tests
- [ ] Try uploading non-image file (should reject)
- [ ] Try uploading large file >5MB (should reject)
- [ ] Try password <6 characters (should show error)
- [ ] Try mismatched password confirmation (should show error)
- [ ] Try wrong current password (should reject)

## Troubleshooting

### Issue: Image Upload Fails

**Check:**
1. Is the `avatars` bucket created?
2. Is the bucket public?
3. Are the storage policies set up?
4. Check browser console for errors

**Fix:**
```sql
-- Verify policies exist
SELECT * FROM pg_policies WHERE tablename = 'objects' AND schemaname = 'storage';
```

### Issue: Can't Save Profile

**Check:**
1. Is edge function deployed?
2. Is the endpoint correct?
3. Check Network tab for 401/403 errors

**Fix:**
- Redeploy edge function
- Check authorization token

### Issue: Email Not Updating

**Supabase requires email confirmation by default**

This is correct behavior! User must:
1. Check their new email inbox
2. Click confirmation link
3. Then email will be updated

### Issue: Password Change Fails

**Check:**
1. Is current password correct?
2. Is new password at least 6 characters?
3. Do passwords match?

**Fix:**
- Verify current password is correct
- Try logging out and back in first

## Storage Costs

Supabase Storage free tier includes:
- ✅ 1GB storage
- ✅ 2GB bandwidth/month

For profile pictures:
- Average size: ~100KB
- 1GB = ~10,000 profile pictures
- More than enough for most apps!

## Next Steps

### Optional Enhancements

Want to add more features? Consider:

1. **Crop Tool**
   - Add image cropping before upload
   - Use `react-easy-crop` package

2. **Avatar Fallback**
   - Generate colorful initials avatars
   - Use `react-avatar` package

3. **Profile Completeness**
   - Show profile completion percentage
   - Encourage users to add photo

4. **Image Optimization**
   - Resize images before upload
   - Use WebP format for smaller sizes

5. **Delete Account**
   - Add account deletion option
   - Confirm with password

## Summary

✅ Profile picture upload (Supabase Storage)
✅ Name editing
✅ Email changing (with confirmation)
✅ Password changing (with verification)
✅ Beautiful tabbed interface
✅ Form validation
✅ Security features
✅ Mobile responsive

**Setup Time:** 2 minutes (just create storage bucket)
**User Experience:** Professional and intuitive
**Security:** All Supabase best practices followed

---

**Status:** Feature complete! Just need to create the storage bucket and test. 🎉
