import React, { useState } from 'react'
import { cardValues } from '../logic/counting'
import '../styles/components.css'

const CARD_VALUES = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K']

function getCountClass(value) {
  const v = cardValues[value]
  if (v > 0) return 'pos'
  if (v < 0) return 'neg'
  return 'neu'
}

function getCountLabel(value) {
  const v = cardValues[value]
  if (v > 0) return '+1'
  if (v < 0) return '-1'
  return '0'
}

export default function CardInput({ targetLabel, onCardSelected, onCancel, allowFaceDown = false }) {
  const [faceUp, setFaceUp] = useState(true)

  const handleCardClick = (value) => {
    onCardSelected(value, faceUp)
  }

  return (
    <div className="card-input-panel">
      <div className="card-input-header">
        <span className="card-input-title">Dealing to:</span>
        <span className="card-input-target">{targetLabel}</span>
        {onCancel && (
          <button className="ctrl-btn secondary" style={{ padding: '4px 10px', fontSize: '0.7rem' }} onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>

      {allowFaceDown && (
        <div className="face-toggle">
          <span className="count-label">Card face:</span>
          <button
            className={`face-toggle-btn ${faceUp ? 'active' : ''}`}
            onClick={() => setFaceUp(true)}
          >
            Face Up
          </button>
          <button
            className={`face-toggle-btn ${!faceUp ? 'active' : ''}`}
            onClick={() => setFaceUp(false)}
          >
            Face Down
          </button>
        </div>
      )}

      <div className="card-grid">
        {CARD_VALUES.map(value => (
          <button
            key={value}
            className="card-btn tooltip"
            data-tip={`${getCountLabel(value)}`}
            onClick={() => handleCardClick(value)}
          >
            {value}
            <span className={`count-indicator ${getCountClass(value)}`}>
              {getCountLabel(value)}
            </span>
          </button>
        ))}
      </div>
    </div>
  )
}
