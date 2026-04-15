import React, { useState, useCallback, useReducer } from 'react'
import Table from './components/Table'
import CardInput from './components/CardInput'
import AdvicePanel from './components/AdvicePanel'
import CountDisplay from './components/CountDisplay'
import Controls from './components/Controls'
import { PHASES, createInitialState, createCard } from './logic/gameState'
import { cardValues, calculateHandTotal, calculateTrueCount } from './logic/counting'
import './styles/main.css'
import './styles/table.css'
import './styles/components.css'

// ---- Reducer ----

function gameReducer(state, action) {
  switch (action.type) {

    case 'SETUP_COMPLETE': {
      const { userSeat, activeSeatIds, decksRemaining } = action.payload
      const seats = state.seats.map(s => ({
        ...s,
        active: activeSeatIds.includes(s.id),
        isUser: s.id === userSeat,
        cards: [],
        playerAction: null,
        result: null
      }))
      return {
        ...state,
        phase: PHASES.BETTING,
        userSeat,
        seats,
        decksRemaining,
        dealer: { id: 'dealer', cards: [], action: null }
      }
    }

    case 'SET_DECKS': {
      return { ...state, decksRemaining: action.payload }
    }

    case 'START_DEALING': {
      return { ...state, phase: PHASES.DEALING, selectedSeatId: null }
    }

    case 'START_PLAYING': {
      return { ...state, phase: PHASES.PLAYING, activePlayerIndex: 0, selectedSeatId: null }
    }

    case 'START_DEALER': {
      return { ...state, phase: PHASES.DEALER, selectedSeatId: null }
    }

    case 'START_RESULTS': {
      const hands = state.handsPlayed + 1
      const tc = calculateTrueCount(state.runningCount, state.decksRemaining)
      const favorable = tc > 0 ? state.favorableHands + 1 : state.favorableHands
      const history = [...state.countHistory, state.runningCount].slice(-20)
      return { ...state, phase: PHASES.RESULTS, handsPlayed: hands, favorableHands: favorable, countHistory: history }
    }

    case 'NEW_ROUND': {
      const seats = state.seats.map(s => ({
        ...s,
        cards: [],
        action: null,
        result: null
      }))
      return {
        ...state,
        phase: PHASES.BETTING,
        seats,
        dealer: { id: 'dealer', cards: [], action: null },
        selectedSeatId: null,
        activePlayerIndex: 0
      }
    }

    case 'SELECT_SEAT': {
      const seatId = action.payload
      if (state.selectedSeatId === seatId) {
        return { ...state, selectedSeatId: null }
      }
      // In setup-like phases, toggling seat active state
      if (state.phase === PHASES.DEALING || state.phase === PHASES.PLAYING || state.phase === PHASES.DEALER) {
        return { ...state, selectedSeatId: seatId }
      }
      return { ...state, selectedSeatId: seatId }
    }

    case 'SELECT_DEALER': {
      if (state.selectedSeatId === 'dealer') {
        return { ...state, selectedSeatId: null }
      }
      return { ...state, selectedSeatId: 'dealer' }
    }

    case 'DEAL_CARD': {
      const { targetId, value, faceUp } = action.payload
      const card = createCard(value, faceUp)
      const countDelta = faceUp ? (cardValues[value] ?? 0) : 0
      const newRunningCount = state.runningCount + countDelta
      const newDealtCards = faceUp ? [...state.dealtCards, card] : state.dealtCards

      if (targetId === 'dealer') {
        return {
          ...state,
          dealer: { ...state.dealer, cards: [...state.dealer.cards, card] },
          runningCount: newRunningCount,
          dealtCards: newDealtCards,
          selectedSeatId: null
        }
      }

      const seats = state.seats.map(s =>
        s.id === targetId ? { ...s, cards: [...s.cards, card] } : s
      )
      return {
        ...state,
        seats,
        runningCount: newRunningCount,
        dealtCards: newDealtCards,
        selectedSeatId: null
      }
    }

    case 'REVEAL_DEALER_CARD': {
      const { cardId } = action.payload
      let countDelta = 0
      const newCards = state.dealer.cards.map(c => {
        if (c.id === cardId && !c.faceUp) {
          countDelta = cardValues[c.value] ?? 0
          return { ...c, faceUp: true }
        }
        return c
      })
      return {
        ...state,
        dealer: { ...state.dealer, cards: newCards },
        runningCount: state.runningCount + countDelta
      }
    }

    case 'SET_PLAYER_ACTION': {
      const { seatId, playerAction } = action.payload
      if (seatId === 'dealer') {
        return { ...state, dealer: { ...state.dealer, action: playerAction } }
      }
      const seats = state.seats.map(s =>
        s.id === seatId ? { ...s, action: playerAction } : s
      )
      return { ...state, seats }
    }

    case 'SET_PLAYER_RESULT': {
      const { seatId, result } = action.payload
      const seats = state.seats.map(s =>
        s.id === seatId ? { ...s, result } : s
      )
      return { ...state, seats }
    }

    case 'NEXT_PLAYER': {
      const activeSeats = state.seats.filter(s => s.active)
      const next = state.activePlayerIndex + 1
      if (next >= activeSeats.length) {
        return { ...state, phase: PHASES.DEALER, activePlayerIndex: 0, selectedSeatId: null }
      }
      return { ...state, activePlayerIndex: next, selectedSeatId: null }
    }

    case 'SHUFFLE': {
      const seats = state.seats.map(s => ({
        ...s,
        cards: [],
        action: null,
        result: null
      }))
      return {
        ...state,
        runningCount: 0,
        dealtCards: [],
        countHistory: [...state.countHistory, 0],
        phase: PHASES.BETTING,
        seats,
        dealer: { id: 'dealer', cards: [], action: null },
        selectedSeatId: null,
        activePlayerIndex: 0,
        decksRemaining: action.payload ?? state.decksRemaining
      }
    }

    case 'TOGGLE_SEAT_ACTIVE': {
      const seatId = action.payload
      if (state.phase !== PHASES.BETTING) return state
      const seats = state.seats.map(s => {
        if (s.id === seatId) {
          // Can't toggle user's own seat
          if (s.id === state.userSeat) return s
          return { ...s, active: !s.active }
        }
        return s
      })
      return { ...state, seats }
    }

    default:
      return state
  }
}

