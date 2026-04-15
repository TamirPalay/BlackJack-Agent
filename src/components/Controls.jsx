import React from 'react'
import { PHASES } from '../logic/gameState'
import '../styles/components.css'

const PHASE_NAMES = ['setup', 'betting', 'dealing', 'playing', 'dealer', 'results']

function PhaseIndicator({ phase }) {
  const phases = ['betting', 'dealing', 'playing', 'dealer', 'results']
  const currentIdx = phases.indexOf(phase)

  return (
    <div className="phase-indicator">
      {phases.map((p, i) => (
        <div
          key={p}
          className={`phase-dot ${i === currentIdx ? 'active' : i < currentIdx ? 'done' : ''}`}
          title={p.charAt(0).toUpperCase() + p.slice(1)}
        />
      ))}
    </div>
  )
}

export default function Controls({
  phase,
  seats,
  onStartDealing,
  onStartPlaying,
  onStartDealerPhase,
  onStartResults,
  onNewRound,
  onShuffle,
  activePlayerIndex,
  onNextPlayer
}) {
  const activeSeats = seats.filter(s => s.active)

  return (
    <div>
      <PhaseIndicator phase={phase} />

      <div className="controls-bar">
        {phase === PHASES.BETTING && (
          <button className="ctrl-btn primary" onClick={onStartDealing}>
            Deal Cards
          </button>
        )}

        {phase === PHASES.DEALING && (
          <button
            className="ctrl-btn primary"
            onClick={onStartPlaying}
            disabled={activeSeats.every(s => s.cards.length === 0)}
          >
            Start Playing
          </button>
        )}

        {phase === PHASES.PLAYING && (
          <>
            <button className="ctrl-btn secondary" onClick={onNextPlayer}>
              Next Player
            </button>
            <button className="ctrl-btn primary" onClick={onStartDealerPhase}>
              Dealer Turn
            </button>
          </>
        )}

        {phase === PHASES.DEALER && (
          <button className="ctrl-btn primary" onClick={onStartResults}>
            Show Results
          </button>
        )}

        {phase === PHASES.RESULTS && (
          <button className="ctrl-btn primary" onClick={onNewRound}>
            New Round
          </button>
        )}

        <button className="ctrl-btn danger" onClick={onShuffle}>
          Shuffle
        </button>
      </div>
    </div>
  )
}
