# Google OAuth Setup Guide

## Current Issue: OAuth client not found (Error 401: invalid_client)

This error occurs because your Google Client ID needs to be properly configured in Google Cloud Console.

## Step-by-Step Fix:

### 1. Access Google Cloud Console
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Sign in with your Google account (sonawaneganu3101@gmail.com)

### 2. Create or Select Project
1. Click on the project dropdown at the top
2. Either select existing project or click "New Project"
3. If creating new: Enter project name (e.g., "FastAPI Auth")

### 3. Enable Required APIs
1. Go to "APIs & Services" → "Library"
2. Search for "Google+ API" or "Google Identity"
3. Click "Enable"

### 4. Create OAuth 2.0 Credentials
1. Go to "APIs & Services" → "Credentials"
2. Click "Create Credentials" → "OAuth 2.0 Client IDs"
3. If prompted, configure OAuth consent screen first:
   - Choose "External" for user type
   - Fill in required fields (App name, User support email, Developer email)
   - Add your email to test users

### 5. Configure OAuth Client
1. Application type: "Web application"
2. Name: "FastAPI React Auth"
3. **Authorized JavaScript origins:** (CRITICAL)
   ```
   http://localhost:3000
   http://127.0.0.1:3000
   ```
4. **Authorized redirect URIs:** (Optional but recommended)
   ```
   http://localhost:3000
   http://127.0.0.1:3000
   ```

### 6. Update Your Configuration
1. Copy the generated Client ID
2. Update your `.env` file:
   ```env
   REACT_APP_GOOGLE_CLIENT_ID=your-new-client-id-here
   REACT_APP_API_BASE_URL=http://localhost:8000
   ```

### 7. Test the Integration
1. Restart your React development server
2. Try the Google Sign-In button
3. It should now work without the 401 error

## Common Issues and Solutions:

### Issue: "This app isn't verified"
**Solution:** This is normal for development. Click "Advanced" → "Go to [App Name] (unsafe)" during testing.

### Issue: "redirect_uri_mismatch"
**Solution:** Make sure you added `http://localhost:3000` to Authorized JavaScript origins.

### Issue: Still getting 401 errors
**Solutions:**
1. Clear browser cache and cookies
2. Wait a few minutes for changes to propagate
3. Double-check the Client ID was copied correctly
4. Ensure no extra spaces in the .env file

### Issue: "Access blocked: This app's request is invalid"
**Solution:** 
1. Check OAuth consent screen configuration
2. Add your email to test users
3. Verify all required fields are filled

## Alternative: Disable Google OAuth Temporarily

If you want to test without Google OAuth, you can comment out the Google login component:

1. In `Login.tsx`, comment out the GoogleLogin import and component:
   ```tsx
   // import GoogleLogin from './GoogleLogin';
   
   // <GoogleLogin />
   ```

2. Remove the divider section as well to clean up the UI.

This way you can still test traditional email/password authentication while setting up Google OAuth.

## Verification Steps:

✅ Google Cloud project created/selected  
✅ Google+ API enabled  
✅ OAuth consent screen configured  
✅ OAuth 2.0 Client ID created  
✅ Authorized JavaScript origins added  
✅ Client ID updated in .env file  
✅ React server restarted  
✅ Google Sign-In button works  

## Support:
If you continue having issues, the React app now shows helpful error messages and setup instructions directly in the UI.
