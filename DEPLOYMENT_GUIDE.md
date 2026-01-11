# 🚀 Deployment Guide - Nail Health Detector

## 📋 Project Overview

**Nail Health Detector** is an AI-powered web application that analyzes nail images and provides health insights.

### Technologies Used:

#### **Frontend:**
- React 18.3.1
- Vite 6.0.1 (Build tool)
- React Router DOM 6.26.2 (Navigation)
- TailwindCSS 3.4.15 (Styling)
- React Webcam 7.2.0 (Camera integration)

#### **Backend/Services:**
- Netlify Functions (Serverless backend)
- Google Gemini 2.5 Flash API (AI Vision analysis)
- TomTom Maps API (Location services)
- Appwrite Cloud (Optional - BaaS)

#### **Development Tools:**
- ESLint (Code linting)
- PostCSS + Autoprefixer
- Node.js (v18+)

---

## 🛠️ Setup Instructions

### 1. Prerequisites
- Node.js v18 or higher
- npm or yarn package manager
- Google Gemini API key
- TomTom Maps API key (or Google Maps)

### 2. Installation Steps

```bash
# Install dependencies
npm install

# Copy environment variables
copy .env.example .env

# Edit .env file with your API keys
```

### 3. Environment Variables

**Two ways to run locally:**

#### **Option A: Quick Start with .env (Easiest)**
Create a `.env` file in root:
```env
# Required for npm run dev
VITE_GEMINI_API_KEY=your_gemini_api_key_here
```

#### **Option B: Using Netlify Functions (More Secure)**
No `.env` needed! Configure in **Netlify Dashboard** → **Environment Variables**:
```env
# Required in Netlify Dashboard
GEMINI_API_KEY=your_gemini_api_key_here
TOMTOM_API_KEY=your_tomtom_api_key_here
```
Then run with `netlify dev` instead of `npm run dev`

### 4. Get API Keys

#### **Google Gemini API:**
1. Visit: https://makersuite.google.com/app/apikey
2. Click "Create API Key"
3. Add to Netlify Dashboard as `GEMINI_API_KEY`

#### **TomTom Maps API:**
1. Visit: https://developer.tomtom.com/
2. Sign up for free account
3. Create API key
4. Add to Netlify Dashboard as `TOMTOM_API_KEY`
5. Free tier: 2,500 requests/day

---

## 🚀 Running the Application

### Development Mode (Local):

**Option 1: Quick Start (Easiest)**
```bash
# Create .env file with VITE_GEMINI_API_KEY
npm run dev
```
Access at: http://localhost:5173

**Option 2: Using Netlify Dev (More Secure)**
```bash
# Install Netlify CLI globally
npm install -g netlify-cli

# Login to Netlify
netlify login

# Link to your Netlify site
netlify link

# Run with Netlify functions
netlify dev
```
Access at: http://localhost:8888

### Production Build:
```bash
npm run build
```
Output in `dist/` folder

### Preview Production Build:
```bash
npm run preview
```

---

## 🌐 Deployment Options

### Option 1: Netlify (Recommended)

1. **Install Netlify CLI:**
```bash
npm install -g netlify-cli
```

2. **Login to Netlify:**
```bash
netlify login
```

3. **Deploy:**
```bash
netlify deploy --prod
```

4. **Set Environment Variables:**
   - Go to Netlify Dashboard
   - Site Settings → Environment Variables
   - Add all variables from `.env`

### Option 2: Vercel

1. **Install Vercel CLI:**
```bash
npm install -g vercel
```

2. **Deploy:**
```bash
vercel --prod
```

3. **Add Environment Variables:**
   - Vercel Dashboard → Settings → Environment Variables

### Option 3: Traditional Hosting

1. **Build the project:**
```bash
npm run build
```

2. **Upload `dist/` folder to:**
   - Apache/Nginx server
   - cPanel hosting
   - Any static hosting service

3. **Configure environment variables** on your hosting platform

---

## 📁 Project Structure

