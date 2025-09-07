import { useState, useEffect } from 'react'

const SessionTracker = () => {
  const [sessions, setSessions] = useState([])
  const [newSession, setNewSession] = useState({
    date: new Date().toISOString().split('T')[0],
    buyIn: '',
    cashOut: '',
    hours: '',
    location: '',
    gameType: 'NLHE',
    stakes: '',
    notes: ''
  })
  const [loading, setLoading] = useState(false)

  const gameTypes = ['NLHE', 'PLO', 'Mixed Games', 'Tournament']
  const stakes = ['1/2', '2/5', '5/10', '10/25', '25/50', 'Tournament']

  const addSession = async () => {
    if (!newSession.buyIn || !newSession.cashOut || !newSession.hours) {
      alert('Please fill in buy-in, cash-out, and hours')
      return
    }

    const session = {
      ...newSession,
      profit: parseFloat(newSession.cashOut) - parseFloat(newSession.buyIn),
      hourlyRate: (parseFloat(newSession.cashOut) - parseFloat(newSession.buyIn)) / parseFloat(newSession.hours),
      id: Date.now()
    }

    setLoading(true)
    try {
      const response = await fetch('/api/session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(session)
      })

      if (response.ok) {
        setSessions([session, ...sessions])
        setNewSession({
          date: new Date().toISOString().split('T')[0],
          buyIn: '',
          cashOut: '',
          hours: '',
          location: '',
          gameType: 'NLHE',
          stakes: '',
          notes: ''
        })
      }
    } catch (error) {
      console.error('Error saving session:', error)
      // Still add to local state even if API fails
      setSessions([session, ...sessions])
    } finally {
      setLoading(false)
    }
  }

  const calculateStats = () => {
    if (sessions.length === 0) return null

    const totalSessions = sessions.length
    const winningSessions = sessions.filter(s => s.profit > 0).length
    const totalProfit = sessions.reduce((sum, s) => sum + s.profit, 0)
    const totalHours = sessions.reduce((sum, s) => sum + parseFloat(s.hours), 0)
    const avgHourlyRate = totalHours > 0 ? totalProfit / totalHours : 0
    const winRate = (winningSessions / totalSessions) * 100

    return {
      totalSessions,
      winningSessions,
      totalProfit,
      totalHours,
      avgHourlyRate,
      winRate
    }
  }

  const stats = calculateStats()

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
      <h2 style={{ textAlign: 'center', color: '#333', marginBottom: '30px' }}>
        Session Tracker
      </h2>

      {/* Stats Display */}
      {stats && (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '15px',
          marginBottom: '30px'
        }}>
          <div style={{
            padding: '20px',
            backgroundColor: '#d4edda',
            borderRadius: '8px',
            textAlign: 'center',
            border: '2px solid #c3e6cb'
          }}>
            <h3 style={{ margin: '0 0 10px 0', color: '#155724' }}>Total Profit</h3>
            <p style={{ margin: '0', fontSize: '24px', fontWeight: 'bold', color: stats.totalProfit >= 0 ? '#155724' : '#721c24' }}>
              ${stats.totalProfit.toFixed(2)}
            </p>
          </div>
          
          <div style={{
            padding: '20px',
            backgroundColor: '#d1ecf1',
            borderRadius: '8px',
            textAlign: 'center',
            border: '2px solid #bee5eb'
          }}>
            <h3 style={{ margin: '0 0 10px 0', color: '#0c5460' }}>Win Rate</h3>
            <p style={{ margin: '0', fontSize: '24px', fontWeight: 'bold', color: '#0c5460' }}>
              {stats.winRate.toFixed(1)}%
            </p>
          </div>
          
          <div style={{
            padding: '20px',
            backgroundColor: '#fff3cd',
            borderRadius: '8px',
            textAlign: 'center',
            border: '2px solid #ffeaa7'
          }}>
            <h3 style={{ margin: '0 0 10px 0', color: '#856404' }}>Hourly Rate</h3>
            <p style={{ margin: '0', fontSize: '24px', fontWeight: 'bold', color: '#856404' }}>
              ${stats.avgHourlyRate.toFixed(2)}/hr
            </p>
          </div>
          
          <div style={{
            padding: '20px',
            backgroundColor: '#f8d7da',
            borderRadius: '8px',
            textAlign: 'center',
            border: '2px solid #f5c6cb'
          }}>
            <h3 style={{ margin: '0 0 10px 0', color: '#721c24' }}>Sessions</h3>
            <p style={{ margin: '0', fontSize: '24px', fontWeight: 'bold', color: '#721c24' }}>
              {stats.totalSessions}
            </p>
          </div>
        </div>
      )}

      {/* Add Session Form */}
      <div style={{
        padding: '25px',
        backgroundColor: 'white',
        borderRadius: '10px',
        border: '2px solid #e9ecef',
        marginBottom: '30px'
      }}>
        <h3 style={{ margin: '0 0 20px 0', color: '#333' }}>Add New Session</h3>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#555' }}>Date:</label>
            <input
              type="date"
              value={newSession.date}
              onChange={(e) => setNewSession({...newSession, date: e.target.value})}
              style={{
                padding: '10px',
                border: '2px solid #ddd',
                borderRadius: '6px',
                width: '100%',
                fontSize: '14px'
              }}
            />
          </div>
          
          <div>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#555' }}>Buy-in ($):</label>
            <input
              type="number"
              value={newSession.buyIn}
              onChange={(e) => setNewSession({...newSession, buyIn: e.target.value})}
              placeholder="e.g., 200"
              style={{
                padding: '10px',
                border: '2px solid #ddd',
                borderRadius: '6px',
                width: '100%',
                fontSize: '14px'
              }}
            />
          </div>
          
          <div>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#555' }}>Cash-out ($):</label>
            <input
              type="number"
              value={newSession.cashOut}
              onChange={(e) => setNewSession({...newSession, cashOut: e.target.value})}
              placeholder="e.g., 350"
              style={{
                padding: '10px',
                border: '2px solid #ddd',
                borderRadius: '6px',
                width: '100%',
                fontSize: '14px'
              }}
            />
          </div>
          
          <div>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#555' }}>Hours:</label>
            <input
              type="number"
              step="0.5"
              value={newSession.hours}
              onChange={(e) => setNewSession({...newSession, hours: e.target.value})}
              placeholder="e.g., 4.5"
              style={{
                padding: '10px',
                border: '2px solid #ddd',
                borderRadius: '6px',
                width: '100%',
                fontSize: '14px'
              }}
            />
          </div>
          
          <div>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#555' }}>Game Type:</label>
            <select
              value={newSession.gameType}
              onChange={(e) => setNewSession({...newSession, gameType: e.target.value})}
              style={{
                padding: '10px',
                border: '2px solid #ddd',
                borderRadius: '6px',
                width: '100%',
                fontSize: '14px'
              }}
            >
              {gameTypes.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>
          
          <div>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#555' }}>Stakes:</label>
            <select
              value={newSession.stakes}
              onChange={(e) => setNewSession({...newSession, stakes: e.target.value})}
              style={{
                padding: '10px',
                border: '2px solid #ddd',
                borderRadius: '6px',
                width: '100%',
                fontSize: '14px'
              }}
            >
              <option value="">Select stakes</option>
              {stakes.map(stake => (
                <option key={stake} value={stake}>{stake}</option>
              ))}
            </select>
          </div>
        </div>
        
        <div style={{ marginTop: '15px' }}>
          <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#555' }}>Location:</label>
          <input
            type="text"
            value={newSession.location}
            onChange={(e) => setNewSession({...newSession, location: e.target.value})}
            placeholder="e.g., Bellagio, Online"
            style={{
              padding: '10px',
              border: '2px solid #ddd',
              borderRadius: '6px',
              width: '100%',
              fontSize: '14px'
            }}
          />
        </div>
        
        <div style={{ marginTop: '15px' }}>
          <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#555' }}>Notes:</label>
          <textarea
            value={newSession.notes}
            onChange={(e) => setNewSession({...newSession, notes: e.target.value})}
            placeholder="Session notes, key hands, etc."
            rows="3"
            style={{
              padding: '10px',
              border: '2px solid #ddd',
              borderRadius: '6px',
              width: '100%',
              fontSize: '14px',
              resize: 'vertical'
            }}
          />
        </div>
        
        <button
          onClick={addSession}
          disabled={loading}
          style={{
            marginTop: '20px',
            padding: '12px 24px',
            backgroundColor: '#28a745',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            fontSize: '16px',
            fontWeight: 'bold',
            cursor: loading ? 'not-allowed' : 'pointer',
            opacity: loading ? 0.7 : 1
          }}
        >
          {loading ? 'Saving...' : 'Add Session'}
        </button>
      </div>

      {/* Sessions List */}
      {sessions.length > 0 && (
        <div>
          <h3 style={{ margin: '0 0 20px 0', color: '#333' }}>Recent Sessions</h3>
          <div style={{ display: 'grid', gap: '15px' }}>
            {sessions.map(session => (
              <div
                key={session.id}
                style={{
                  padding: '20px',
                  backgroundColor: 'white',
                  borderRadius: '8px',
                  border: '2px solid #e9ecef',
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                  gap: '15px',
                  alignItems: 'center'
                }}
              >
                <div>
                  <strong>Date:</strong> {new Date(session.date).toLocaleDateString()}
                </div>
                <div>
                  <strong>Profit:</strong> 
                  <span style={{ 
                    color: session.profit >= 0 ? '#155724' : '#721c24',
                    fontWeight: 'bold',
                    marginLeft: '5px'
                  }}>
                    ${session.profit.toFixed(2)}
                  </span>
                </div>
                <div>
                  <strong>Hours:</strong> {session.hours}
                </div>
                <div>
                  <strong>Rate:</strong> ${session.hourlyRate.toFixed(2)}/hr
                </div>
                <div>
                  <strong>Game:</strong> {session.gameType} {session.stakes}
                </div>
                {session.location && (
                  <div>
                    <strong>Location:</strong> {session.location}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default SessionTracker 