// ---- Setup Screen ----

function SetupScreen({ onComplete }) {
  const [userSeat, setUserSeat] = useState(1)
  const [activeSeatIds, setActiveSeatIds] = useState([1])
  const [decks, setDecks] = useState(6)

  const toggleSeat = (id) => {
    if (id === userSeat) return
    setActiveSeatIds(prev =>
      prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]
    )
  }

  const selectUserSeat = (id) => {
    setUserSeat(id)
    setActiveSeatIds(prev => prev.includes(id) ? prev : [...prev, id])
  }

  return (
    <div className="setup-screen">
      <div>
        <div className="setup-title">BlackJack Agent</div>
        <div className="setup-subtitle">Hi-Lo Card Counting Assistant</div>
      </div>

      <div className="setup-card">
        <h3>Your Seat Position</h3>
        <div className="seat-selector-grid">
          {[1,2,3,4,5,6,7].map(id => (
            <button
              key={id}
              className={`seat-selector-btn ${userSeat === id ? 'selected' : ''}`}
              onClick={() => selectUserSeat(id)}
            >
              {id}
            </button>
          ))}
        </div>
      </div>

      <div className="setup-card">
        <h3>Active Seats at Table</h3>
        <p style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', marginBottom: 10, textAlign: 'center' }}>
          Click to toggle players. Your seat is always active.
        </p>
        <div className="seat-selector-grid">
          {[1,2,3,4,5,6,7].map(id => (
            <button
              key={id}
              className={`seat-selector-btn ${activeSeatIds.includes(id) ? 'selected' : ''} ${userSeat === id ? 'selected' : ''}`}
              style={userSeat === id ? { background: 'var(--user-highlight)', borderColor: 'var(--gold-light)' } : {}}
              onClick={() => toggleSeat(id)}
            >
              {userSeat === id ? '★' : id}
            </button>
          ))}
        </div>
      </div>

      <div className="setup-card">
        <h3>Starting Decks in Shoe</h3>
        <div className="decks-input">
          <label>Decks remaining:</label>
          <input
            type="range"
            min="1"
            max="8"
            step="0.5"
            value={decks}
            onChange={e => setDecks(parseFloat(e.target.value))}
          />
          <span className="decks-value">{decks}</span>
        </div>
      </div>

      <button
        className="start-btn"
        disabled={activeSeatIds.length === 0}
        onClick={() => onComplete({ userSeat, activeSeatIds, decksRemaining: decks })}
      >
        Start Session
      </button>
    </div>
  )
}

