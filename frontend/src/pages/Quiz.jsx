import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Play, RotateCcw, CheckCircle, XCircle, Clock, Trophy } from 'lucide-react'

const Quiz = ({ user }) => {
  const [searchParams] = useSearchParams()
  const [quiz, setQuiz] = useState(null)
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [answers, setAnswers] = useState([])
  const [selectedAnswer, setSelectedAnswer] = useState('')
  const [showResult, setShowResult] = useState(false)
  const [quizResult, setQuizResult] = useState(null)
  const [timeLeft, setTimeLeft] = useState(0)
  const [quizStarted, setQuizStarted] = useState(false)

  const defaultLevel = searchParams.get('level') || user.level || 'N5'
  const [settings, setSettings] = useState({
    level: defaultLevel,
    mode: 'mixed',
    count: 10,
    timeLimit: 300 // 5 minutes
  })

  useEffect(() => {
    let timer
    if (quizStarted && timeLeft > 0 && !showResult) {
      timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000)
    } else if (timeLeft === 0 && quizStarted) {
      handleQuizSubmit()
    }
    return () => clearTimeout(timer)
  }, [timeLeft, quizStarted, showResult])

  const startQuiz = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/quiz/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings)
      })
      const data = await response.json()
      setQuiz(data)
      setCurrentQuestion(0)
      setAnswers([])
      setSelectedAnswer('')
      setShowResult(false)
      setQuizResult(null)
      setTimeLeft(settings.timeLimit)
      setQuizStarted(true)
    } catch (error) {
      console.error('Error starting quiz:', error)
    }
  }

  const handleAnswerSelect = (answer) => {
    setSelectedAnswer(answer)
  }

  const handleNextQuestion = () => {
    const newAnswers = [...answers]
    newAnswers[currentQuestion] = {
      question_id: quiz.questions[currentQuestion].id,
      user_answer: selectedAnswer,
      correct_answer: quiz.questions[currentQuestion].answer,
      is_correct: selectedAnswer === quiz.questions[currentQuestion].answer
    }
    setAnswers(newAnswers)
    setSelectedAnswer('')

    if (currentQuestion + 1 < quiz.questions.length) {
      setCurrentQuestion(currentQuestion + 1)
    } else {
      handleQuizSubmit(newAnswers)
    }
  }

  const handleQuizSubmit = async (finalAnswers = answers) => {
    try {
      const response = await fetch('http://localhost:5000/api/quiz/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          quiz_id: quiz.quiz_id,
          level: settings.level,
          answers: finalAnswers
        })
      })
      const result = await response.json()
      setQuizResult(result)
      setShowResult(true)
      setQuizStarted(false)
    } catch (error) {
      console.error('Error submitting quiz:', error)
    }
  }

  const resetQuiz = () => {
    setQuiz(null)
    setQuizStarted(false)
    setShowResult(false)
    setCurrentQuestion(0)
    setAnswers([])
    setSelectedAnswer('')
    setQuizResult(null)
  }

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  if (showResult && quizResult) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="card text-center">
          <div className="mb-6">
            {quizResult.passed ? (
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Trophy className="text-green-600" size={40} />
              </div>
            ) : (
              <div className="w-20 h-20 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <RotateCcw className="text-orange-600" size={40} />
              </div>
            )}
            <h2 className="text-3xl font-bold text-gray-800 mb-2">Quiz Complete!</h2>
            <p className="text-lg text-gray-600">{quizResult.message}</p>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="text-2xl font-bold text-gray-800">{quizResult.score}</div>
              <div className="text-sm text-gray-600">Correct Answers</div>
            </div>
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="text-2xl font-bold text-gray-800">{quizResult.accuracy}%</div>
              <div className="text-sm text-gray-600">Accuracy</div>
            </div>
          </div>

          <div className="space-y-4 mb-6">
            <h3 className="text-lg font-semibold text-gray-800">Review Answers</h3>
            {answers.map((answer, index) => (
              <div key={index} className={`p-3 rounded-lg border-l-4 ${
                answer.is_correct ? 'border-green-500 bg-green-50' : 'border-red-500 bg-red-50'
              }`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    {answer.is_correct ? (
                      <CheckCircle className="text-green-600" size={20} />
                    ) : (
                      <XCircle className="text-red-600" size={20} />
                    )}
                    <span className="font-medium">Question {index + 1}</span>
                  </div>
                  <div className="text-right text-sm">
                    <div>Your answer: <span className="font-medium">{answer.user_answer}</span></div>
                    {!answer.is_correct && (
                      <div className="text-green-600">Correct: {answer.correct_answer}</div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="flex space-x-4">
            <button onClick={startQuiz} className="btn-primary flex-1">
              Try Again
            </button>
            <button onClick={resetQuiz} className="bg-gray-500 text-white px-6 py-3 rounded-lg font-medium hover:bg-gray-600 transition-colors flex-1">
              New Quiz
            </button>
          </div>
        </div>
      </div>
    )
  }

  if (quiz && quizStarted) {
    const question = quiz.questions[currentQuestion]
    const progress = ((currentQuestion + 1) / quiz.questions.length) * 100

    return (
      <div className="max-w-2xl mx-auto">
        {/* Quiz Header */}
        <div className="card mb-6">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h2 className="text-xl font-semibold text-gray-800">
                Question {currentQuestion + 1} of {quiz.questions.length}
              </h2>
              <p className="text-sm text-gray-600">Level {quiz.level} • {quiz.mode}</p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2 text-gray-600">
                <Clock size={16} />
                <span className="font-mono">{formatTime(timeLeft)}</span>
              </div>
            </div>
          </div>
          
          {/* Progress Bar */}
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-primary-500 h-2 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </div>

        {/* Question */}
        <div className="card">
          <div className="text-center mb-8">
            <div className="mb-4">
              <div className="text-sm text-gray-500 mb-2">
                {question.mode === 'jp_to_en' ? 'Japanese → English' : 'English → Japanese'}
              </div>
              <div className="japanese-text text-4xl mb-2">{question.question}</div>
              {question.reading && (
                <div className="text-lg text-gray-600">{question.reading}</div>
              )}
            </div>
          </div>

          {/* Answer Options */}
          <div className="space-y-3 mb-6">
            {question.options.map((option, index) => (
              <button
                key={index}
                onClick={() => handleAnswerSelect(option)}
                className={`w-full p-4 text-left rounded-lg border-2 transition-all duration-200 ${
                  selectedAnswer === option
                    ? 'border-primary-500 bg-primary-50 text-primary-700'
                    : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                    selectedAnswer === option
                      ? 'border-primary-500 bg-primary-500'
                      : 'border-gray-300'
                  }`}>
                    {selectedAnswer === option && (
                      <div className="w-2 h-2 bg-white rounded-full"></div>
                    )}
                  </div>
                  <span className="text-lg">{option}</span>
                </div>
              </button>
            ))}
          </div>

          {/* Next Button */}
          <button
            onClick={handleNextQuestion}
            disabled={!selectedAnswer}
            className="btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {currentQuestion + 1 === quiz.questions.length ? 'Finish Quiz' : 'Next Question'}
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="card">
        <h1 className="text-3xl font-bold text-gray-800 mb-6 text-center">Start New Quiz</h1>
        
        <div className="space-y-6">
          {/* Level Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">JLPT Level</label>
            <div className="grid grid-cols-5 gap-2">
              {['N5', 'N4', 'N3', 'N2', 'N1'].map((level) => (
                <button
                  key={level}
                  onClick={() => setSettings({...settings, level})}
                  className={`p-3 rounded-lg border-2 font-medium transition-all ${
                    settings.level === level
                      ? 'border-primary-500 bg-primary-50 text-primary-700'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  {level}
                </button>
              ))}
            </div>
          </div>

          {/* Mode Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Quiz Mode</label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { value: 'jp_to_en', label: 'JP → EN' },
                { value: 'en_to_jp', label: 'EN → JP' },
                { value: 'mixed', label: 'Mixed' }
              ].map((mode) => (
                <button
                  key={mode.value}
                  onClick={() => setSettings({...settings, mode: mode.value})}
                  className={`p-3 rounded-lg border-2 font-medium transition-all ${
                    settings.mode === mode.value
                      ? 'border-primary-500 bg-primary-50 text-primary-700'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  {mode.label}
                </button>
              ))}
            </div>
          </div>

          {/* Question Count */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Number of Questions</label>
            <select
              value={settings.count}
              onChange={(e) => setSettings({...settings, count: parseInt(e.target.value)})}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            >
              <option value={5}>5 Questions</option>
              <option value={10}>10 Questions</option>
              <option value={15}>15 Questions</option>
              <option value={20}>20 Questions</option>
            </select>
          </div>

          {/* Time Limit */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Time Limit</label>
            <select
              value={settings.timeLimit}
              onChange={(e) => setSettings({...settings, timeLimit: parseInt(e.target.value)})}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            >
              <option value={180}>3 Minutes</option>
              <option value={300}>5 Minutes</option>
              <option value={600}>10 Minutes</option>
              <option value={0}>No Limit</option>
            </select>
          </div>

          <button onClick={startQuiz} className="btn-primary w-full flex items-center justify-center">
            <Play className="mr-2" size={20} />
            Start Quiz
          </button>
        </div>
      </div>
    </div>
  )
}

export default Quiz