import { useState, useEffect } from 'react'
import { TrendingUp, Target, Award, Calendar, BarChart3, Clock } from 'lucide-react'

const Stats = () => {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/stats')
      const data = await response.json()
      setStats(data)
    } catch (error) {
      console.error('Error fetching stats:', error)
    } finally {
      setLoading(false)
    }
  }

  const getAccuracyColor = (accuracy) => {
    if (accuracy >= 90) return 'text-green-600 bg-green-100'
    if (accuracy >= 80) return 'text-blue-600 bg-blue-100'
    if (accuracy >= 70) return 'text-yellow-600 bg-yellow-100'
    if (accuracy >= 60) return 'text-orange-600 bg-orange-100'
    return 'text-red-600 bg-red-100'
  }

  const getLevelProgress = (level) => {
    const levelStats = stats?.level_stats?.find(s => s.level === level)
    return levelStats ? levelStats.average_accuracy : 0
  }

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mx-auto"></div>
        <p className="text-gray-600 mt-4">Loading statistics...</p>
      </div>
    )
  }

  if (!stats) {
    return (
      <div className="text-center py-12">
        <BarChart3 className="mx-auto h-12 w-12 text-gray-400 mb-4" />
        <h3 className="text-lg font-medium text-gray-800 mb-2">No Statistics Available</h3>
        <p className="text-gray-600">Complete some quizzes to see your progress!</p>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-800 mb-4">Your Progress</h1>
        <p className="text-lg text-gray-600">Track your JLPT learning journey</p>
      </div>

      {/* Overall Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="card text-center">
          <div className="flex items-center justify-center w-12 h-12 bg-blue-100 rounded-lg mx-auto mb-4">
            <Target className="text-blue-600" size={24} />
          </div>
          <h3 className="text-3xl font-bold text-gray-800">{stats.total_quizzes}</h3>
          <p className="text-gray-600">Total Quizzes</p>
        </div>

        <div className="card text-center">
          <div className="flex items-center justify-center w-12 h-12 bg-green-100 rounded-lg mx-auto mb-4">
            <TrendingUp className="text-green-600" size={24} />
          </div>
          <h3 className="text-3xl font-bold text-gray-800">{stats.overall_accuracy}%</h3>
          <p className="text-gray-600">Overall Accuracy</p>
        </div>

        <div className="card text-center">
          <div className="flex items-center justify-center w-12 h-12 bg-purple-100 rounded-lg mx-auto mb-4">
            <Award className="text-purple-600" size={24} />
          </div>
          <h3 className="text-3xl font-bold text-gray-800">{stats.level_stats?.length || 0}</h3>
          <p className="text-gray-600">Levels Practiced</p>
        </div>

        <div className="card text-center">
          <div className="flex items-center justify-center w-12 h-12 bg-orange-100 rounded-lg mx-auto mb-4">
            <Calendar className="text-orange-600" size={24} />
          </div>
          <h3 className="text-3xl font-bold text-gray-800">
            {Object.values(stats.vocabulary_counts || {}).reduce((a, b) => a + b, 0)}
          </h3>
          <p className="text-gray-600">Total Vocabulary</p>
        </div>
      </div>

      {/* Level Progress */}
      <div className="card">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">Progress by Level</h2>
        <div className="space-y-4">
          {['N5', 'N4', 'N3', 'N2', 'N1'].map((level) => {
            const levelStat = stats.level_stats?.find(s => s.level === level)
            const accuracy = levelStat?.average_accuracy || 0
            const quizCount = levelStat?.quiz_count || 0
            const vocabCount = stats.vocabulary_counts?.[level] || 0

            return (
              <div key={level} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-white ${
                      level === 'N5' ? 'bg-green-500' :
                      level === 'N4' ? 'bg-blue-500' :
                      level === 'N3' ? 'bg-yellow-500' :
                      level === 'N2' ? 'bg-orange-500' : 'bg-red-500'
                    }`}>
                      {level}
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-800">{level}</h3>
                      <p className="text-sm text-gray-600">{vocabCount} vocabulary words</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getAccuracyColor(accuracy)}`}>
                      {accuracy}% accuracy
                    </div>
                    <p className="text-sm text-gray-600 mt-1">{quizCount} quiz{quizCount !== 1 ? 'es' : ''}</p>
                  </div>
                </div>
                
                {/* Progress Bar */}
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className={`h-2 rounded-full transition-all duration-500 ${
                      level === 'N5' ? 'bg-green-500' :
                      level === 'N4' ? 'bg-blue-500' :
                      level === 'N3' ? 'bg-yellow-500' :
                      level === 'N2' ? 'bg-orange-500' : 'bg-red-500'
                    }`}
                    style={{ width: `${Math.min(accuracy, 100)}%` }}
                  ></div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Recent Activity */}
      {stats.level_stats && stats.level_stats.length > 0 && (
        <div className="card">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">Recent Activity</h2>
          <div className="space-y-4">
            {stats.level_stats
              .sort((a, b) => new Date(b.last_practiced) - new Date(a.last_practiced))
              .slice(0, 5)
              .map((levelStat, index) => (
                <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-primary-500 rounded-full flex items-center justify-center">
                      <span className="text-white text-sm font-bold">{levelStat.level}</span>
                    </div>
                    <div>
                      <p className="font-medium text-gray-800">Level {levelStat.level} Quiz</p>
                      <p className="text-sm text-gray-600">
                        {levelStat.quiz_count} quiz{levelStat.quiz_count !== 1 ? 'es' : ''} completed
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-gray-800">{levelStat.average_accuracy}%</p>
                    <p className="text-sm text-gray-600">
                      {levelStat.last_practiced ? 
                        new Date(levelStat.last_practiced).toLocaleDateString() : 
                        'No date'
                      }
                    </p>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* Achievements */}
      <div className="card">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">Achievements</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* First Quiz */}
          <div className={`p-4 rounded-lg border-2 ${
            stats.total_quizzes > 0 ? 'border-green-500 bg-green-50' : 'border-gray-200 bg-gray-50'
          }`}>
            <div className="flex items-center space-x-3">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                stats.total_quizzes > 0 ? 'bg-green-500 text-white' : 'bg-gray-300 text-gray-600'
              }`}>
                🎯
              </div>
              <div>
                <h3 className="font-semibold text-gray-800">First Steps</h3>
                <p className="text-sm text-gray-600">Complete your first quiz</p>
              </div>
            </div>
          </div>

          {/* High Accuracy */}
          <div className={`p-4 rounded-lg border-2 ${
            stats.overall_accuracy >= 80 ? 'border-blue-500 bg-blue-50' : 'border-gray-200 bg-gray-50'
          }`}>
            <div className="flex items-center space-x-3">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                stats.overall_accuracy >= 80 ? 'bg-blue-500 text-white' : 'bg-gray-300 text-gray-600'
              }`}>
                🎖️
              </div>
              <div>
                <h3 className="font-semibold text-gray-800">High Achiever</h3>
                <p className="text-sm text-gray-600">Maintain 80%+ accuracy</p>
              </div>
            </div>
          </div>

          {/* Quiz Master */}
          <div className={`p-4 rounded-lg border-2 ${
            stats.total_quizzes >= 10 ? 'border-purple-500 bg-purple-50' : 'border-gray-200 bg-gray-50'
          }`}>
            <div className="flex items-center space-x-3">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                stats.total_quizzes >= 10 ? 'bg-purple-500 text-white' : 'bg-gray-300 text-gray-600'
              }`}>
                🏆
              </div>
              <div>
                <h3 className="font-semibold text-gray-800">Quiz Master</h3>
                <p className="text-sm text-gray-600">Complete 10 quizzes</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Stats