// ---- Player Action Panel ----

function PlayerActionPanel({ seat, isUser, phase, onAction, onResult }) {
  if (!seat || !seat.active) return null

  if (phase === PHASES.PLAYING) {
    const actions = ['hit', 'stand', 'double', 'split', 'surrender', 'bust', 'blackjack']
    return (
      <div className="player-actions">
        <span style={{ fontSize: '0.65rem', color: 'var(--text-secondary)', alignSelf: 'center', marginRight: 4 }}>
          {isUser ? '★ You:' : `S${seat.id}:`}
        </span>
        {actions.map(a => (
          <button
            key={a}
            className={`action-btn ${a} ${seat.action === a ? 'active' : ''}`}
            style={seat.action === a ? { borderColor: 'currentColor', fontWeight: 900, opacity: 1 } : {}}
            onClick={() => onAction(seat.id, a)}
          >
            {a === 'double' ? '2x' : a === 'blackjack' ? 'BJ' : a === 'surrender' ? 'Surr' : a.charAt(0).toUpperCase() + a.slice(1)}
          </button>
        ))}
      </div>
    )
  }

  if (phase === PHASES.RESULTS) {
    const results = ['win', 'lose', 'push', 'blackjack']
    return (
      <div className="player-actions">
        <span style={{ fontSize: '0.65rem', color: 'var(--text-secondary)', alignSelf: 'center', marginRight: 4 }}>
          {isUser ? '★ You:' : `S${seat.id}:`}
        </span>
        {results.map(r => (
          <button
            key={r}
            className={`result-btn ${r} ${seat.result === r ? 'selected' : ''}`}
            onClick={() => onResult(seat.id, r)}
          >
            {r === 'blackjack' ? 'BJ Win' : r.charAt(0).toUpperCase() + r.slice(1)}
          </button>
        ))}
      </div>
    )
  }

  return null
}

// ---- Shuffle Modal ----

function ShuffleModal({ onConfirm, onCancel }) {
  const [decks, setDecks] = useState(6)
  return (
    <div className="shuffle-overlay">
      <div className="shuffle-modal">
        <h2>SHUFFLE!</h2>
        <p>Running count reset to 0. Set new decks in shoe.</p>
        <div className="decks-input" style={{ justifyContent: 'center', marginBottom: 16 }}>
          <label>Decks:</label>
          <input
            type="range"
            min="1"
            max="8"
            step="0.5"
            value={decks}
            onChange={e => setDecks(parseFloat(e.target.value))}
          />
          <span className="decks-value">{decks}</span>
        </div>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
          <button className="ctrl-btn danger" onClick={() => onConfirm(decks)}>
            Reset Count
          </button>
          <button className="ctrl-btn secondary" onClick={onCancel}>
            Cancel
          </button>
        </div>
      </div>
    </div>
  )
}

// ---- Session Stats ----