```
nail-health-detector/
├── src/
│   ├── components/          # React components
│   │   └── Navbar.jsx
│   ├── pages/              # Page components
│   │   ├── Home.jsx        # Landing page
│   │   ├── Analysis.jsx    # Camera/upload page
│   │   └── Results.jsx     # Analysis results
│   ├── services/           # API integrations
│   │   ├── gemini.js       # Gemini AI service
│   │   ├── maps.js         # Maps service
│   │   └── appwrite.js     # Appwrite service
│   ├── App.jsx             # Main app component
│   ├── main.jsx            # Entry point
│   └── index.css           # Global styles
├── netlify/
│   └── functions/          # Serverless functions
│       ├── gemini-proxy.js # Secure API proxy
│       └── tomtom-search.js # Location search
├── public/                 # Static assets
├── dist/                   # Production build (generated)
├── package.json            # Dependencies
├── vite.config.js          # Vite configuration
├── tailwind.config.js      # TailwindCSS config
└── .env                    # Environment variables (create this)
```

---

## 🔧 Configuration Files

### `vite.config.js`
- React plugin enabled
- Server port: 5173
- Host: true (for network access)

### `tailwind.config.js`
- Custom color schemes
- Responsive breakpoints
- Component utilities

### `package.json`
- All dependencies listed
- Build scripts configured
- ESLint rules defined

---

## 🧪 Testing

### Run Linter:
```bash
npm run lint
```

### Test Features:
1. Camera capture functionality
2. Image upload
3. AI analysis response
4. Doctor location search
5. Mobile responsiveness

---

## 📱 Mobile Support

- ✅ Responsive design (mobile-first)
- ✅ Camera access on iOS/Android
- ✅ Touch-friendly interface
- ✅ Optimized images

---

## 🔐 Security Notes

### For Production:
1. **Never commit `.env` file** (already in .gitignore)
2. **Use Netlify Functions** for API key protection
3. **Enable CORS** properly
4. **Rate limiting** on API calls
5. **HTTPS only** in production

### API Key Security:
- Frontend API keys are visible in browser
- Use serverless functions (netlify/functions) to proxy sensitive calls
- Implement rate limiting
- Monitor API usage

---

## 🐛 Troubleshooting

### Issue: Camera not working
- **Solution:** Ensure HTTPS (required for camera access)
- Check browser permissions

### Issue: API errors
- **Solution:** Verify API keys in `.env`
- Check API quotas/limits
- Review console errors

### Issue: Build fails
- **Solution:** Clear node_modules and reinstall
```bash
rmdir /s /q node_modules
npm install
```

### Issue: Blank page after deployment
- **Solution:** Check environment variables on hosting platform
- Verify build output in `dist/`

---

## 📊 API Limits (Free Tier)

### Google Gemini:
- 15 requests/minute
- 1,500 requests/day
- 1M tokens/minute

### TomTom Maps:
- 2,500 requests/day
- 5 requests/second

---

## 🎯 Features

1. **AI-Powered Analysis**
   - Gemini 2.5 Flash Vision
   - Real-time nail health detection
   - Structured JSON responses

2. **Camera Integration**
   - Live camera capture
   - File upload fallback
   - Mobile-friendly

3. **Health Insights**
   - Detailed observations
   - Health indicators
   - Personalized tips
   - Severity scoring

4. **Doctor Locator**
   - Nearby dermatologists
   - Map integration
   - Contact information

---

## 📞 Support

For issues or questions:
1. Check console errors (F12 in browser)
2. Review TECHNICAL.txt for detailed docs
3. Check API status pages
4. Verify environment variables

---

## 📄 License

MIT License - Free for educational and commercial use

---

## ✅ Pre-Deployment Checklist

- [ ] All dependencies installed (`npm install`)
- [ ] Environment variables configured
- [ ] API keys obtained and tested
- [ ] Build successful (`npm run build`)
- [ ] Tested on mobile devices
- [ ] HTTPS enabled (for camera)
- [ ] Error handling verified
- [ ] Performance optimized

---

**Ready to deploy!** 🎉

Choose your hosting platform and follow the deployment steps above.
