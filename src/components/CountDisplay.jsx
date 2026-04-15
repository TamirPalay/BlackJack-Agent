import React from 'react'
import { getCountColor, calculateTrueCount } from '../logic/counting'
import '../styles/components.css'

export default function CountDisplay({ runningCount, decksRemaining, onDecksChange }) {
  const trueCount = calculateTrueCount(runningCount, decksRemaining)
  const rcColor = getCountColor(runningCount)
  const tcColor = getCountColor(trueCount)

  const formatCount = (c) => {
    const n = typeof c === 'number' ? Math.round(c * 10) / 10 : c
    if (n > 0) return `+${n}`
    return `${n}`
  }

  return (
    <div className="count-display">
      <div className="count-block">
        <span className="count-label">Running</span>
        <span className="count-value" style={{ color: rcColor }}>
          {formatCount(runningCount)}
        </span>
      </div>

      <div className="count-divider" />

      <div className="count-block">
        <span className="count-label">True Count</span>
        <span className="count-value" style={{ color: tcColor }}>
          {formatCount(trueCount)}
        </span>
      </div>

      <div className="count-divider" />

      <div className="decks-control">
        <span className="count-label">Decks Left</span>
        <div className="decks-slider">
          <input
            type="range"
            min="0.5"
            max="8"
            step="0.5"
            value={decksRemaining}
            onChange={e => onDecksChange(parseFloat(e.target.value))}
          />
          <span>{decksRemaining}</span>
        </div>
      </div>
    </div>
  )
}