function SessionStats({ handsPlayed, favorableHands, runningCount, countHistory }) {
  const favPct = handsPlayed > 0 ? Math.round((favorableHands / handsPlayed) * 100) : 0

  // Mini sparkline
  const sparkMax = Math.max(...countHistory.map(Math.abs), 1)
  const sparkWidth = 80
  const sparkHeight = 24

  return (
    <div className="session-stats">
      <div className="stat-item">
        <span className="stat-label">Hands</span>
        <span className="stat-value">{handsPlayed}</span>
      </div>
      <div className="stat-item">
        <span className="stat-label">Fav %</span>
        <span className="stat-value" style={{ color: favPct > 50 ? 'var(--count-pos)' : 'var(--count-neg)' }}>
          {favPct}%
        </span>
      </div>
      <div className="stat-item">
        <span className="stat-label">Count Trail</span>
        {countHistory.length > 1 ? (
          <svg width={sparkWidth} height={sparkHeight} style={{ overflow: 'visible' }}>
            <polyline
              points={countHistory.slice(-10).map((v, i, arr) => {
                const x = (i / (arr.length - 1)) * sparkWidth
                const y = sparkHeight / 2 - (v / (sparkMax * 2)) * sparkHeight
                return `${x},${y}`
              }).join(' ')}
              fill="none"
              stroke="var(--gold)"
              strokeWidth="1.5"
            />
            <line x1="0" y1={sparkHeight/2} x2={sparkWidth} y2={sparkHeight/2}
              stroke="rgba(255,255,255,0.15)" strokeWidth="0.5" />
          </svg>
        ) : (
          <span className="stat-value">—</span>
        )}
      </div>
    </div>
  )
}

// ---- App ----

