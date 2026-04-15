import React from 'react'
import { getBettingAdvice, calculateTrueCount } from '../logic/counting'
import { getActionAdvice, ACTION_LABELS } from '../logic/basicStrategy'
import '../styles/components.css'

function getAdviceActionClass(action) {
  if (!action) return ''
  const map = {
    'H': 'hit',
    'S': 'stand',
    'D': 'double',
    'P': 'split',
    'R': 'surrender',
    'INSURANCE': 'insurance',
  }
  if (action.startsWith('bet-')) return action
  return map[action] || ''
}

export default function AdvicePanel({ phase, runningCount, decksRemaining, userSeat, seats, dealer }) {
  const trueCount = calculateTrueCount(runningCount, decksRemaining)
  const roundedTC = Math.round(trueCount * 10) / 10

  if (phase === 'betting' || phase === 'setup') {
    const advice = getBettingAdvice(trueCount)
    const actionClass = `bet-${advice.level}`
    return (
      <div className="advice-panel">
        <div className="advice-header">Agent Advice — Betting</div>
        <div className="advice-main">
          <span className={`advice-action ${actionClass}`}>{advice.text}</span>
          <span className="advice-detail">
            TC: {roundedTC > 0 ? '+' : ''}{roundedTC} — {advice.detail}
          </span>
        </div>
      </div>
    )
  }

  if (phase === 'playing' && userSeat && dealer) {
    const userSeatData = seats.find(s => s.id === userSeat)
    if (!userSeatData || !userSeatData.active) return null

    // Check if it's user's turn (no action taken yet, or hit)
    const userAction = userSeatData.action
    if (userAction && userAction !== 'hit') {
      return (
        <div className="advice-panel">
          <div className="advice-header">Your Turn — {userAction.toUpperCase()}</div>
          <div className="advice-main">
            <span className="advice-detail" style={{ color: 'var(--text-secondary)' }}>
              Action recorded. Waiting for next round.
            </span>
          </div>
        </div>
      )
    }

    const dealerUpCard = dealer.cards.find(c => c.faceUp)
    if (!dealerUpCard) {
      return (
        <div className="advice-panel">
          <div className="advice-header">Agent Advice — Playing</div>
          <div className="advice-main">
            <span className="advice-detail">Waiting for dealer's up card...</span>
          </div>
        </div>
      )
    }

    const canDouble = userSeatData.cards.filter(c => c.faceUp).length === 2
    const canSplit = userSeatData.cards.filter(c => c.faceUp).length === 2
    const canSurrender = userSeatData.cards.filter(c => c.faceUp).length === 2

    const advice = getActionAdvice(
      userSeatData.cards,
      dealerUpCard.value,
      trueCount,
      { canDouble, canSplit, canSurrender }
    )

    if (!advice || !advice.action) return null

    const actionLabel = advice.label || ACTION_LABELS[advice.action] || advice.action
    const actionClass = getAdviceActionClass(advice.action)

    return (
      <div className="advice-panel">
        <div className="advice-header">
          Agent Advice — Your Turn
          {advice.isDeviation && (
            <span className="advice-deviation-badge" style={{ marginLeft: 8 }}>COUNT DEVIATION</span>
          )}
        </div>
        <div className="advice-main">
          <span className={`advice-action ${actionClass}`}>{actionLabel}</span>
          <span className="advice-detail">
            RC: {runningCount > 0 ? '+' : ''}{runningCount} | TC: {roundedTC > 0 ? '+' : ''}{roundedTC} — {advice.detail}
          </span>
        </div>
      </div>
    )
  }

  if (phase === 'dealer') {
    const bettingAdvice = getBettingAdvice(trueCount)
    return (
      <div className="advice-panel">
        <div className="advice-header">Dealer Phase</div>
        <div className="advice-main">
          <span className="advice-detail">
            RC: {runningCount > 0 ? '+' : ''}{runningCount} | TC: {roundedTC > 0 ? '+' : ''}{roundedTC}
          </span>
          <span className="advice-detail">Next round: {bettingAdvice.text}</span>
        </div>
      </div>
    )
  }

  if (phase === 'results') {
    const advice = getBettingAdvice(trueCount)
    const actionClass = `bet-${advice.level}`
    return (
      <div className="advice-panel">
        <div className="advice-header">Round Complete — Next Bet</div>
        <div className="advice-main">
          <span className={`advice-action ${actionClass}`}>{advice.text}</span>
          <span className="advice-detail">
            TC: {roundedTC > 0 ? '+' : ''}{roundedTC} — {advice.detail}
          </span>
        </div>
      </div>
    )
  }

  return null
}
