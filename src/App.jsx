import { useState } from 'react'
import HandAdvisor from './components/HandAdvisor'
import Quiz from './components/Quiz'
import SessionTracker from './components/SessionTracker'
import './App.css'

function App() {
  const [currentPage, setCurrentPage] = useState('advisor')

  return (
    <div className="app">
      <header className="app-header">
        <h1>Poker GTO Trainer</h1>
        <nav className="nav">
          <button 
            className={currentPage === 'advisor' ? 'active' : ''} 
            onClick={() => setCurrentPage('advisor')}
          >
            Hand Advisor
          </button>
          <button 
            className={currentPage === 'quiz' ? 'active' : ''} 
            onClick={() => setCurrentPage('quiz')}
          >
            Quiz Mode
          </button>
          <button 
            className={currentPage === 'tracker' ? 'active' : ''} 
            onClick={() => setCurrentPage('tracker')}
          >
            Session Tracker
        </button>
        </nav>
      </header>

      <main className="app-main">
        {currentPage === 'advisor' && <HandAdvisor />}
        {currentPage === 'quiz' && <Quiz />}
        {currentPage === 'tracker' && <SessionTracker />}
      </main>
      </div>
  )
}

export default App
