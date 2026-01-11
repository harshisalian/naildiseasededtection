import { Link, useLocation } from 'react-router-dom'

export default function Navbar() {
  const location = useLocation()
  
  const isActive = (path) => location.pathname === path

  return (
    <nav className="bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl shadow-lg sticky top-0 z-50 border-b border-gray-200 dark:border-gray-800">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16 sm:h-20">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-teal-600 to-cyan-600 rounded-xl blur-md opacity-50 group-hover:opacity-75 transition-opacity"></div>
              <div className="relative bg-gradient-to-r from-teal-600 to-cyan-600 p-2 rounded-xl">
                <svg className="w-6 h-6 sm:w-8 sm:h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
            </div>
            <div>
              <div className="text-lg sm:text-xl font-bold bg-gradient-to-r from-teal-600 to-cyan-600 bg-clip-text text-transparent">
                Nail Health
              </div>
              <div className="text-xs text-gray-500 dark:text-gray-400 hidden sm:block">AI-Powered Analysis</div>
            </div>
          </Link>
          
          <div className="flex items-center gap-1 sm:gap-2">
            <Link 
              to="/" 
              className={`px-3 sm:px-6 py-2 rounded-lg font-medium transition-all duration-300 text-sm sm:text-base ${
                isActive('/') 
                  ? 'bg-gradient-to-r from-teal-600 to-cyan-600 text-white shadow-lg' 
                  : 'text-gray-700 dark:text-gray-300 hover:bg-teal-50 dark:hover:bg-gray-800'
              }`}
            >
              Home
            </Link>
            <Link 
              to="/analysis" 
              className={`px-3 sm:px-6 py-2 rounded-lg font-medium transition-all duration-300 text-sm sm:text-base ${
                isActive('/analysis') 
                  ? 'bg-gradient-to-r from-teal-600 to-cyan-600 text-white shadow-lg' 
                  : 'text-gray-700 dark:text-gray-300 hover:bg-teal-50 dark:hover:bg-gray-800'
              }`}
            >
              Analyze
            </Link>
          </div>
        </div>
      </div>
    </nav>
  )
}
