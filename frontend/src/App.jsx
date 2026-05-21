import { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import Quiz from './pages/Quiz'
import Vocabulary from './pages/Vocabulary'
import Stats from './pages/Stats'
import './App.css'

function App() {
  const [user, setUser] = useState({
    name: 'Student',
    level: 'N5',
    score: 0
  })

  return (
    <Router>
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-orange-50">
        <Navbar user={user} />
        <main className="container mx-auto px-4 py-8">
          <Routes>
            <Route path="/" element={<Home user={user} />} />
            <Route path="/quiz" element={<Quiz user={user} />} />
            <Route path="/vocabulary" element={<Vocabulary />} />
            <Route path="/stats" element={<Stats />} />
          </Routes>
        </main>
      </div>
    </Router>
  )
}

export default App