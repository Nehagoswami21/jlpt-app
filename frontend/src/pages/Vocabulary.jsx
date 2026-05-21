import { useState, useEffect } from 'react'
import { Search, Filter, BookOpen, Volume2 } from 'lucide-react'

const Vocabulary = () => {
  const [vocabulary, setVocabulary] = useState([])
  const [filteredVocab, setFilteredVocab] = useState([])
  const [selectedLevel, setSelectedLevel] = useState('N5')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedPos, setSelectedPos] = useState('all')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetchVocabulary(selectedLevel)
  }, [selectedLevel])

  useEffect(() => {
    filterVocabulary()
  }, [vocabulary, searchQuery, selectedPos])

  const fetchVocabulary = async (level) => {
    setLoading(true)
    try {
      const response = await fetch(`http://localhost:5000/api/vocabulary/${level}`)
      const data = await response.json()
      setVocabulary(data.words || [])
    } catch (error) {
      console.error('Error fetching vocabulary:', error)
      setVocabulary([])
    } finally {
      setLoading(false)
    }
  }

  const filterVocabulary = () => {
    let filtered = vocabulary

    // Filter by search query
    if (searchQuery) {
      filtered = filtered.filter(word =>
        word.word.toLowerCase().includes(searchQuery.toLowerCase()) ||
        word.reading.toLowerCase().includes(searchQuery.toLowerCase()) ||
        word.meaning.toLowerCase().includes(searchQuery.toLowerCase())
      )
    }

    // Filter by part of speech
    if (selectedPos !== 'all') {
      filtered = filtered.filter(word => word.pos === selectedPos)
    }

    setFilteredVocab(filtered)
  }

  const handleSearch = async () => {
    if (!searchQuery.trim()) return

    setLoading(true)
    try {
      const response = await fetch(`http://localhost:5000/api/search?q=${encodeURIComponent(searchQuery)}`)
      const data = await response.json()
      setVocabulary(data.results || [])
      setSelectedLevel('all')
    } catch (error) {
      console.error('Error searching:', error)
    } finally {
      setLoading(false)
    }
  }

  const speakWord = (text) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text)
      utterance.lang = 'ja-JP'
      utterance.rate = 0.8
      speechSynthesis.speak(utterance)
    }
  }

  const getUniquePos = () => {
    const posSet = new Set(vocabulary.map(word => word.pos))
    return Array.from(posSet).sort()
  }

  const getLevelBadgeClass = (level) => {
    const classes = {
      'N5': 'level-n5',
      'N4': 'level-n4', 
      'N3': 'level-n3',
      'N2': 'level-n2',
      'N1': 'level-n1'
    }
    return `level-badge ${classes[level] || 'level-n5'}`
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-800 mb-4">JLPT Vocabulary</h1>
        <p className="text-lg text-gray-600">Explore and learn Japanese vocabulary by JLPT level</p>
      </div>

      {/* Controls */}
      <div className="card">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Level Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Level</label>
            <select
              value={selectedLevel}
              onChange={(e) => setSelectedLevel(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            >
              <option value="N5">N5 - Beginner</option>
              <option value="N4">N4 - Elementary</option>
              <option value="N3">N3 - Intermediate</option>
              <option value="N2">N2 - Upper Intermediate</option>
              <option value="N1">N1 - Advanced</option>
            </select>
          </div>

          {/* Search */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Search</label>
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                placeholder="Search words..."
                className="w-full p-3 pl-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
              <Search className="absolute left-3 top-3.5 text-gray-400" size={16} />
            </div>
          </div>

          {/* Part of Speech Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Part of Speech</label>
            <select
              value={selectedPos}
              onChange={(e) => setSelectedPos(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            >
              <option value="all">All Types</option>
              {getUniquePos().map(pos => (
                <option key={pos} value={pos}>{pos}</option>
              ))}
            </select>
          </div>

          {/* Search Button */}
          <div className="flex items-end">
            <button
              onClick={handleSearch}
              className="btn-primary w-full flex items-center justify-center"
            >
              <Search className="mr-2" size={16} />
              Search All
            </button>
          </div>
        </div>
      </div>

      {/* Results Summary */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <h2 className="text-xl font-semibold text-gray-800">
            {selectedLevel === 'all' ? 'Search Results' : `Level ${selectedLevel}`}
          </h2>
          <span className="text-gray-600">
            {filteredVocab.length} word{filteredVocab.length !== 1 ? 's' : ''}
          </span>
        </div>
        {searchQuery && (
          <button
            onClick={() => {
              setSearchQuery('')
              fetchVocabulary(selectedLevel)
            }}
            className="text-primary-600 hover:text-primary-700 font-medium"
          >
            Clear Search
          </button>
        )}
      </div>

      {/* Loading */}
      {loading && (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mx-auto"></div>
          <p className="text-gray-600 mt-4">Loading vocabulary...</p>
        </div>
      )}

      {/* Vocabulary Grid */}
      {!loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredVocab.map((word, index) => (
            <div key={index} className="card hover:shadow-lg transition-shadow">
              <div className="flex justify-between items-start mb-3">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-2">
                    <div className="japanese-text text-2xl">{word.word}</div>
                    <button
                      onClick={() => speakWord(word.word)}
                      className="p-1 text-gray-400 hover:text-primary-600 transition-colors"
                      title="Pronounce"
                    >
                      <Volume2 size={16} />
                    </button>
                  </div>
                  <div className="text-gray-600 mb-1">{word.reading}</div>
                  <div className="text-lg font-medium text-gray-800 mb-2">{word.meaning}</div>
                </div>
                {word.level && (
                  <span className={getLevelBadgeClass(word.level)}>
                    {word.level}
                  </span>
                )}
              </div>
              
              <div className="flex justify-between items-center text-sm">
                <span className="text-gray-500 capitalize">{word.pos}</span>
                {word.frequency && (
                  <div className="flex items-center space-x-1">
                    <div className="w-2 h-2 bg-primary-500 rounded-full"></div>
                    <span className="text-gray-500">Freq: {word.frequency}</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Empty State */}
      {!loading && filteredVocab.length === 0 && (
        <div className="text-center py-12">
          <BookOpen className="mx-auto h-12 w-12 text-gray-400 mb-4" />
          <h3 className="text-lg font-medium text-gray-800 mb-2">No vocabulary found</h3>
          <p className="text-gray-600">
            {searchQuery 
              ? 'Try adjusting your search terms or filters'
              : 'No vocabulary available for this level'
            }
          </p>
        </div>
      )}
    </div>
  )
}

export default Vocabulary