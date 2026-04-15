export const cardValues = {
  '2': 1, '3': 1, '4': 1, '5': 1, '6': 1,
  '7': 0, '8': 0, '9': 0,
  '10': -1, 'J': -1, 'Q': -1, 'K': -1, 'A': -1
}

export function getCardCountValue(card) {
  if (!card || !card.faceUp) return 0
  return cardValues[card.value] ?? 0
}

export function calculateRunningCount(dealtCards) {
  return dealtCards.reduce((sum, card) => sum + getCardCountValue(card), 0)
}

export function calculateTrueCount(runningCount, decksRemaining) {
  if (decksRemaining <= 0) return 0
  return runningCount / decksRemaining
}

export function getBettingAdvice(trueCount) {
  if (trueCount <= 0) {
    return { level: 'min', text: 'Bet MINIMUM', detail: 'Count is unfavorable', color: '#e74c3c' }
  } else if (trueCount <= 2) {
    return { level: '2x', text: 'Bet 2x MINIMUM', detail: 'Slight player advantage', color: '#f39c12' }
  } else if (trueCount <= 4) {
    return { level: '4x', text: 'Bet 4x MINIMUM', detail: 'Good player advantage', color: '#2ecc71' }
  } else {
    return { level: 'max', text: 'Bet MAXIMUM', detail: 'Count is very favorable!', color: '#27ae60' }
  }
}

export function getCountColor(count) {
  if (count > 0) return '#2ecc71'
  if (count < 0) return '#e74c3c'
  return '#95a5a6'
}

export function getCardNumericValue(cardValue) {
  if (cardValue === 'A') return 11
  if (['J', 'Q', 'K', '10'].includes(cardValue)) return 10
  return parseInt(cardValue, 10)
}

export function calculateHandTotal(cards) {
  if (!cards || cards.length === 0) return { total: 0, soft: false, bust: false }

  let total = 0
  let aces = 0

  for (const card of cards) {
    if (!card.faceUp) continue
    if (card.value === 'A') {
      aces++
      total += 11
    } else {
      total += getCardNumericValue(card.value)
    }
  }

  let soft = aces > 0
  while (total > 21 && aces > 0) {
    total -= 10
    aces--
    if (aces === 0) soft = false
  }

  return {
    total,
    soft: soft && total <= 21,
    bust: total > 21,
    blackjack: total === 21 && cards.filter(c => c.faceUp).length === 2
  }
}

export function isPair(cards) {
  const faceUp = cards.filter(c => c.faceUp)
  if (faceUp.length !== 2) return false
  const v1 = faceUp[0].value
  const v2 = faceUp[1].value
  // Normalize 10-value cards for pair checking
  const norm = v => ['10', 'J', 'Q', 'K'].includes(v) ? '10' : v
  return norm(v1) === norm(v2)
}
