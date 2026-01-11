# Nail Health Detector 💅

An AI-powered nail health detection system that analyzes nail images, provides health tips, and suggests nearby doctors.

## Features
- 📸 Camera-based nail image capture
- 🤖 AI-powered health analysis using Gemini Vision
- 💡 Personalized health tips
- 🏥 Nearby doctor suggestions
- 📱 Mobile-responsive web application

## Tech Stack
- **Frontend:** React + Vite
- **Backend:** Appwrite (BaaS)
- **AI:** Google Gemini Vision API
- **Maps:** Google Maps API
- **Hosting:** Appwrite Cloud (Frankfurt region)

## Setup Instructions

### Prerequisites
- Node.js (v18 or higher)
- Appwrite account (GitHub Student Pack)
- Google Gemini API key
- Google Maps API key

### Installation

1. Clone this repository
2. Install dependencies:
```bash
npm install
```

3. Configure environment variables (see `.env.example`)

4. Run development server:
```bash
npm run dev
```

## Project Structure
```
nail-health-detector/
├── src/
│   ├── components/     # React components
│   ├── services/       # API services (Appwrite, Gemini)
│   ├── utils/          # Helper functions
│   ├── pages/          # Page components
│   └── App.jsx         # Main app component
├── public/             # Static assets
└── appwrite/          # Appwrite configuration
```

## College Project
This is a college project demonstrating:
- AI/ML integration in healthcare
- Cloud computing with Appwrite
- Full-stack web development
- Mobile-first design

## License
MIT License - Free for educational use