export default function App() {
  const [state, dispatch] = useReducer(gameReducer, createInitialState())
  const [showShuffle, setShowShuffle] = useState(false)

  const {
    phase, userSeat, seats, dealer,
    runningCount, decksRemaining, selectedSeatId,
    activePlayerIndex, handsPlayed, favorableHands, countHistory
  } = state

  // Setup
  if (phase === PHASES.SETUP) {
    return (
      <SetupScreen
        onComplete={({ userSeat, activeSeatIds, decksRemaining }) => {
          dispatch({ type: 'SETUP_COMPLETE', payload: { userSeat, activeSeatIds, decksRemaining } })
        }}
      />
    )
  }

  const activeSeats = seats.filter(s => s.active)
  const currentActiveSeat = activeSeats[activePlayerIndex] || null

  const handleSeatClick = (seatId) => {
    const seat = seats.find(s => s.id === seatId)

    // If in playing/results/dealer, select seat for card deal or toggle
    if (phase === PHASES.DEALING || phase === PHASES.PLAYING || phase === PHASES.DEALER) {
      dispatch({ type: 'SELECT_SEAT', payload: seatId })
      return
    }
    if (phase === PHASES.BETTING) {
      // Toggle active
      if (seatId !== userSeat) {
        dispatch({ type: 'TOGGLE_SEAT_ACTIVE', payload: seatId })
      }
      return
    }
    if (phase === PHASES.RESULTS) {
      dispatch({ type: 'SELECT_SEAT', payload: seatId })
      return
    }
  }

  const handleDealerClick = () => {
    if (phase === PHASES.DEALING || phase === PHASES.PLAYING || phase === PHASES.DEALER) {
      dispatch({ type: 'SELECT_DEALER' })
    }
  }

  const handleCardSelected = (value, faceUp) => {
    if (!selectedSeatId) return
    dispatch({
      type: 'DEAL_CARD',
      payload: { targetId: selectedSeatId, value, faceUp }
    })
  }

  const handleRevealDealerCard = (cardId) => {
    dispatch({ type: 'REVEAL_DEALER_CARD', payload: { cardId } })
  }

  const handlePlayerAction = (seatId, playerAction) => {
    dispatch({ type: 'SET_PLAYER_ACTION', payload: { seatId, playerAction } })
  }

  const handlePlayerResult = (seatId, result) => {
    dispatch({ type: 'SET_PLAYER_RESULT', payload: { seatId, result } })
  }

  const handleShuffle = (decks) => {
    dispatch({ type: 'SHUFFLE', payload: decks })
    setShowShuffle(false)
  }

  // Determine which seat to show action panel for
  const actionPanelSeat = phase === PHASES.PLAYING
    ? (selectedSeatId ? seats.find(s => s.id === selectedSeatId) : currentActiveSeat)
    : (selectedSeatId ? seats.find(s => s.id === selectedSeatId) : null)

  const getCardInputLabel = () => {
    if (!selectedSeatId) return ''
    if (selectedSeatId === 'dealer') return 'Dealer'
    const seat = seats.find(s => s.id === selectedSeatId)
    if (!seat) return ''
    const isUser = seat.id === userSeat
    return isUser ? `Seat ${seat.id} (You)` : `Seat ${seat.id}`
  }

  const showCardInput = selectedSeatId && (
    phase === PHASES.DEALING ||
    phase === PHASES.PLAYING ||
    phase === PHASES.DEALER
  )

  return (
    <div className="app-container">
      {/* Count display always visible */}
      <CountDisplay
        runningCount={runningCount}
        decksRemaining={decksRemaining}
        onDecksChange={v => dispatch({ type: 'SET_DECKS', payload: v })}
      />

      {/* Table */}
      <div style={{ padding: '8px' }}>
        <Table
          seats={seats}
          dealer={dealer}
          userSeat={userSeat}
          phase={phase}
          selectedSeatId={selectedSeatId}
          activePlayerIndex={activePlayerIndex}
          onSeatClick={handleSeatClick}
          onDealerClick={handleDealerClick}
          onRevealDealerCard={handleRevealDealerCard}
        />
      </div>

      {/* Turn indicator */}
      {phase === PHASES.PLAYING && currentActiveSeat && (
        <div className="turn-indicator">
          {currentActiveSeat.id === userSeat
            ? '★ YOUR TURN — Select cards / record action'
            : `Player at Seat ${currentActiveSeat.id} — Record their action`
          }
        </div>
      )}

      {/* Card Input */}
      {showCardInput && (
        <CardInput
          targetLabel={getCardInputLabel()}
          onCardSelected={handleCardSelected}
          onCancel={() => dispatch({ type: 'SELECT_SEAT', payload: selectedSeatId })}
          allowFaceDown={selectedSeatId === 'dealer' || phase === PHASES.DEALING}
        />
      )}

      {/* Advice Panel */}
      <AdvicePanel
        phase={phase}
        runningCount={runningCount}
        decksRemaining={decksRemaining}
        userSeat={userSeat}
        seats={seats}
        dealer={dealer}
      />

      {/* Player action / result recording */}
      {(phase === PHASES.PLAYING || phase === PHASES.RESULTS) && actionPanelSeat && (
        <PlayerActionPanel
          seat={actionPanelSeat}
          isUser={actionPanelSeat.id === userSeat}
          phase={phase}
          onAction={handlePlayerAction}
          onResult={handlePlayerResult}
        />
      )}

      {/* Dealer actions in dealer phase */}
      {phase === PHASES.DEALER && (
        <div className="player-actions">
          <span style={{ fontSize: '0.65rem', color: 'var(--text-secondary)', alignSelf: 'center', marginRight: 4 }}>
            Dealer:
          </span>
          {['hit', 'stand', 'bust'].map(a => (
            <button
              key={a}
              className={`action-btn ${a} ${dealer.action === a ? 'active' : ''}`}
              style={dealer.action === a ? { borderColor: 'currentColor', fontWeight: 900 } : {}}
              onClick={() => dispatch({ type: 'SET_PLAYER_ACTION', payload: { seatId: 'dealer', playerAction: a } })}
            >
              {a.charAt(0).toUpperCase() + a.slice(1)}
            </button>
          ))}
        </div>
      )}

      {/* Controls */}
      <Controls
        phase={phase}
        seats={seats}
        onStartDealing={() => dispatch({ type: 'START_DEALING' })}
        onStartPlaying={() => dispatch({ type: 'START_PLAYING' })}
        onStartDealerPhase={() => dispatch({ type: 'START_DEALER' })}
        onStartResults={() => dispatch({ type: 'START_RESULTS' })}
        onNewRound={() => dispatch({ type: 'NEW_ROUND' })}
        onShuffle={() => setShowShuffle(true)}
        activePlayerIndex={activePlayerIndex}
        onNextPlayer={() => dispatch({ type: 'NEXT_PLAYER' })}
      />

      {/* Session Stats */}
      <SessionStats
        handsPlayed={handsPlayed}
        favorableHands={favorableHands}
        runningCount={runningCount}
        countHistory={countHistory}
      />

      {/* Shuffle Modal */}
      {showShuffle && (
        <ShuffleModal
          onConfirm={handleShuffle}
          onCancel={() => setShowShuffle(false)}
        />
      )}
    </div>
  )
}
