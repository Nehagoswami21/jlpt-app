import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Play, BookOpen, TrendingUp, Award, Zap, Target } from 'lucide-react'

const Home = ({ user }) => {
  const [stats, setStats] = useState(null)
  const [dailyWord, setDailyWord] = useState(null)

  useEffect(() => {
    fetchStats()
    fetchDailyWord()
  }, [])

  const fetchStats = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/stats')
      const data = await response.json()
      setStats(data)
    } catch (error) {
      console.error('Error fetching stats:', error)
    }
  }

  const fetchDailyWord = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/vocabulary/N5')
      const data = await response.json()
      const randomWord = data.words[Math.floor(Math.random() * data.words.length)]
      setDailyWord(randomWord)
    } catch (error) {
      console.error('Error fetching daily word:', error)
    }
  }

  const levels = [
    { name: 'N5', color: 'bg-green-500', description: 'Beginner', words: 800 },
    { name: 'N4', color: 'bg-blue-500', description: 'Elementary', words: 1500 },
    { name: 'N3', color: 'bg-yellow-500', description: 'Intermediate', words: 3700 },
    { name: 'N2', color: 'bg-orange-500', description: 'Upper Intermediate', words: 6000 },
    { name: 'N1', color: 'bg-red-500', description: 'Advanced', words: 10000 },
  ]

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <div className="text-center py-12">
        <h1 className="text-5xl font-bold text-gray-800 mb-4">
          Master Japanese with <span className="text-primary-600">JLPT</span>
        </h1>
        <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
          Interactive learning platform for JLPT preparation. Practice vocabulary, take quizzes, and track your progress.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link to="/quiz" className="btn-primary inline-flex items-center">
            <Play className="mr-2" size={20} />
            Start Quiz
          </Link>
          <Link to="/vocabulary" className="bg-white text-primary-600 border-2 border-primary-600 px-6 py-3 rounded-lg font-medium hover:bg-primary-50 transition-all duration-200 inline-flex items-center">
            <BookOpen className="mr-2" size={20} />
            Browse Vocabulary
          </Link>
        </div>
      </div>

      {/* Daily Word */}
      {dailyWord && (
        <div className="card max-w-md mx-auto text-center">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">📅 Word of the Day</h3>
          <div className="space-y-2">
            <div className="japanese-text text-4xl">{dailyWord.word}</div>
            <div className="text-lg text-gray-600">{dailyWord.reading}</div>
            <div className="text-xl font-medium text-primary-600">{dailyWord.meaning}</div>
            <div className="text-sm text-gray-500 capitalize">{dailyWord.pos}</div>
          </div>
        </div>
      )}

      {/* Quick Stats */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="card text-center">
            <div className="flex items-center justify-center w-12 h-12 bg-blue-100 rounded-lg mx-auto mb-4">
              <Target className="text-blue-600" size={24} />
            </div>
            <h3 className="text-2xl font-bold text-gray-800">{stats.total_quizzes}</h3>
            <p className="text-gray-600">Quizzes Completed</p>
          </div>
          <div className="card text-center">
            <div className="flex items-center justify-center w-12 h-12 bg-green-100 rounded-lg mx-auto mb-4">
              <TrendingUp className="text-green-600" size={24} />
            </div>
            <h3 className="text-2xl font-bold text-gray-800">{stats.overall_accuracy}%</h3>
            <p className="text-gray-600">Overall Accuracy</p>
          </div>
          <div className="card text-center">
            <div className="flex items-center justify-center w-12 h-12 bg-purple-100 rounded-lg mx-auto mb-4">
              <Award className="text-purple-600" size={24} />
            </div>
            <h3 className="text-2xl font-bold text-gray-800">{user.level}</h3>
            <p className="text-gray-600">Current Level</p>
          </div>
        </div>
      )}

      {/* JLPT Levels */}
      <div>
        <h2 className="text-3xl font-bold text-gray-800 mb-6 text-center">Choose Your Level</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          {levels.map((level) => (
            <Link
              key={level.name}
              to={`/quiz?level=${level.name}`}
              className="card hover:scale-105 transition-transform duration-200 text-center group"
            >
              <div className={`w-16 h-16 ${level.color} rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform`}>
                <span className="text-white font-bold text-xl">{level.name}</span>
              </div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">{level.description}</h3>
              <p className="text-sm text-gray-600 mb-4">~{level.words.toLocaleString()} words</p>
              <div className="flex items-center justify-center text-primary-600 group-hover:text-primary-700">
                <Zap size={16} className="mr-1" />
                <span className="text-sm font-medium">Start Learning</span>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Features */}
      <div className="bg-gradient-to-r from-primary-500 to-primary-600 rounded-2xl p-8 text-white">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold mb-4">Why Choose JLPT Master?</h2>
          <p className="text-primary-100 text-lg">The most effective way to prepare for JLPT exams</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="w-12 h-12 bg-white bg-opacity-20 rounded-lg flex items-center justify-center mx-auto mb-4">
              <Brain className="text-white" size={24} />
            </div>
            <h3 className="text-xl font-semibold mb-2">Smart Learning</h3>
            <p className="text-primary-100">AI-powered spaced repetition system</p>
          </div>
          <div className="text-center">
            <div className="w-12 h-12 bg-white bg-opacity-20 rounded-lg flex items-center justify-center mx-auto mb-4">
              <TrendingUp className="text-white" size={24} />
            </div>
            <h3 className="text-xl font-semibold mb-2">Track Progress</h3>
            <p className="text-primary-100">Detailed analytics and progress tracking</p>
          </div>
          <div className="text-center">
            <div className="w-12 h-12 bg-white bg-opacity-20 rounded-lg flex items-center justify-center mx-auto mb-4">
              <Award className="text-white" size={24} />
            </div>
            <h3 className="text-xl font-semibold mb-2">JLPT Ready</h3>
            <p className="text-primary-100">Official JLPT vocabulary and format</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Home