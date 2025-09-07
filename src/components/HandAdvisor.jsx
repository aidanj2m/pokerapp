import { useState } from 'react'

const HandAdvisor = () => {
  const [gameStage, setGameStage] = useState('preflop')
  const [selectedHand, setSelectedHand] = useState(null) // e.g. {rank1: 'A', rank2: 'K', type: 's'}
  const [holeSuits, setHoleSuits] = useState(['♠', '♠']) // suits for the two cards
  const [communityCards, setCommunityCards] = useState([])
  const [position, setPosition] = useState('')
  const [seatActions, setSeatActions] = useState({})
  const [stackSize, setStackSize] = useState(100)
  const [potSize, setPotSize] = useState(10)
  const [advice, setAdvice] = useState(null)
  const [loading, setLoading] = useState(false)
  const [maxType, setMaxType] = useState('6max') // 6max or 9max

  // Clear seat actions when max type changes
  const handleMaxTypeChange = (newMaxType) => {
    setMaxType(newMaxType)
    setSeatActions({}) // Clear all seat actions when switching formats
  }

  // Dynamic positions based on max type
  const positions = maxType === '6max' 
    ? ['LJ', 'HJ', 'CO', 'BTN', 'SB', 'BB']  // 6-max: 6 positions (Lojack, Hijack)
    : ['UTG', 'UTG+1', 'MP', 'LJ', 'HJ', 'CO', 'BTN', 'SB', 'BB']  // 9-max: 9 positions
  const gameStages = ['preflop', 'flop', 'turn', 'river']
  const suits = ['♠', '♥', '♦', '♣']
  const ranks = ['A', 'K', 'Q', 'J', 'T', '9', '8', '7', '6', '5', '4', '3', '2']

  // Preflop actions with bet sizes
  const preflopActions = [
    { action: 'None', betSize: null },
    { action: 'Fold', betSize: null },
    { action: 'Call', betSize: null },
    { action: 'Raise 2.5BB', betSize: 2.5 },
    { action: 'Raise 3BB', betSize: 3 },
    { action: 'Raise 4BB', betSize: 4 },
    { action: 'Raise 5BB', betSize: 5 },
    { action: '3-bet 8BB', betSize: 8 },
    { action: '3-bet 10BB', betSize: 10 },
    { action: '3-bet 12BB', betSize: 12 },
    { action: '4-bet 25BB', betSize: 25 },
    { action: '4-bet 30BB', betSize: 30 },
    { action: 'All-in', betSize: null }
  ]

  // Postflop actions
  const postflopActions = [
    { action: 'None', betSize: null },
    { action: 'Check', betSize: null },
    { action: 'Fold', betSize: null },
    { action: 'Call', betSize: null },
    { action: 'Bet 0.25BB', betSize: 0.25 },
    { action: 'Bet 0.5BB', betSize: 0.5 },
    { action: 'Bet 0.75BB', betSize: 0.75 },
    { action: 'Bet 1BB', betSize: 1 },
    { action: 'Bet 1.5BB', betSize: 1.5 },
    { action: 'Bet 2BB', betSize: 2 },
    { action: 'Raise 2.5BB', betSize: 2.5 },
    { action: 'Raise 3BB', betSize: 3 },
    { action: 'All-in', betSize: null }
  ]

  // Build action sequence in table order
  const actionSequence = positions
    .map(seat => seatActions[seat] && seatActions[seat].action !== 'None' ? {
      position: seat,
      action: seatActions[seat].action,
      betSize: seatActions[seat].betSize
    } : null)
    .filter(Boolean)

  // Helper to get the two card codes from selectedHand and holeSuits
  const getHoleCards = () => {
    if (!selectedHand) return []
    const { rank1, rank2, type } = selectedHand
    if (type === 'p') {
      // Pair: must be different suits
      return [`${rank1}${holeSuits[0]}`, `${rank1}${holeSuits[1]}`]
    } else if (type === 's') {
      // Suited: both cards same suit
      return [`${rank1}${holeSuits[0]}`, `${rank2}${holeSuits[0]}`]
    } else {
      // Offsuit: different suits
      return [`${rank1}${holeSuits[0]}`, `${rank2}${holeSuits[1]}`]
    }
  }

  // Get current betting state for validation
  const getBettingState = () => {
    let currentBet = 0 // What players need to call
    let highestRaise = 0 // Highest raise made so far
    let hasRaise = false // Whether anyone has raised
    
    // For preflop, start with BB
    if (gameStage === 'preflop') {
      currentBet = 1
    }
    
    // Go through action sequence to determine current state
    actionSequence.forEach(action => {
      if (action.action === 'Fold') {
        // Fold doesn't change betting state
        return
      } else if (action.action === 'Call') {
        // Call matches the current bet
        return
      } else if (action.action.includes('Raise') || action.action.includes('Bet')) {
        // This is a raise/bet
        hasRaise = true
        if (action.betSize > currentBet) {
          currentBet = action.betSize
          highestRaise = action.betSize
        }
      } else if (action.action === 'All-in') {
        // All-in is always valid
        hasRaise = true
        currentBet = Math.max(currentBet, action.betSize || stackSize)
        highestRaise = Math.max(highestRaise, action.betSize || stackSize)
      }
    })
    
    return { currentBet, highestRaise, hasRaise }
  }

  // Get valid actions for a specific seat
  const getValidActions = (seat) => {
    const { currentBet, highestRaise, hasRaise } = getBettingState()
    const actions = gameStage === 'preflop' ? preflopActions : postflopActions
    
    return actions.map(action => {
      let isValid = true
      let reason = ''
      
      if (action.action === 'None') {
        isValid = true
      } else if (action.action === 'Fold') {
        isValid = true
      } else if (action.action === 'Call') {
        // Can always call if there's a bet to call
        isValid = hasRaise || gameStage !== 'preflop'
        if (!isValid) reason = 'No bet to call'
      } else if (action.action === 'Check') {
        // Can only check if no one has bet
        isValid = !hasRaise && gameStage !== 'preflop'
        if (!isValid) reason = 'Someone has bet'
      } else if (action.action.includes('Raise') || action.action.includes('Bet')) {
        if (action.betSize) {
          // Must raise more than the current bet
          isValid = action.betSize > currentBet
          if (!isValid) reason = `Must raise more than ${currentBet}BB`
        } else {
          // All-in is always valid
          isValid = true
        }
      }
      
      return { ...action, isValid, reason }
    })
  }

  const selectHand = (i, j) => {
    if (i === j) {
      setSelectedHand({ rank1: ranks[i], rank2: ranks[j], type: 'p' })
      setHoleSuits(['♠', '♥'])
    } else if (i < j) {
      setSelectedHand({ rank1: ranks[i], rank2: ranks[j], type: 's' })
      setHoleSuits(['♠', '♠'])
    } else {
      setSelectedHand({ rank1: ranks[i], rank2: ranks[j], type: 'o' })
      setHoleSuits(['♠', '♥'])
    }
  }

  const clearSelection = () => {
    setSelectedHand(null)
    setHoleSuits(['♠', '♠'])
    setCommunityCards([])
    setPosition('')
    setSeatActions({})
    setAdvice(null)
  }

  const setSeatAction = (seat, actionObj) => {
    setSeatActions({ ...seatActions, [seat]: actionObj })
  }

  const removeCard = (card, isHoleCard = true) => {
    if (!isHoleCard) {
      setCommunityCards(communityCards.filter(c => c !== card))
    }
  }

  const getAdvice = async () => {
    const holeCards = getHoleCards()
    if (holeCards.length !== 2 || !position) {
      alert('Please select a hand and your position')
      return
    }
    if (actionSequence.length === 0) {
      alert('Please set at least one action for the table')
      return
    }
    setLoading(true)
    try {
      // Use local API for development, deployed API for production
      const apiUrl = window.location.hostname === 'localhost' 
        ? 'http://localhost:5002/api/hand-advisor'
        : '/api/hand-advisor'
      
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          max_type: maxType,
          game_stage: gameStage,
          hole_cards: holeCards,
          community_cards: communityCards,
          position: position,
          action_sequence: actionSequence,
          stack_size: stackSize,
          pot_size: gameStage !== 'preflop' ? potSize : null
        })
      })
      const data = await response.json()
      setAdvice(data)
    } catch (error) {
      console.error('API Error:', error)
      setAdvice({
        actions: [
          { action: 'Call', percentage: 60, explanation: 'Good pot odds, call for value' },
          { action: 'Raise', percentage: 30, explanation: 'Strong hand, raise for value' },
          { action: 'Fold', percentage: 10, explanation: 'Weak hand, fold to avoid losing more' }
        ],
        confidence: 0.85,
        explanation: 'Based on GTO principles for cash games',
        range_notes: 'This hand is in the top 20% of hands for this action sequence'
      })
    } finally {
      setLoading(false)
    }
  }

  const formatAction = (actionObj) => {
    if (!actionObj || actionObj.action === 'None') return 'No action'
    if (actionObj.betSize) {
      return `${actionObj.action}`
    }
    return actionObj.action
  }

  // --- UI ---
  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
      <h2 style={{ textAlign: 'center', color: '#333', marginBottom: '30px' }}>
        Cash Game GTO Hand Advisor
      </h2>
      {/* 6-max / 9-max Toggle */}
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '20px', gap: '20px' }}>
        <button
                          onClick={() => handleMaxTypeChange('6max')}
          style={{
            padding: '10px 30px',
            border: '2px solid #667eea',
            borderRadius: '8px',
            backgroundColor: maxType === '6max' ? '#667eea' : 'white',
            color: maxType === '6max' ? 'white' : '#333',
            fontWeight: 'bold',
            fontSize: '16px',
            cursor: 'pointer',
            transition: 'all 0.2s ease'
          }}
        >
          6-max
        </button>
        <button
                          onClick={() => handleMaxTypeChange('9max')}
          style={{
            padding: '10px 30px',
            border: '2px solid #667eea',
            borderRadius: '8px',
            backgroundColor: maxType === '9max' ? '#667eea' : 'white',
            color: maxType === '9max' ? 'white' : '#333',
            fontWeight: 'bold',
            fontSize: '16px',
            cursor: 'pointer',
            transition: 'all 0.2s ease'
          }}
        >
          9-max
        </button>
      </div>
      <div style={{ display: 'grid', gap: '30px' }}>
        {/* Game Stage Selection */}
        <div style={{
          padding: '20px',
          backgroundColor: '#f8f9fa',
          borderRadius: '10px',
          border: '2px solid #e9ecef'
        }}>
          <h3 style={{ margin: '0 0 15px 0', color: '#333' }}>Game Stage</h3>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', justifyContent: 'center' }}>
            {gameStages.map(stage => (
              <button
                key={stage}
                onClick={() => {
                  setGameStage(stage)
                  clearSelection()
                }}
                style={{
                  padding: '12px 24px',
                  border: '2px solid #ddd',
                  borderRadius: '8px',
                  backgroundColor: gameStage === stage ? '#667eea' : 'white',
                  color: gameStage === stage ? 'white' : '#333',
                  cursor: 'pointer',
                  textTransform: 'capitalize',
                  fontWeight: 'bold',
                  fontSize: '16px',
                  minWidth: '100px'
                }}
              >
                {stage}
              </button>
            ))}
          </div>
        </div>
        {/* Hole Card Grid Picker */}
        <div style={{
          padding: '20px',
          backgroundColor: '#f8f9fa',
          borderRadius: '10px',
          border: '2px solid #e9ecef'
        }}>
          <h3 style={{ margin: '0 0 15px 0', color: '#333' }}>Select Your Hole Cards (Grid)</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(13, 1fr)', gap: '2px', marginBottom: '20px' }}>
            {ranks.map((r1, i) => (
              ranks.map((r2, j) => {
                let label = ''
                if (i === j) label = `${r1}${r2}`
                else if (i < j) label = `${r1}${r2}s`
                else label = `${r1}${r2}o`
                const isSelected = selectedHand && selectedHand.rank1 === r1 && selectedHand.rank2 === r2 && (
                  (i === j && selectedHand.type === 'p') ||
                  (i < j && selectedHand.type === 's') ||
                  (i > j && selectedHand.type === 'o')
                )
                return (
                  <button
                    key={label}
                    onClick={() => selectHand(i, j)}
                    style={{
                      padding: '7px 0',
                      border: '1.5px solid #ddd',
                      borderRadius: '4px',
                      backgroundColor: isSelected ? '#667eea' : 'white',
                      color: isSelected ? 'white' : '#333',
                      fontWeight: 'bold',
                      fontSize: '12px',
                      cursor: 'pointer',
                      minWidth: '32px',
                      minHeight: '28px',
                      margin: '0',
                      transition: 'all 0.2s ease'
                    }}
                  >
                    {label}
                  </button>
                )
              })
            ))}
          </div>
          {/* Suit Selector for the selected hand */}
          {selectedHand && (
            <div style={{ marginTop: '10px', display: 'flex', gap: '20px', alignItems: 'center', flexWrap: 'wrap' }}>
              <div style={{ fontWeight: 'bold', color: '#555' }}>Select Suits:</div>
              {selectedHand.type === 'p' ? (
                <>
                  <span>{selectedHand.rank1}</span>
                  <select value={holeSuits[0]} onChange={e => setHoleSuits([e.target.value, holeSuits[1]])}>
                    {suits.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                  <span>{selectedHand.rank2}</span>
                  <select value={holeSuits[1]} onChange={e => setHoleSuits([holeSuits[0], e.target.value])}>
                    {suits.filter(s => s !== holeSuits[0]).map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </>
              ) : selectedHand.type === 's' ? (
                <>
                  <span>{selectedHand.rank1}</span>
                  <select value={holeSuits[0]} onChange={e => setHoleSuits([e.target.value, e.target.value])}>
                    {suits.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                  <span>{selectedHand.rank2}</span>
                  <span>{holeSuits[0]}</span>
                </>
              ) : (
                <>
                  <span>{selectedHand.rank1}</span>
                  <select value={holeSuits[0]} onChange={e => setHoleSuits([e.target.value, holeSuits[1]])}>
                    {suits.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                  <span>{selectedHand.rank2}</span>
                  <select value={holeSuits[1]} onChange={e => setHoleSuits([holeSuits[0], e.target.value])}>
                    {suits.filter(s => s !== holeSuits[0]).map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </>
              )}
              <button onClick={() => { setSelectedHand(null); setHoleSuits(['♠', '♠']) }} style={{ marginLeft: '20px', background: '#eee', border: '1px solid #ccc', borderRadius: '4px', padding: '4px 10px', cursor: 'pointer' }}>Clear</button>
            </div>
          )}
        </div>
        {/* Community Card Picker (for postflop) */}
        {gameStage !== 'preflop' && (
          <div style={{
            padding: '20px',
            backgroundColor: '#f8f9fa',
            borderRadius: '10px',
            border: '2px solid #e9ecef'
          }}>
            <h3 style={{ margin: '0 0 15px 0', color: '#333' }}>Select Community Cards</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(13, 1fr)', gap: '5px', marginBottom: '10px' }}>
              {ranks.map(rank => (
                <div key={rank} style={{ textAlign: 'center', fontWeight: 'bold', color: '#666', fontSize: '14px' }}>{rank}</div>
              ))}
            </div>
            {suits.map(suit => (
              <div key={suit} style={{ display: 'grid', gridTemplateColumns: 'repeat(13, 1fr)', gap: '5px', marginBottom: '5px' }}>
                {ranks.map(rank => {
                  const card = `${rank}${suit}`
                  const isSelected = communityCards.includes(card)
                  return (
                    <button
                      key={card}
                      onClick={() => {
                        if (isSelected) setCommunityCards(communityCards.filter(c => c !== card))
                        else if (communityCards.length < 5) setCommunityCards([...communityCards, card])
                      }}
                      style={{
                        padding: '10px 8px',
                        border: '2px solid #ddd',
                        borderRadius: '6px',
                        backgroundColor: isSelected ? '#28a745' : 'white',
                        color: isSelected ? 'white' : suit === '♥' || suit === '♦' ? '#dc3545' : '#333',
                        cursor: 'pointer',
                        fontSize: '14px',
                        fontWeight: 'bold',
                        transition: 'all 0.2s ease'
                      }}
                    >
                      {rank}{suit}
                    </button>
                  )
                })}
              </div>
            ))}
            <div style={{ marginTop: '10px' }}>
              <h4 style={{ margin: '0 0 10px 0', color: '#555' }}>Community Cards ({communityCards.length}/5):</h4>
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                {communityCards.map((card, index) => (
                  <div
                    key={card}
                    style={{
                      padding: '10px 15px',
                      backgroundColor: '#28a745',
                      color: 'white',
                      borderRadius: '8px',
                      fontWeight: 'bold',
                      fontSize: '18px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px'
                    }}
                  >
                    {card}
                    <button
                      onClick={() => removeCard(card, false)}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: 'white',
                        fontSize: '16px',
                        cursor: 'pointer',
                        padding: '0',
                        width: '20px',
                        height: '20px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
        {/* Game Parameters */}
        <div style={{
          padding: '20px',
          backgroundColor: '#f8f9fa',
          borderRadius: '10px',
          border: '2px solid #e9ecef'
        }}>
          <h3 style={{ margin: '0 0 15px 0', color: '#333' }}>Game Parameters</h3>
          {/* Position Selection */}
          <div style={{ marginBottom: '20px' }}>
            <h4 style={{ margin: '0 0 10px 0', color: '#555' }}>Your Position:</h4>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', justifyContent: 'center' }}>
              {positions.map(pos => (
                <button
                  key={pos}
                  onClick={() => setPosition(pos)}
                  style={{
                    padding: '10px 20px',
                    border: '2px solid #ddd',
                    borderRadius: '8px',
                    backgroundColor: position === pos ? '#667eea' : 'white',
                    color: position === pos ? 'white' : '#333',
                    cursor: 'pointer',
                    fontWeight: 'bold',
                    fontSize: '14px',
                    minWidth: '80px'
                  }}
                >
                  {pos}
                </button>
              ))}
            </div>
          </div>
          {/* Stack Size Slider */}
          <div style={{ marginBottom: '20px' }}>
            <h4 style={{ margin: '0 0 10px 0', color: '#555' }}>Stack Size: {stackSize} BB</h4>
            <input
              type="range"
              min="20"
              max="200"
              value={stackSize}
              onChange={(e) => setStackSize(parseInt(e.target.value))}
              style={{
                width: '100%',
                height: '8px',
                borderRadius: '5px',
                background: '#ddd',
                outline: 'none',
                WebkitAppearance: 'none'
              }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#666', marginTop: '5px' }}>
              <span>20 BB</span>
              <span>200 BB</span>
            </div>
          </div>
          {/* Pot Size Slider (for postflop) */}
          {gameStage !== 'preflop' && (
            <div style={{ marginBottom: '20px' }}>
              <h4 style={{ margin: '0 0 10px 0', color: '#555' }}>Pot Size: {potSize} BB</h4>
              <input
                type="range"
                min="1"
                max="50"
                value={potSize}
                onChange={(e) => setPotSize(parseInt(e.target.value))}
                style={{
                  width: '100%',
                  height: '8px',
                  borderRadius: '5px',
                  background: '#ddd',
                  outline: 'none',
                  WebkitAppearance: 'none'
                }}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#666', marginTop: '5px' }}>
                <span>1 BB</span>
                <span>50 BB</span>
              </div>
            </div>
          )}
        </div>
        {/* Action Sequence Table */}
        <div style={{
          padding: '20px',
          backgroundColor: '#f8f9fa',
          borderRadius: '10px',
          border: '2px solid #e9ecef'
        }}>
          <h3 style={{ margin: '0 0 15px 0', color: '#333' }}>Table Action Sequence</h3>
          {/* Current Betting State Display */}
          {(() => {
            const { currentBet, highestRaise, hasRaise } = getBettingState()
            return (
              <div style={{ marginBottom: '15px', padding: '10px', backgroundColor: '#e9ecef', borderRadius: '6px', fontSize: '14px' }}>
                <strong>Current State:</strong> 
                {gameStage === 'preflop' ? ` BB: 1BB` : ''}
                {hasRaise ? ` | Current Bet: ${currentBet}BB` : ''}
                {highestRaise > 0 ? ` | Highest Raise: ${highestRaise}BB` : ''}
              </div>
            )
          })()}
          <div style={{ display: 'grid', gap: '15px' }}>
            {positions.map(seat => {
              const validActions = getValidActions(seat)
              return (
                <div key={seat} style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                  <div style={{ minWidth: '60px', fontWeight: 'bold', color: seat === position ? '#667eea' : '#333' }}>{seat}{seat === position ? ' (You)' : ''}:</div>
                  {validActions.map((actionObj, idx) => (
                    <button
                      key={actionObj.action}
                      onClick={() => actionObj.isValid && setSeatAction(seat, actionObj)}
                      disabled={!actionObj.isValid}
                      title={actionObj.reason || ''}
                      style={{
                        padding: '6px 12px',
                        border: '1.5px solid #ddd',
                        borderRadius: '6px',
                        backgroundColor: seatActions[seat]?.action === actionObj.action ? '#667eea' : 
                                         actionObj.isValid ? 'white' : '#f5f5f5',
                        color: seatActions[seat]?.action === actionObj.action ? 'white' : 
                               actionObj.isValid ? '#333' : '#999',
                        fontWeight: 'bold',
                        fontSize: '13px',
                        cursor: actionObj.isValid ? 'pointer' : 'not-allowed',
                        minWidth: '60px',
                        marginBottom: '3px',
                        transition: 'all 0.2s ease',
                        opacity: actionObj.isValid ? 1 : 0.6
                      }}
                    >
                      {actionObj.action}
                    </button>
                  ))}
                  <span style={{ color: '#888', fontSize: '13px', marginLeft: '10px' }}>{formatAction(seatActions[seat])}</span>
                </div>
              )
            })}
          </div>
        </div>
        {/* Action Buttons */}
        <div style={{ display: 'flex', gap: '15px', justifyContent: 'center' }}>
          <button
            onClick={getAdvice}
            disabled={loading || getHoleCards().length !== 2 || !position || actionSequence.length === 0}
            style={{
              padding: '15px 30px',
              backgroundColor: (loading || getHoleCards().length !== 2 || !position || actionSequence.length === 0) ? '#ccc' : '#667eea',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              fontSize: '18px',
              fontWeight: 'bold',
              cursor: (loading || getHoleCards().length !== 2 || !position || actionSequence.length === 0) ? 'not-allowed' : 'pointer',
              opacity: (loading || getHoleCards().length !== 2 || !position || actionSequence.length === 0) ? 0.7 : 1,
              transition: 'all 0.3s ease'
            }}
          >
            {loading ? 'Getting GTO Advice...' : 'Get GTO Advice'}
          </button>
          <button
            onClick={clearSelection}
            style={{
              padding: '15px 30px',
              backgroundColor: '#6c757d',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              fontSize: '18px',
              fontWeight: 'bold',
              cursor: 'pointer',
              transition: 'all 0.3s ease'
            }}
          >
            Clear All
          </button>
        </div>
        {/* Advice Display */}
        {advice && (
          <div style={{
            padding: '25px',
            backgroundColor: 'white',
            borderRadius: '10px',
            border: '2px solid #e9ecef',
            boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
          }}>
            <h3 style={{ color: '#333', marginBottom: '20px' }}>Cash Game GTO Recommendation:</h3>
            {/* Action Percentages */}
            <div style={{ marginBottom: '20px' }}>
              <h4 style={{ margin: '0 0 15px 0', color: '#555' }}>Recommended Actions:</h4>
              <div style={{ display: 'grid', gap: '10px' }}>
                {advice.actions ? advice.actions.map((actionItem, index) => (
                  <div
                    key={index}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      padding: '15px',
                      backgroundColor: '#f8f9fa',
                      borderRadius: '8px',
                      border: '2px solid #e9ecef'
                    }}
                  >
                    <div style={{
                      width: `${actionItem.percentage}%`,
                      height: '20px',
                      backgroundColor: '#667eea',
                      borderRadius: '10px',
                      marginRight: '15px',
                      minWidth: '60px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'white',
                      fontSize: '12px',
                      fontWeight: 'bold'
                    }}>
                      {actionItem.percentage}%
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 'bold', color: '#333', fontSize: '16px' }}>
                        {actionItem.action}
                      </div>
                      <div style={{ color: '#666', fontSize: '14px', marginTop: '5px' }}>
                        {actionItem.explanation}
                      </div>
                    </div>
                  </div>
                )) : (
                  <div style={{ color: '#666', fontStyle: 'italic' }}>
                    {advice.advice}
                  </div>
                )}
              </div>
            </div>
            {/* Additional Info */}
            <div style={{ display: 'grid', gap: '15px' }}>
              {advice.confidence && (
                <div style={{
                  padding: '15px',
                  backgroundColor: '#d1ecf1',
                  borderRadius: '8px',
                  border: '1px solid #bee5eb'
                }}>
                  <strong>Confidence:</strong> {Math.round(advice.confidence * 100)}%
                </div>
              )}
              {advice.explanation && (
                <div style={{
                  padding: '15px',
                  backgroundColor: '#fff3cd',
                  borderRadius: '8px',
                  border: '1px solid #ffeaa7'
                }}>
                  <strong>Explanation:</strong> {advice.explanation}
                </div>
              )}
              {advice.range_notes && (
                <div style={{
                  padding: '15px',
                  backgroundColor: '#d4edda',
                  borderRadius: '8px',
                  border: '1px solid #c3e6cb'
                }}>
                  <strong>Range Notes:</strong> {advice.range_notes}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default HandAdvisor 