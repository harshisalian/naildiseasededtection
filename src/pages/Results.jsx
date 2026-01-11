import { useLocation, useNavigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { findNearbyDoctors, getCurrentLocation } from '../services/maps'

export default function Results() {
  const location = useLocation()
  const navigate = useNavigate()
  const { result, image } = location.state || {}
  const [doctors, setDoctors] = useState([])
  const [loadingDoctors, setLoadingDoctors] = useState(false)
  const [locationError, setLocationError] = useState(null)

  useEffect(() => {
    if (!result) {
      navigate('/analysis')
      return
    }

    if (result.consultationNeeded === 'Yes') {
      loadDoctors()
    }
  }, [result, navigate])

  const loadDoctors = async () => {
    setLoadingDoctors(true)
    setLocationError(null)
    try {
      const userLocation = await getCurrentLocation()
      const nearbyDoctors = await findNearbyDoctors(userLocation.latitude, userLocation.longitude)
      setDoctors(nearbyDoctors)
    } catch (error) {
      console.error('Error loading doctors:', error)
      setLocationError(error.message)
    } finally {
      setLoadingDoctors(false)
    }
  }

  if (!result) return null

  const getSeverityColor = (severity) => {
    if (severity <= 3) return 'from-emerald-500 to-green-600'
    if (severity <= 6) return 'from-amber-500 to-yellow-600'
    return 'from-rose-500 to-red-600'
  }

  const getSeverityBgColor = (severity) => {
    if (severity <= 3) return 'from-emerald-50 to-green-50 dark:from-emerald-900/20 dark:to-green-900/20 border-emerald-300 dark:border-emerald-700'
    if (severity <= 6) return 'from-amber-50 to-yellow-50 dark:from-amber-900/20 dark:to-yellow-900/20 border-amber-300 dark:border-amber-700'
    return 'from-rose-50 to-red-50 dark:from-rose-900/20 dark:to-red-900/20 border-rose-300 dark:border-rose-700'
  }

  const getSeverityLabel = (severity) => {
    if (severity <= 2) return '🌟 Perfect'
    if (severity <= 3) return '✨ Excellent'
    if (severity <= 5) return '👍 Good'
    if (severity <= 6) return '⚠️ Minor Issues'
    if (severity <= 8) return '⚠️ Needs Care'
    return '🚨 See Doctor'
  }

  const getSeverityIcon = (severity) => {
    if (severity <= 3) return '🎉'
    if (severity <= 6) return '💡'
    return '⚠️'
  }

  const getSeverityDescription = (severity) => {
    if (severity <= 2) return 'Your nails are in perfect condition! Keep up the excellent care.'
    if (severity <= 3) return 'Your nails show excellent health with no significant concerns.'
    if (severity <= 5) return 'Overall good nail health with some minor areas to monitor.'
    if (severity <= 6) return 'Some minor concerns detected. Follow the tips below for improvement.'
    if (severity <= 8) return 'Moderate concerns detected. Consider the recommendations seriously.'
    return 'Significant issues detected. Professional consultation recommended.'
  }

  const getHealthScorePercentage = (severity) => {
    // Convert severity (1-10, lower is better) to health score (0-100%, higher is better)
    return Math.round((10 - severity) * 10)
  }

  if (!result) return null

  return (
    <div className="min-h-[calc(100vh-5rem)] py-8 px-4 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-50 via-blue-50 to-cyan-50 dark:from-gray-950 dark:via-slate-900 dark:to-gray-900 -z-10"></div>

      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl lg:text-5xl font-extrabold mb-4 bg-gradient-to-r from-teal-600 via-cyan-600 to-blue-600 bg-clip-text text-transparent">
            Analysis Complete
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-300">
            Your personalized nail health report powered by Gemini AI
          </p>
        </div>

        {/* Main Content Grid */}
        <div className="grid lg:grid-cols-3 gap-6 mb-8">
          {/* Image Card */}
          <div className="lg:col-span-1">
            <div className="bg-white/90 dark:bg-gray-800/90 backdrop-blur-xl rounded-3xl shadow-2xl border border-gray-200 dark:border-gray-700 overflow-hidden h-full">
              <div className="p-6">
                <h2 className="text-2xl font-bold mb-4 bg-gradient-to-r from-teal-600 to-cyan-600 bg-clip-text text-transparent">
                  Your Image
                </h2>
                <div className="relative rounded-2xl overflow-hidden shadow-xl group">
                  <img
                    src={image}
                    alt="Analyzed nail"
                    className="w-full h-auto object-contain bg-gray-900"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                </div>
              </div>
            </div>
          </div>

          {/* Status Card */}
          <div className="lg:col-span-2">
            <div className={`bg-gradient-to-br ${getSeverityBgColor(result.severity)} backdrop-blur-xl rounded-3xl shadow-2xl border-2 overflow-hidden`}>
              <div className="p-8">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-3xl font-extrabold text-gray-800 dark:text-white mb-2">
                      Health Assessment
                    </h2>
                    <p className="text-gray-600 dark:text-gray-400">
                      {getSeverityDescription(result.severity)}
                    </p>
                  </div>
                  <span className="text-6xl">{getSeverityIcon(result.severity)}</span>
                </div>
                
                <div className="bg-white/60 dark:bg-gray-800/60 rounded-2xl p-6 mb-6 border border-white/50">
                  <div className="grid md:grid-cols-2 gap-6 mb-6">
                    <div className="text-center p-4 bg-white/50 dark:bg-gray-700/50 rounded-xl">
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Assessment</p>
                      <p className="text-3xl font-black text-gray-800 dark:text-white">{result.status}</p>
                    </div>
                    <div className="text-center p-4 bg-white/50 dark:bg-gray-700/50 rounded-xl">
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Health Rating</p>
                      <p className={`text-3xl font-black bg-gradient-to-r ${getSeverityColor(result.severity)} bg-clip-text text-transparent`}>
                        {getSeverityLabel(result.severity)}
                      </p>
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between items-center mb-3">
                      <span className="text-lg font-bold text-gray-700 dark:text-gray-300">
                        Health Score
                      </span>
                      <div className="flex items-center gap-2">
                        <span className={`text-4xl font-black bg-gradient-to-r ${getSeverityColor(result.severity)} bg-clip-text text-transparent`}>
                          {getHealthScorePercentage(result.severity)}%
                        </span>
                        <span className="text-sm text-gray-500 dark:text-gray-400">
                          ({10 - result.severity}/10 points)
                        </span>
                      </div>
                    </div>
                    <div className="w-full bg-gray-300 dark:bg-gray-600 rounded-full h-6 overflow-hidden shadow-inner">
                      <div
                        className={`h-6 rounded-full bg-gradient-to-r ${getSeverityColor(result.severity)} transition-all duration-1000 ease-out shadow-lg relative`}
                        style={{ width: `${getHealthScorePercentage(result.severity)}%` }}
                      >
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent animate-shimmer"></div>
                        <div className="absolute inset-0 flex items-center justify-end pr-3">
                          <span className="text-white font-bold text-sm drop-shadow-lg">
                            {getHealthScorePercentage(result.severity) > 15 && getHealthScorePercentage(result.severity) + '%'}
                          </span>
                        </div>
                      </div>
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-2 text-center">
                      {result.severity <= 3 && '🌟 Outstanding! Your nails are in excellent condition.'}
                      {result.severity > 3 && result.severity <= 6 && '👍 Good overall health. Keep following the tips!'}
                      {result.severity > 6 && result.severity <= 8 && '⚠️ Some concerns detected. Follow recommendations carefully.'}
                      {result.severity > 8 && '🚨 Significant issues. Please consult a healthcare professional.'}
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="bg-white/50 dark:bg-gray-800/50 rounded-2xl p-6">
                    <h3 className="font-bold text-lg mb-3 text-gray-800 dark:text-white flex items-center gap-2">
                      <svg className="w-6 h-6 text-teal-600" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M10 12a2 2 0 100-4 2 2 0 000 4z"/>
                        <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd"/>
                      </svg>
                      AI Observations
                    </h3>
                    <p className="text-gray-700 dark:text-gray-300 leading-relaxed">{result.observations}</p>
                  </div>

                  {result.healthIndicators && result.healthIndicators.length > 0 && (
                    <div className="bg-white/50 dark:bg-gray-800/50 rounded-2xl p-6">
                      <h3 className="font-bold text-lg mb-3 text-gray-800 dark:text-white flex items-center gap-2">
                        <svg className="w-6 h-6 text-cyan-600" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/>
                        </svg>
                        Health Indicators
                      </h3>
                      <ul className="space-y-2">
                        {result.healthIndicators.map((indicator, index) => (
                          <li key={index} className="flex items-start gap-3 text-gray-700 dark:text-gray-300">
                            <span className="text-teal-600 dark:text-teal-400 mt-0.5">•</span>
                            <span>{indicator}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Confidence Score & Urgency */}
                  {result.confidence && (
                    <div className="bg-white/50 dark:bg-gray-800/50 rounded-2xl p-6">
                      <h3 className="font-bold text-lg mb-4 text-gray-800 dark:text-white flex items-center gap-2">
                        <svg className="w-6 h-6 text-indigo-600" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M6.672 1.911a1 1 0 10-1.932.518l.259.966a1 1 0 001.932-.518l-.26-.966zM2.429 4.74a1 1 0 10-.517 1.932l.966.259a1 1 0 00.517-1.932l-.966-.26zm8.814-.569a1 1 0 00-1.415-1.414l-.707.707a1 1 0 101.415 1.415l.707-.708zm-7.071 7.072l.707-.707A1 1 0 003.465 9.12l-.708.707a1 1 0 001.415 1.415zm3.2-5.171a1 1 0 00-1.3 1.3l4 10a1 1 0 001.823.075l1.38-2.759 3.018 3.02a1 1 0 001.414-1.415l-3.019-3.02 2.76-1.379a1 1 0 00-.076-1.822l-10-4z" clipRule="evenodd"/>
                        </svg>
                        Analysis Metrics
                      </h3>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="text-center p-3 bg-indigo-50 dark:bg-indigo-900/20 rounded-xl">
                          <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Confidence</p>
                          <p className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">{result.confidence}%</p>
                        </div>
                        <div className="text-center p-3 bg-purple-50 dark:bg-purple-900/20 rounded-xl">
                          <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Urgency</p>
                          <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">{result.urgencyLevel || 'Low'}</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Possible Conditions */}
                  {result.possibleConditions && result.possibleConditions.length > 0 && (
                    <div className="bg-amber-50 dark:bg-amber-900/20 rounded-2xl p-6 border border-amber-200 dark:border-amber-800">
                      <h3 className="font-bold text-lg mb-3 text-amber-900 dark:text-amber-300 flex items-center gap-2">
                        <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd"/>
                        </svg>
                        Possible Conditions
                      </h3>
                      <ul className="space-y-2">
                        {result.possibleConditions.map((condition, index) => (
                          <li key={index} className="flex items-start gap-3 text-amber-800 dark:text-amber-200">
                            <span className="text-amber-600 dark:text-amber-400 mt-0.5">⚠️</span>
                            <span>{condition}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Detailed Metrics */}
                  {result.detailedMetrics && (
                    <div className="bg-white/50 dark:bg-gray-800/50 rounded-2xl p-6">
                      <h3 className="font-bold text-lg mb-4 text-gray-800 dark:text-white flex items-center gap-2">
                        <svg className="w-6 h-6 text-teal-600" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z"/>
                          <path fillRule="evenodd" d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm3 4a1 1 0 000 2h.01a1 1 0 100-2H7zm3 0a1 1 0 000 2h3a1 1 0 100-2h-3zm-3 4a1 1 0 100 2h.01a1 1 0 100-2H7zm3 0a1 1 0 100 2h3a1 1 0 100-2h-3z" clipRule="evenodd"/>
                        </svg>
                        Detailed Assessment
                      </h3>
                      <div className="grid md:grid-cols-2 gap-3">
                        <div className="p-3 bg-teal-50 dark:bg-teal-900/20 rounded-lg">
                          <p className="text-sm font-semibold text-teal-900 dark:text-teal-300 mb-1">Nail Color</p>
                          <p className="text-gray-700 dark:text-gray-300">{result.detailedMetrics.nailColor}</p>
                        </div>
                        <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                          <p className="text-sm font-semibold text-blue-900 dark:text-blue-300 mb-1">Nail Texture</p>
                          <p className="text-gray-700 dark:text-gray-300">{result.detailedMetrics.nailTexture}</p>
                        </div>
                        <div className="p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                          <p className="text-sm font-semibold text-purple-900 dark:text-purple-300 mb-1">Nail Shape</p>
                          <p className="text-gray-700 dark:text-gray-300">{result.detailedMetrics.nailShape}</p>
                        </div>
                        <div className="p-3 bg-pink-50 dark:bg-pink-900/20 rounded-lg">
                          <p className="text-sm font-semibold text-pink-900 dark:text-pink-300 mb-1">Cuticle Health</p>
                          <p className="text-gray-700 dark:text-gray-300">{result.detailedMetrics.cuticleHealth}</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Health Tips */}
        <div className="bg-white/90 dark:bg-gray-800/90 backdrop-blur-xl rounded-3xl shadow-2xl border border-gray-200 dark:border-gray-700 overflow-hidden mb-8">
          <div className="p-8">
            <h2 className="text-3xl font-extrabold mb-6 bg-gradient-to-r from-teal-600 to-cyan-600 bg-clip-text text-transparent flex items-center gap-3">
              <svg className="w-8 h-8 text-teal-600" fill="currentColor" viewBox="0 0 20 20">
                <path d="M11 3a1 1 0 10-2 0v1a1 1 0 102 0V3zM15.657 5.757a1 1 0 00-1.414-1.414l-.707.707a1 1 0 001.414 1.414l.707-.707zM18 10a1 1 0 01-1 1h-1a1 1 0 110-2h1a1 1 0 011 1zM5.05 6.464A1 1 0 106.464 5.05l-.707-.707a1 1 0 00-1.414 1.414l.707.707zM5 10a1 1 0 01-1 1H3a1 1 0 110-2h1a1 1 0 011 1zM8 16v-1h4v1a2 2 0 11-4 0zM12 14c.015-.34.208-.646.477-.859a4 4 0 10-4.954 0c.27.213.462.519.476.859h4.002z"/>
              </svg>
              Personalized Health Tips
            </h2>
            <div className="grid md:grid-cols-2 gap-4">
              {result.tips && result.tips.map((tip, index) => (
                <div key={index} className="group relative overflow-hidden bg-gradient-to-br from-teal-50 via-cyan-50 to-blue-50 dark:from-teal-900/20 dark:via-cyan-900/20 dark:to-blue-900/20 p-6 rounded-2xl border border-teal-200 dark:border-teal-800 hover:shadow-xl transition-all duration-300 hover:scale-[1.02]">
                  <div className="flex items-start gap-4">
                    <div className="flex-shrink-0 w-10 h-10 rounded-full bg-gradient-to-r from-teal-600 to-cyan-600 flex items-center justify-center text-white font-bold">
                      {index + 1}
                    </div>
                    <p className="text-gray-700 dark:text-gray-300 leading-relaxed">{tip}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Doctor Recommendations */}
        {result.consultationNeeded === 'Yes' && (
          <div className="bg-gradient-to-br from-red-50 to-orange-50 dark:from-red-900/20 dark:to-orange-900/20 backdrop-blur-xl rounded-3xl shadow-2xl border-2 border-red-200 dark:border-red-800 overflow-hidden mb-8">
            <div className="p-8">
              <div className="flex items-center gap-4 mb-6">
                <div className="p-4 bg-red-100 dark:bg-red-900/30 rounded-2xl">
                  <svg className="w-10 h-10 text-red-600 dark:text-red-400" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd"/>
                  </svg>
                </div>
                <div>
                  <h2 className="text-3xl font-extrabold text-red-800 dark:text-red-300">
                    Medical Consultation Recommended
                  </h2>
                  <p className="text-red-700 dark:text-red-300 mt-1">
                    We suggest consulting a healthcare professional for a thorough examination
                  </p>
                </div>
              </div>

              <h3 className="text-2xl font-bold mb-6 text-gray-800 dark:text-white flex items-center gap-3">
                <svg className="w-7 h-7 text-red-600" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M3 6a3 3 0 013-3h10a1 1 0 01.8 1.6L14.25 8l2.55 3.4A1 1 0 0116 13H6a1 1 0 00-1 1v3a1 1 0 11-2 0V6z" clipRule="evenodd"/>
                </svg>
                Nearby Doctors & Clinics
              </h3>

              {loadingDoctors ? (
                <div className="flex items-center justify-center py-12">
                  <div className="text-center">
                    <svg className="animate-spin h-12 w-12 text-red-600 mx-auto mb-4" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <p className="text-gray-600 dark:text-gray-400 text-lg">Finding nearby healthcare providers...</p>
                  </div>
                </div>
              ) : locationError ? (
                <div className="bg-white/50 dark:bg-gray-800/50 rounded-2xl p-8 text-center">
                  <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/>
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/>
                  </svg>
                  <p className="text-gray-700 dark:text-gray-300 text-lg mb-4">{locationError}</p>
                  <button
                    onClick={loadDoctors}
                    className="bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700 text-white font-bold py-3 px-8 rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl"
                  >
                    Try Again
                  </button>
                </div>
              ) : doctors.length > 0 ? (
                <div className="grid md:grid-cols-2 gap-4">
                  {doctors.map((doctor, index) => (
                    <div key={index} className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg hover:shadow-2xl transition-all duration-300 hover:scale-[1.02] border border-gray-200 dark:border-gray-700">
                      <div className="flex items-start justify-between mb-3">
                        <h4 className="font-bold text-xl text-gray-800 dark:text-white flex-1">{doctor.name}</h4>
                        {doctor.isOpen && (
                          <span className="flex items-center gap-1 text-green-600 font-semibold text-sm bg-green-100 dark:bg-green-900/30 px-3 py-1 rounded-full">
                            <span className="w-2 h-2 bg-green-600 rounded-full animate-pulse"></span>
                            Open
                          </span>
                        )}
                      </div>
                      <p className="text-gray-600 dark:text-gray-400 mb-4 flex items-start gap-2">
                        <svg className="w-5 h-5 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd"/>
                        </svg>
                        {doctor.address}
                      </p>
                      <div className="flex items-center gap-4 text-sm">
                        <span className="flex items-center gap-1 text-yellow-600 dark:text-yellow-500 font-semibold">
                          <svg className="w-5 h-5 fill-current" viewBox="0 0 20 20">
                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
                          </svg>
                          {doctor.rating}
                        </span>
                        <span className="flex items-center gap-1 text-gray-600 dark:text-gray-400">
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/>
                          </svg>
                          {doctor.distance}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="bg-white/50 dark:bg-gray-800/50 rounded-2xl p-8 text-center">
                  <p className="text-gray-700 dark:text-gray-300 text-lg">
                    No doctors found nearby. Please check your location settings or Google Maps API configuration.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-wrap gap-4 justify-center">
          <button
            onClick={() => {
              const reportData = `
NAIL HEALTH ANALYSIS REPORT
Generated: ${new Date().toLocaleString()}

STATUS: ${result.status}
SEVERITY: ${result.severity}/10
CONFIDENCE: ${result.confidence}%
URGENCY: ${result.urgencyLevel}

OBSERVATIONS:
${result.observations}

HEALTH INDICATORS:
${result.healthIndicators?.map((ind, i) => `${i + 1}. ${ind}`).join('\n')}

POSSIBLE CONDITIONS:
${result.possibleConditions?.map((cond, i) => `${i + 1}. ${cond}`).join('\n') || 'None identified'}

DETAILED METRICS:
- Nail Color: ${result.detailedMetrics?.nailColor}
- Nail Texture: ${result.detailedMetrics?.nailTexture}
- Nail Shape: ${result.detailedMetrics?.nailShape}
- Cuticle Health: ${result.detailedMetrics?.cuticleHealth}

RECOMMENDATIONS:
${result.tips?.map((tip, i) => `${i + 1}. ${tip}`).join('\n')}

CONSULTATION NEEDED: ${result.consultationNeeded}

---
This report is for informational purposes only and does not replace professional medical advice.
              `.trim();
              
              const blob = new Blob([reportData], { type: 'text/plain' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = `nail-health-report-${new Date().toISOString().split('T')[0]}.txt`;
              a.click();
              URL.revokeObjectURL(url);
            }}
            className="group bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700 text-white font-bold py-4 px-10 rounded-xl transition-all duration-300 shadow-xl hover:shadow-2xl hover:scale-105 flex items-center gap-3"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
            </svg>
            <span className="text-lg">Export Report</span>
          </button>
          <button
            onClick={() => navigate('/analysis')}
            className="group bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700 text-white font-bold py-4 px-10 rounded-xl transition-all duration-300 shadow-xl hover:shadow-2xl hover:scale-105 flex items-center gap-3"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/>
            </svg>
            <span className="text-lg">New Analysis</span>
          </button>
          <button
            onClick={() => navigate('/')}
            className="bg-white dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-800 dark:text-white font-bold py-4 px-10 rounded-xl transition-all duration-300 shadow-xl hover:shadow-2xl border-2 border-gray-300 dark:border-gray-600 flex items-center gap-3"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/>
            </svg>
            <span className="text-lg">Home</span>
          </button>
        </div>
      </div>
    </div>
  )
}
