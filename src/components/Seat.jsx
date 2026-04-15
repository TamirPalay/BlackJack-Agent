import React from 'react'
import { calculateHandTotal } from '../logic/counting'
import '../styles/components.css'

function MiniCard({ card }) {
  if (!card.faceUp) {
    return <div className="mini-card face-down" />
  }
  const isRed = ['H', 'D'].includes(card.suit)
  return (
    <div className={`mini-card ${isRed ? 'hearts' : ''}`}>
      {card.value}
    </div>
  )
}

function ActionBadge({ action }) {
  if (!action) return null
  const labels = {
    hit: 'HIT', stand: 'STAND', double: '2X', split: 'SPLIT',
    surrender: 'SURR', bust: 'BUST', blackjack: 'BJ'
  }
  const colors = {
    hit: '#e74c3c', stand: '#2ecc71', double: '#f1c40f', split: '#9b59b6',
    surrender: '#95a5a6', bust: '#e74c3c', blackjack: '#d4a017'
  }
  return (
    <div className="seat-action-badge" style={{ color: colors[action] || 'var(--text-secondary)' }}>
      {labels[action] || action.toUpperCase()}
    </div>
  )
}

function ResultBadge({ result }) {
  if (!result) return null
  const labels = { win: 'WIN', lose: 'LOSE', push: 'PUSH', blackjack: 'BJ WIN' }
  return (
    <div className={`seat-result-badge ${result}`}>
      {labels[result] || result.toUpperCase()}
    </div>
  )
}

export default function Seat({
  seat,
  isUser,
  isCurrentTurn,
  isSelectedForCard,
  phase,
  onClick
}) {
  const { active, cards, action, result, id } = seat

  const handInfo = active && cards.length > 0 ? calculateHandTotal(cards) : null

  let seatClass = 'seat'
  if (active) seatClass += ' active'
  if (isUser) seatClass += ' user'
  if (isSelectedForCard) seatClass += ' selected-for-card'

  return (
    <div className={seatClass} onClick={onClick} style={{ cursor: 'pointer' }}>
      <span className="seat-number">S{id}</span>

      <div
        className={`seat-circle ${isCurrentTurn ? 'current-player-glow' : ''}`}
        style={isCurrentTurn ? { borderColor: 'var(--count-pos)' } : {}}
      >
        {active ? (isUser ? '★' : id) : '+'}
      </div>

      {active && cards.length > 0 && (
        <div className="seat-cards">
          {cards.map((card, i) => (
            <MiniCard key={card.id || i} card={card} />
          ))}
        </div>
      )}

      {handInfo && (
        <div className="seat-info">
          <div className={`seat-total ${handInfo.bust ? 'bust' : ''} ${handInfo.blackjack ? 'blackjack' : ''}`}>
            {handInfo.bust ? 'BUST' : handInfo.blackjack ? 'BJ' : handInfo.total}
            {handInfo.soft && !handInfo.bust && !handInfo.blackjack ? ' soft' : ''}
          </div>
          <ActionBadge action={action} />
          <ResultBadge result={result} />
        </div>
      )}

      {active && cards.length === 0 && (
        <div className="seat-info">
          <div style={{ fontSize: '0.6rem', color: 'var(--text-secondary)' }}>
            {isUser ? 'You' : 'Player'}
          </div>
        </div>
      )}
    </div>
  )
}
