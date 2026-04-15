import React from 'react'
import Seat from './Seat'
import { calculateHandTotal } from '../logic/counting'
import '../styles/table.css'
import '../styles/components.css'

function MiniCard({ card, onClick }) {
  const isRed = card.suit && ['H', 'D'].includes(card.suit)
  return (
    <div
      className={`mini-card ${card.faceUp ? (isRed ? 'hearts' : '') : 'face-down'}`}
      onClick={onClick}
      style={onClick ? { cursor: 'pointer' } : {}}
      title={!card.faceUp ? 'Click to reveal' : card.value}
    >
      {card.faceUp ? card.value : null}
    </div>
  )
}

function DealerArea({
  dealer,
  isSelectedForCard,
  phase,
  onSelectDealer,
  onRevealDealerCard
}) {
  const dealerHand = dealer.cards.length > 0 ? calculateHandTotal(dealer.cards) : null

  return (
    <div className="dealer-area">
      <div className="dealer-label">Dealer</div>

      <div
        className={`dealer-seat ${isSelectedForCard ? 'selected-for-card' : ''}`}
        style={{
          padding: '6px 14px',
          border: isSelectedForCard ? '2px solid var(--count-pos)' : '2px dashed rgba(212,160,23,0.3)',
          borderRadius: '8px',
          cursor: 'pointer',
          display: 'inline-flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 4,
          minWidth: 80,
          background: isSelectedForCard ? 'rgba(46,204,113,0.1)' : 'transparent',
          transition: 'all 0.15s',
          boxShadow: isSelectedForCard ? '0 0 12px rgba(46,204,113,0.4)' : 'none'
        }}
        onClick={onSelectDealer}
      >
        {dealer.cards.length > 0 ? (
          <div className="dealer-cards">
            {dealer.cards.map((card, i) => (
              <MiniCard
                key={card.id || i}
                card={card}
                onClick={!card.faceUp ? (e) => { e.stopPropagation(); onRevealDealerCard(card.id) } : null}
              />
            ))}
          </div>
        ) : (
          <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>
            {isSelectedForCard ? 'Select card...' : 'Click to deal'}
          </span>
        )}

        {dealerHand && (
          <div style={{ fontSize: '0.75rem', fontWeight: 700, color: dealerHand.bust ? 'var(--count-neg)' : 'var(--text-primary)' }}>
            {dealerHand.bust ? 'BUST' : dealerHand.blackjack ? 'BJ!' : dealerHand.total}
            {dealerHand.soft && !dealerHand.bust ? ' soft' : ''}
          </div>
        )}
      </div>
    </div>
  )
}

export default function Table({
  seats,
  dealer,
  userSeat,
  phase,
  selectedSeatId,
  activePlayerIndex,
  onSeatClick,
  onDealerClick,
  onRevealDealerCard
}) {
  const activeSeats = seats.filter(s => s.active)

  // Current active player seat id during playing phase
  let currentTurnSeatId = null
  if (phase === 'playing' && activeSeats.length > 0) {
    currentTurnSeatId = activeSeats[activePlayerIndex]?.id
  }

  return (
    <div className="table-felt">
      <DealerArea
        dealer={dealer}
        isSelectedForCard={selectedSeatId === 'dealer'}
        phase={phase}
        onSelectDealer={() => onDealerClick()}
        onRevealDealerCard={onRevealDealerCard}
      />

      <div className="seats-arc">
        {seats.map((seat) => (
          <Seat
            key={seat.id}
            seat={seat}
            isUser={seat.id === userSeat}
            isCurrentTurn={seat.id === currentTurnSeatId}
            isSelectedForCard={selectedSeatId === seat.id}
            phase={phase}
            onClick={() => onSeatClick(seat.id)}
          />
        ))}
      </div>
    </div>
  )
}
