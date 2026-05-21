import { Link, useLocation } from 'react-router-dom'
import { Home, BookOpen, BarChart3, Brain } from 'lucide-react'

const Navbar = ({ user }) => {
  const location = useLocation()
  
  const navItems = [
    { path: '/', icon: Home, label: 'Home' },
    { path: '/quiz', icon: Brain, label: 'Quiz' },
    { path: '/vocabulary', icon: BookOpen, label: 'Vocabulary' },
    { path: '/stats', icon: BarChart3, label: 'Stats' },
  ]

  return (
    <nav className="bg-white shadow-lg border-b-4 border-japanese-red">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <div className="w-10 h-10 bg-gradient-to-r from-japanese-red to-primary-500 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-xl">日</span>
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-800">JLPT Master</h1>
              <p className="text-xs text-gray-500">Learn Japanese Fast</p>
            </div>
          </Link>

          {/* Navigation Links */}
          <div className="hidden md:flex space-x-1">
            {navItems.map(({ path, icon: Icon, label }) => (
              <Link
                key={path}
                to={path}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-all duration-200 ${
                  location.pathname === path
                    ? 'bg-primary-500 text-white shadow-lg'
                    : 'text-gray-600 hover:bg-gray-100 hover:text-primary-600'
                }`}
              >
                <Icon size={18} />
                <span className="font-medium">{label}</span>
              </Link>
            ))}
          </div>

          {/* User Info */}
          <div className="flex items-center space-x-4">
            <div className="text-right">
              <p className="text-sm font-medium text-gray-800">{user.name}</p>
              <p className="text-xs text-gray-500">Level {user.level}</p>
            </div>
            <div className="w-10 h-10 bg-gradient-to-r from-primary-500 to-primary-600 rounded-full flex items-center justify-center">
              <span className="text-white font-bold">{user.name[0]}</span>
            </div>
          </div>
        </div>

        {/* Mobile Navigation */}
        <div className="md:hidden flex justify-around py-2 border-t">
          {navItems.map(({ path, icon: Icon, label }) => (
            <Link
              key={path}
              to={path}
              className={`flex flex-col items-center space-y-1 p-2 rounded-lg ${
                location.pathname === path
                  ? 'text-primary-600'
                  : 'text-gray-500'
              }`}
            >
              <Icon size={20} />
              <span className="text-xs font-medium">{label}</span>
            </Link>
          ))}
        </div>
      </div>
    </nav>
  )
}

export default Navbar