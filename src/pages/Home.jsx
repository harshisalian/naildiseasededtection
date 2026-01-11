import { useNavigate } from 'react-router-dom'
import { useState, useEffect } from 'react'

export default function Home() {
  const navigate = useNavigate()
  const [isVisible, setIsVisible] = useState(false)
  const [currentText, setCurrentText] = useState('')
  const [currentIndex, setCurrentIndex] = useState(0)
  const [charIndex, setCharIndex] = useState(0)
  const [isDeleting, setIsDeleting] = useState(false)

  const messages = [
    'Advanced AI-powered nail analysis for instant health insights',
    'Detect nail health issues early with cutting-edge technology',
    'Get personalized recommendations from expert AI analysis',
    'Professional dermatology insights at your fingertips',
    'Comprehensive nail health assessment in seconds',
    'Powered by Google Gemini 2.0 for medical-grade accuracy'
  ]

  useEffect(() => {
    setIsVisible(true)
  }, [])

  useEffect(() => {
    const currentMessage = messages[currentIndex]
    const typingSpeed = isDeleting ? 30 : 60
    const pauseTime = isDeleting ? 500 : 2000

    if (!isDeleting && charIndex === currentMessage.length) {
      setTimeout(() => setIsDeleting(true), pauseTime)
      return
    }

    if (isDeleting && charIndex === 0) {
      setIsDeleting(false)
      setCurrentIndex((prev) => (prev + 1) % messages.length)
      return
    }

    const timeout = setTimeout(() => {
      setCurrentText(currentMessage.substring(0, charIndex + (isDeleting ? -1 : 1)))
      setCharIndex((prev) => prev + (isDeleting ? -1 : 1))
    }, typingSpeed)

    return () => clearTimeout(timeout)
  }, [charIndex, isDeleting, currentIndex])

  return (
    <div className="min-h-[calc(100vh-4rem)] relative overflow-hidden">
      {/* Hero Background Image */}
      <div className="absolute inset-0 bg-white dark:bg-gray-950">
        <img
          src="/hero-background.png"
          alt="Dermatology lab illustration"
          className="absolute inset-0 h-full w-full object-cover"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-white/0 via-white/10 to-white/35 dark:from-transparent dark:via-gray-900/40 dark:to-gray-900/75"></div>
      </div>

      {/* Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20">
        {/* Hero Section */}
        <div className={`text-center mb-16 transition-all duration-1000 transform ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>

          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold mb-6 leading-tight">
            <span className="bg-gradient-to-r from-teal-600 via-cyan-600 to-blue-600 bg-clip-text text-transparent">
              Know Your
            </span>
            <br />
            <span className="bg-gradient-to-r from-blue-600 via-teal-600 to-emerald-600 bg-clip-text text-transparent">
              Nail Health
            </span>
          </h1>
          
          <div className="text-base sm:text-lg md:text-xl lg:text-2xl text-slate-800 dark:text-cyan-100 mb-8 max-w-3xl mx-auto font-semibold min-h-[3rem] sm:min-h-[4rem] flex items-center justify-center px-4">
            <p className="text-center drop-shadow-lg tracking-wide">
              <span className="inline-block px-4 py-1 rounded-full bg-white/80 dark:bg-gray-900/60 text-slate-800 dark:text-cyan-100 shadow-sm">
                {currentText || 'AI-powered nail insights in seconds'}
                <span className="inline-block w-1 h-5 sm:h-6 bg-teal-600 dark:bg-cyan-400 ml-2 align-middle animate-pulse"></span>
              </span>
            </p>
          </div>

          <button 
            onClick={() => navigate('/analysis')}
            className="group relative inline-flex items-center gap-2 sm:gap-3 px-6 sm:px-8 py-3 sm:py-4 bg-gradient-to-r from-teal-600 to-cyan-600 text-white font-bold rounded-full shadow-2xl hover:shadow-teal-500/50 transition-all duration-300 hover:scale-105 text-base sm:text-lg"
          >
            <span>Start Free Analysis</span>
            <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </button>
        </div>

        {/* Features Grid */}
        <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-6 sm:gap-8 mb-12 sm:mb-16">
          {[
            {
              icon: (
                <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              ),
              title: 'Instant Capture',
              description: 'Use your device camera or upload images for quick analysis',
              gradient: 'from-teal-500 to-cyan-500'
            },
            {
              icon: (
                <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
              ),
              title: 'AI-Powered Analysis',
              description: 'Advanced machine learning detects health indicators instantly',
              gradient: 'from-blue-500 to-indigo-500'
            },
            {
              icon: (
                <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              ),
              title: 'Health Insights',
              description: 'Get personalized tips and doctor recommendations',
              gradient: 'from-emerald-500 to-teal-500'
            }
          ].map((feature, index) => (
            <div 
              key={index}
              className={`group relative bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm p-6 sm:p-8 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}
              style={{ transitionDelay: `${index * 100}ms` }}
            >
              <div className={`inline-flex p-3 sm:p-4 rounded-2xl bg-gradient-to-br ${feature.gradient} text-white mb-4 sm:mb-6 group-hover:scale-110 transition-transform duration-300`}>
                {feature.icon}
              </div>
              <h3 className="text-xl sm:text-2xl font-bold mb-2 sm:mb-3 text-gray-800 dark:text-white">{feature.title}</h3>
              <p className="text-sm sm:text-base text-gray-600 dark:text-gray-300 leading-relaxed">{feature.description}</p>
            </div>
          ))}
        </div>

        {/* Stats Section */}
        <div className="bg-gradient-to-r from-teal-600 to-cyan-600 rounded-2xl sm:rounded-3xl p-6 sm:p-8 lg:p-12 shadow-2xl mb-12 sm:mb-16">
          <div className="grid grid-cols-3 gap-4 sm:gap-8 text-center text-white">
            <div>
              <div className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-1 sm:mb-2">85%</div>
              <div className="text-xs sm:text-sm text-teal-100">Accuracy Rate</div>
            </div>
            <div>
              <div className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-1 sm:mb-2">&lt;3s</div>
              <div className="text-xs sm:text-sm text-teal-100">Analysis Time</div>
            </div>
            <div>
              <div className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-1 sm:mb-2">24/7</div>
              <div className="text-xs sm:text-sm text-teal-100">Available</div>
            </div>
          </div>
        </div>

        {/* How It Works */}
        <div className="text-center mb-12 sm:mb-16">
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-8 sm:mb-12 text-gray-800 dark:text-white">How It Works</h2>
          <div className="relative">
            <div className="absolute top-1/2 left-0 right-0 h-1 bg-gradient-to-r from-teal-300 via-cyan-300 to-blue-300 hidden lg:block"></div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-8 relative z-10">
              {[
                { step: '01', title: 'Capture', desc: 'Take a photo' },
                { step: '02', title: 'Upload', desc: 'AI processes image' },
                { step: '03', title: 'Analyze', desc: 'Get insights' },
                { step: '04', title: 'Results', desc: 'View recommendations' }
              ].map((item, index) => (
                <div key={index} className="bg-white dark:bg-gray-800 rounded-xl sm:rounded-2xl p-4 sm:p-6 shadow-lg">
                  <div className="text-3xl sm:text-4xl lg:text-5xl font-bold bg-gradient-to-r from-teal-600 to-cyan-600 bg-clip-text text-transparent mb-2 sm:mb-3">{item.step}</div>
                  <div className="text-base sm:text-lg lg:text-xl font-semibold text-gray-800 dark:text-white mb-1 sm:mb-2">{item.title}</div>
                  <div className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">{item.desc}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Disclaimer */}
        <div className="max-w-4xl mx-auto bg-amber-50 dark:bg-amber-900/20 border-l-4 border-amber-500 rounded-lg sm:rounded-xl p-4 sm:p-6 shadow-lg">
          <div className="flex items-start gap-3">
            <svg className="w-5 h-5 sm:w-6 sm:h-6 text-amber-600 flex-shrink-0 mt-0.5 sm:mt-1" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-amber-900 dark:text-amber-300 mb-1">Medical Disclaimer</h3>
              <p className="text-xs sm:text-sm text-amber-800 dark:text-amber-200">
                This tool provides educational information only and is not a substitute for professional medical advice, diagnosis, or treatment. Always consult a qualified healthcare provider for medical concerns.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
