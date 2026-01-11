import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Webcam from 'react-webcam'
import { analyzeNailImage } from '../services/gemini'

export default function Analysis() {
  const [imagePreview, setImagePreview] = useState(null)
  const [imageData, setImageData] = useState(null)
  const [uploadedFile, setUploadedFile] = useState(null)
  const [analyzing, setAnalyzing] = useState(false)
  const [showCamera, setShowCamera] = useState(false)
  const [progress, setProgress] = useState(0)
  const [cameraFacingMode, setCameraFacingMode] = useState('user')
  const webcamRef = useRef(null)

  useEffect(() => {
    return () => {
      if (imagePreview && imagePreview.startsWith('blob:')) {
        URL.revokeObjectURL(imagePreview)
      }
    }
  }, [imagePreview])

  const fileToDataUrl = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onloadend = () => resolve(reader.result)
      reader.onerror = () => reject(new Error('Failed to read file'))
      reader.readAsDataURL(file)
    })
  }
  const navigate = useNavigate()

  const captureImage = () => {
    const imageSrc = webcamRef.current.getScreenshot()
    if (imagePreview && imagePreview.startsWith('blob:')) {
      URL.revokeObjectURL(imagePreview)
    }
    setImagePreview(imageSrc)
    setImageData(imageSrc)
    setUploadedFile(null)
    setShowCamera(false)
  }

  const handleFileUpload = (e) => {
    const file = e.target.files[0]
    if (file) {
      if (imagePreview && imagePreview.startsWith('blob:')) {
        URL.revokeObjectURL(imagePreview)
      }
      const objectUrl = URL.createObjectURL(file)
      setImagePreview(objectUrl)
      setUploadedFile(file)
      setImageData(null)
    }
  }

  const handleAnalyze = async () => {
    if (!imagePreview && !uploadedFile && !imageData) return

    setAnalyzing(true)
    setProgress(0)

    const progressInterval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 90) {
          clearInterval(progressInterval)
          return 90
        }
        return prev + 10
      })
    }, 200)

    try {
      let finalImageData = imageData

      if (!finalImageData && uploadedFile) {
        finalImageData = await fileToDataUrl(uploadedFile)
        setImageData(finalImageData)
      }

      if (!finalImageData) {
        throw new Error('No image data available')
      }

      const result = await analyzeNailImage(finalImageData)
      
      // Store in localStorage instead of Appwrite
      try {
        const history = JSON.parse(localStorage.getItem('nailAnalysisHistory') || '[]')
        history.unshift({
          result,
          timestamp: new Date().toISOString(),
          id: Date.now()
        })
        // Keep only last 10 analyses
        localStorage.setItem('nailAnalysisHistory', JSON.stringify(history.slice(0, 10)))
      } catch (storageError) {
        console.log('Local storage failed:', storageError.message)
      }

      setProgress(100)
      setTimeout(() => {
        navigate('/results', { state: { result, image: finalImageData } })
      }, 500)
    } catch (error) {
      clearInterval(progressInterval)
      alert('Analysis failed: ' + error.message)
    } finally {
      setTimeout(() => {
        setAnalyzing(false)
        setProgress(0)
      }, 500)
    }
  }

  return (
    <div className="min-h-[calc(100vh-5rem)] py-8 px-4 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-50 via-blue-50 to-cyan-50 dark:from-gray-950 dark:via-slate-900 dark:to-gray-900 -z-10"></div>

      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl lg:text-5xl font-extrabold mb-4 bg-gradient-to-r from-teal-600 via-cyan-600 to-blue-600 bg-clip-text text-transparent">
            Nail Health Analysis
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-300">
            Upload or capture an image of your nails for instant AI analysis
          </p>
        </div>

        {/* Main Card */}
        <div className="bg-white/90 dark:bg-gray-800/90 backdrop-blur-xl rounded-3xl shadow-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
          {!imagePreview && !showCamera && (
            <div className="p-12">
              {/* Upload Options */}
              <div className="max-w-2xl mx-auto space-y-6">
                <div className="text-center mb-8">
                  <div className="inline-flex p-6 rounded-full bg-gradient-to-br from-teal-100 to-cyan-100 dark:from-teal-900/30 dark:to-cyan-900/30 mb-4">
                    <svg className="w-16 h-16 text-teal-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  </div>
                  <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">
                    Choose Your Method
                  </h2>
                  <p className="text-gray-600 dark:text-gray-400">
                    Select how you&apos;d like to provide your nail image
                  </p>
                </div>

                <button
                  onClick={() => {
                    setCameraFacingMode('environment')
                    setShowCamera(true)
                  }}
                  className="w-full group relative overflow-hidden bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700 text-white font-bold py-6 px-8 rounded-2xl transition-all duration-300 shadow-xl hover:shadow-2xl hover:scale-[1.02]"
                >
                  <div className="flex items-center justify-center gap-4">
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                    <span className="text-xl">Use Camera</span>
                  </div>
                </button>

                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-gray-300 dark:border-gray-600"></div>
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="px-4 bg-white dark:bg-gray-800 text-gray-500">or</span>
                  </div>
                </div>

                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                  id="file-upload"
                />
                <label
                  htmlFor="file-upload"
                  className="w-full group cursor-pointer block bg-white dark:bg-gray-700 border-2 border-dashed border-teal-300 dark:border-teal-700 hover:border-teal-500 dark:hover:border-teal-500 rounded-2xl py-12 px-8 transition-all duration-300 hover:shadow-xl"
                >
                  <div className="text-center">
                    <svg className="mx-auto h-16 w-16 text-teal-400 group-hover:text-teal-600 transition-colors" stroke="currentColor" fill="none" viewBox="0 0 48 48">
                      <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    <p className="mt-4 text-lg font-semibold text-gray-700 dark:text-gray-300 group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors">
                      Upload Image
                    </p>
                    <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                      PNG, JPG, WEBP up to 10MB
                    </p>
                  </div>
                </label>
              </div>
            </div>
          )}

          {showCamera && !imagePreview && (
            <div className="p-6">
              <div className="relative rounded-2xl overflow-hidden shadow-2xl mb-6">
                <Webcam
                  key={cameraFacingMode}
                  ref={webcamRef}
                  screenshotFormat="image/jpeg"
                  className="w-full h-auto"
                  videoConstraints={{
                    facingMode: cameraFacingMode,
                    width: 1280,
                    height: 720
                  }}
                />
                <div className="absolute top-4 right-4 flex gap-2">
                  <button
                    onClick={() => setCameraFacingMode(prev => prev === 'user' ? 'environment' : 'user')}
                    className="bg-black/60 text-white px-3 py-2 rounded-full text-sm font-semibold flex items-center gap-2 hover:bg-black/80 transition"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-2 2-2-2m4-14l-2-2-2 2m1 2a7 7 0 017 7m-7-7a7 7 0 00-7 7m14 0a7 7 0 01-7 7m7-7a7 7 0 00-7-7" />
                    </svg>
                    {cameraFacingMode === 'user' ? 'Use Back Camera' : 'Use Front Camera'}
                  </button>
                </div>
              </div>
              <div className="flex gap-4">
                <button onClick={captureImage} className="flex-1 bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700 text-white font-bold py-4 px-6 rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl flex items-center justify-center gap-2">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                  </svg>
                  Capture Photo
                </button>
                <button
                  onClick={() => setShowCamera(false)}
                  className="flex-1 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-800 dark:text-white font-bold py-4 px-6 rounded-xl transition-all duration-300"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {imagePreview && (
            <div className="p-6">
              <div className="relative rounded-2xl overflow-hidden shadow-2xl mb-6 group">
                <img
                  src={imagePreview}
                  alt="Nail"
                  className="w-full h-auto object-contain max-h-[500px] bg-gray-900"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
              </div>

              {analyzing && (
                <div className="mb-6">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-semibold text-teal-600 dark:text-teal-400">
                      Analyzing...
                    </span>
                    <span className="text-sm font-semibold text-teal-600 dark:text-teal-400">
                      {progress}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3 overflow-hidden">
                    <div 
                      className="bg-gradient-to-r from-teal-600 to-cyan-600 h-3 rounded-full transition-all duration-300 ease-out"
                      style={{ width: `${progress}%` }}
                    >
                      <div className="h-full w-full bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer"></div>
                    </div>
                  </div>
                  <p className="text-center text-sm text-gray-600 dark:text-gray-400 mt-3">
                    AI is processing your image...
                  </p>
                </div>
              )}

              <div className="flex gap-4">
                <button
                  onClick={handleAnalyze}
                  disabled={analyzing}
                  className="flex-1 bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700 disabled:from-gray-400 disabled:to-gray-500 disabled:cursor-not-allowed text-white font-bold py-4 px-6 rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl disabled:shadow-none flex items-center justify-center gap-2"
                >
                  {analyzing ? (
                    <>
                      <svg className="animate-spin h-6 w-6" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      <span>Analyzing...</span>
                    </>
                  ) : (
                    <>
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                      </svg>
                      <span>Analyze Now</span>
                    </>
                  )}
                </button>
                <button
                  onClick={() => {
                    if (imagePreview && imagePreview.startsWith('blob:')) {
                      URL.revokeObjectURL(imagePreview)
                    }
                    setImagePreview(null)
                    setUploadedFile(null)
                    setImageData(null)
                    setShowCamera(false)
                  }}
                  className="flex-1 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-800 dark:text-white font-bold py-4 px-6 rounded-xl transition-all duration-300 disabled:opacity-50"
                  disabled={analyzing}
                >
                  Retake
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Tips Section */}
        <div className="mt-8 bg-blue-50 dark:bg-blue-900/20 rounded-2xl p-6 border border-blue-200 dark:border-blue-800">
          <h3 className="font-bold text-lg mb-4 text-blue-900 dark:text-blue-300 flex items-center gap-2">
            <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
            </svg>
            Tips for Best Results
          </h3>
          <ul className="grid md:grid-cols-2 gap-3 text-blue-800 dark:text-blue-200">
            <li className="flex items-start gap-2">
              <svg className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <span>Ensure good, natural lighting</span>
            </li>
            <li className="flex items-start gap-2">
              <svg className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <span>Keep nails clean and dry</span>
            </li>
            <li className="flex items-start gap-2">
              <svg className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <span>Capture all fingers clearly</span>
            </li>
            <li className="flex items-start gap-2">
              <svg className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <span>Avoid blurry or shaky images</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  )
}
