# 🔐 Secure API Key Management Guide

## Problem
Your Gemini API key is currently in `.env` file. When you deploy to production (Vercel, Netlify, etc.), anyone can inspect your JavaScript and steal the API key because Vite embeds environment variables into the client-side code.

## Solution: Use Appwrite Functions

Appwrite Functions act as a secure backend that keeps your API key hidden.

---

## 📋 Setup Instructions

### Step 1: Create Appwrite Function

1. **Go to Appwrite Console**: https://cloud.appwrite.io
2. **Navigate to**: Your Project > Functions
3. **Click**: "Create Function"
4. **Configure**:
   - **Name**: `get-gemini-key`
   - **Runtime**: Node.js 18.x or later
   - **Execute Access**: Any (public access)
   
5. **Add Environment Variable**:
   - Go to function **Settings** > **Environment Variables**
   - Add variable:
     - **Key**: `GEMINI_API_KEY`
     - **Value**: Your actual Gemini API key (from https://makersuite.google.com/app/apikey)

6. **Deploy Code**:
   - Copy the code from `/appwrite-functions/get-gemini-key/index.js`
   - Paste it in the function editor
   - Click "Deploy"

7. **Get Function URL**:
   - Go to **Domains** tab
   - Copy the execution URL (looks like: `https://cloud.appwrite.io/v1/functions/[function-id]/executions`)

### Step 2: Update Your Environment Variables

#### For Development (`.env` file):
```env
# Keep this for local development
VITE_GEMINI_API_KEY=your_gemini_api_key_here

# Leave this empty for local dev
VITE_APPWRITE_FUNCTION_URL=
```

#### For Production (Vercel/Netlify):
```env
# Remove or leave empty (will use function instead)
VITE_GEMINI_API_KEY=

# Add the function URL from Step 1
VITE_APPWRITE_FUNCTION_URL=https://cloud.appwrite.io/v1/functions/[your-function-id]/executions
```

### Step 3: Update Allowed Origins

Edit `/appwrite-functions/get-gemini-key/index.js` and add your production domain:

```javascript
const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:5174',
  'https://your-actual-domain.com',  // ← Add your domain here
  'https://your-app.vercel.app'      // ← Or your Vercel URL
];
```

Redeploy the function after making changes.

---

## 🎯 How It Works

### Development Mode:
```
Your App → Uses VITE_GEMINI_API_KEY from .env (fast, no extra calls)
```

### Production Mode:
```
Your App → Calls Appwrite Function → Function returns API key → App uses key
         (Secure, key never exposed in client code)
```

---

## 🔒 Security Features

✅ **API key never exposed in client-side code**
✅ **CORS protection** - Only your domains can request the key
✅ **Environment-based switching** - Dev uses .env, Prod uses function
✅ **Easy to rotate keys** - Just update in Appwrite, no redeployment needed

---

## 🚀 Alternative: Proxy All Gemini Requests

For even better security, you can proxy ALL Gemini API calls through Appwrite:

### Create function: `analyze-nail-image`
```javascript
export default async ({ req, res }) => {
  const { image } = JSON.parse(req.body);
  
  // Call Gemini API server-side
  const response = await fetch('https://generativelanguage.googleapis.com/v1/models/gemini-2.5-flash:generateContent', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': process.env.GEMINI_API_KEY
    },
    body: JSON.stringify({...})
  });
  
  const result = await response.json();
  return res.json(result);
};
```

This way the API key NEVER leaves the server!

---

## 📝 Deployment Checklist

- [ ] Create Appwrite function
- [ ] Add GEMINI_API_KEY to function environment
- [ ] Deploy function code
- [ ] Copy function URL
- [ ] Update production environment variables
- [ ] Add your domain to allowed origins
- [ ] Redeploy function
- [ ] Test in production

---

## 💡 Cost Considerations

**Appwrite Functions Pricing (as of 2024)**:
- Free tier: 750,000 executions/month
- Your app: ~1-2 calls per analysis
- **Estimate**: Can handle 375,000-750,000 analyses/month for FREE

For a college project, this is more than enough!

---

## 🆘 Troubleshooting

**Error: "API key not configured"**
- Check that GEMINI_API_KEY is set in function environment variables
- Redeploy the function after adding variables

**Error: "CORS error"**
- Add your domain to `allowedOrigins` array
- Redeploy the function

**Function not responding**
- Check function logs in Appwrite Console
- Verify function is deployed and active

---

## 🎓 For Your College Project

If you want to keep it simple for the demo:
1. Use `.env` file with API key for local demo
2. Just explain in your presentation: "In production, we would use Appwrite Functions to secure the API key"
3. Show them this guide as part of your "Production Deployment Strategy" section

**Bonus points**: Actually implement it and show the secure architecture! 🌟
