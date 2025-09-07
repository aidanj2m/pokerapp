import { useState } from 'react'

const Quiz = () => {
  const [currentQuestion, setCurrentQuestion] = useState(null)
  const [selectedAnswer, setSelectedAnswer] = useState(null)
  const [showResult, setShowResult] = useState(false)
  const [score, setScore] = useState(0)
  const [totalQuestions, setTotalQuestions] = useState(0)
  const [loading, setLoading] = useState(false)

  const getQuestion = async () => {
    setLoading(true)
    setShowResult(false)
    setSelectedAnswer(null)
    
    try {
      const response = await fetch('/api/quiz', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        }
      })

      const data = await response.json()
      setCurrentQuestion(data)
    } catch (error) {
      console.error('Error getting question:', error)
      // Fallback question if API fails
      setCurrentQuestion({
        question: "You're on the button with A♠ K♠. UTG raises 3x. What's the GTO play?",
        options: ["Fold", "Call", "3-bet", "All-in"],
        correct_answer: 2,
        explanation: "AKs is a premium hand that should 3-bet for value and to isolate the raiser."
      })
    } finally {
      setLoading(false)
    }
  }

  const submitAnswer = () => {
    if (selectedAnswer === null) return

    const isCorrect = selectedAnswer === currentQuestion.correct_answer
    if (isCorrect) {
      setScore(score + 1)
    }
    setTotalQuestions(totalQuestions + 1)
    setShowResult(true)
  }

  const nextQuestion = () => {
    getQuestion()
  }

  return (
    <div style={{ maxWidth: '700px', margin: '0 auto' }}>
      <h2 style={{ textAlign: 'center', color: '#333', marginBottom: '30px' }}>
        GTO Quiz Mode
      </h2>

      {/* Score Display */}
      <div style={{ 
        textAlign: 'center', 
        marginBottom: '30px',
        padding: '15px',
        backgroundColor: '#f8f9fa',
        borderRadius: '8px',
        border: '2px solid #e9ecef'
      }}>
        <p style={{ margin: '0', fontSize: '18px', fontWeight: 'bold', color: '#333' }}>
          Score: {score}/{totalQuestions} ({totalQuestions > 0 ? Math.round((score/totalQuestions) * 100) : 0}%)
        </p>
      </div>

      {/* Get Question Button */}
      {!currentQuestion && (
        <div style={{ textAlign: 'center' }}>
          <button
            onClick={getQuestion}
            disabled={loading}
            style={{
              padding: '15px 30px',
              backgroundColor: '#667eea',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              fontSize: '18px',
              fontWeight: 'bold',
              cursor: loading ? 'not-allowed' : 'pointer',
              opacity: loading ? 0.7 : 1
            }}
          >
            {loading ? 'Loading Question...' : 'Start Quiz'}
          </button>
        </div>
      )}

      {/* Question Display */}
      {currentQuestion && (
        <div style={{ 
          padding: '25px',
          backgroundColor: 'white',
          borderRadius: '10px',
          border: '2px solid #e9ecef',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
        }}>
          <h3 style={{ 
            color: '#333', 
            marginBottom: '20px',
            fontSize: '18px',
            lineHeight: '1.5'
          }}>
            {currentQuestion.question}
          </h3>

          {/* Answer Options */}
          <div style={{ display: 'grid', gap: '10px', marginBottom: '20px' }}>
            {currentQuestion.options.map((option, index) => (
              <button
                key={index}
                onClick={() => !showResult && setSelectedAnswer(index)}
                disabled={showResult}
                style={{
                  padding: '15px',
                  border: '2px solid #ddd',
                  borderRadius: '8px',
                  backgroundColor: showResult 
                    ? index === currentQuestion.correct_answer 
                      ? '#d4edda' 
                      : index === selectedAnswer 
                        ? '#f8d7da' 
                        : '#f8f9fa'
                    : selectedAnswer === index 
                      ? '#667eea' 
                      : 'white',
                  color: showResult 
                    ? index === currentQuestion.correct_answer 
                      ? '#155724' 
                      : index === selectedAnswer 
                        ? '#721c24' 
                        : '#333'
                    : selectedAnswer === index 
                      ? 'white' 
                      : '#333',
                  fontSize: '16px',
                  cursor: showResult ? 'default' : 'pointer',
                  transition: 'all 0.3s ease',
                  textAlign: 'left'
                }}
              >
                {String.fromCharCode(65 + index)}. {option}
                {showResult && index === currentQuestion.correct_answer && (
                  <span style={{ marginLeft: '10px', fontWeight: 'bold' }}>✓ Correct</span>
                )}
                {showResult && index === selectedAnswer && index !== currentQuestion.correct_answer && (
                  <span style={{ marginLeft: '10px', fontWeight: 'bold' }}>✗ Your Answer</span>
                )}
              </button>
            ))}
          </div>

          {/* Submit/Next Buttons */}
          {!showResult ? (
            <button
              onClick={submitAnswer}
              disabled={selectedAnswer === null}
              style={{
                padding: '12px 24px',
                backgroundColor: selectedAnswer === null ? '#ccc' : '#28a745',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                fontSize: '16px',
                fontWeight: 'bold',
                cursor: selectedAnswer === null ? 'not-allowed' : 'pointer',
                width: '100%'
              }}
            >
              Submit Answer
            </button>
          ) : (
            <div style={{ display: 'grid', gap: '10px' }}>
              <div style={{
                padding: '15px',
                backgroundColor: '#d1ecf1',
                borderRadius: '8px',
                border: '1px solid #bee5eb'
              }}>
                <p style={{ margin: '0', color: '#0c5460', fontSize: '14px' }}>
                  <strong>Explanation:</strong> {currentQuestion.explanation}
                </p>
              </div>
              <button
                onClick={nextQuestion}
                style={{
                  padding: '12px 24px',
                  backgroundColor: '#667eea',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  fontSize: '16px',
                  fontWeight: 'bold',
                  cursor: 'pointer'
                }}
              >
                Next Question
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default Quiz 