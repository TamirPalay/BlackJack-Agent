// Basic Strategy for 4-6-8 decks, Dealer Hits Soft 17
// Actions: H=Hit, S=Stand, D=Double(else Hit), Ds=Double(else Stand),
//          P=Split, Ph=Split(else Hit), Pd=Split(else Double),
//          Rh=Surrender(else Hit), Rs=Surrender(else Stand), Rp=Surrender(else Split)

// Dealer up-card columns: 2, 3, 4, 5, 6, 7, 8, 9, 10, A
const DEALER_COLS = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'A']

// Hard totals (8 through 21)
const hardTotals = {
  //        2     3     4     5     6     7     8     9    10     A
  8:  ['H', 'H', 'H', 'H', 'H', 'H', 'H', 'H', 'H', 'H'],
  9:  ['H', 'D', 'D', 'D', 'D', 'H', 'H', 'H', 'H', 'H'],
  10: ['D', 'D', 'D', 'D', 'D', 'D', 'D', 'D', 'H', 'H'],
  11: ['D', 'D', 'D', 'D', 'D', 'D', 'D', 'D', 'D', 'H'],
  12: ['H', 'H', 'S', 'S', 'S', 'H', 'H', 'H', 'H', 'H'],
  13: ['S', 'S', 'S', 'S', 'S', 'H', 'H', 'H', 'H', 'H'],
  14: ['S', 'S', 'S', 'S', 'S', 'H', 'H', 'H', 'H', 'H'],
  15: ['S', 'S', 'S', 'S', 'S', 'H', 'H', 'H', 'Rh', 'H'],
  16: ['S', 'S', 'S', 'S', 'S', 'H', 'H', 'Rh', 'Rh', 'Rh'],
  17: ['S', 'S', 'S', 'S', 'S', 'S', 'S', 'S', 'S', 'Rs'],
  18: ['S', 'S', 'S', 'S', 'S', 'S', 'S', 'S', 'S', 'S'],
  19: ['S', 'S', 'S', 'S', 'S', 'S', 'S', 'S', 'S', 'S'],
  20: ['S', 'S', 'S', 'S', 'S', 'S', 'S', 'S', 'S', 'S'],
  21: ['S', 'S', 'S', 'S', 'S', 'S', 'S', 'S', 'S', 'S'],
}

// Soft totals (A+2 = soft 13 through A+9 = soft 20)
const softTotals = {
  //           2     3     4     5     6     7     8     9    10     A
  13: ['H', 'H', 'H', 'D', 'D', 'H', 'H', 'H', 'H', 'H'],  // A+2
  14: ['H', 'H', 'H', 'D', 'D', 'H', 'H', 'H', 'H', 'H'],  // A+3
  15: ['H', 'H', 'D', 'D', 'D', 'H', 'H', 'H', 'H', 'H'],  // A+4
  16: ['H', 'H', 'D', 'D', 'D', 'H', 'H', 'H', 'H', 'H'],  // A+5
  17: ['H', 'D', 'D', 'D', 'D', 'H', 'H', 'H', 'H', 'H'],  // A+6
  18: ['Ds','Ds','Ds','Ds','Ds','S', 'S', 'H', 'H', 'H'],   // A+7
  19: ['S', 'S', 'S', 'S', 'Ds','S', 'S', 'S', 'S', 'S'],  // A+8
  20: ['S', 'S', 'S', 'S', 'S', 'S', 'S', 'S', 'S', 'S'],  // A+9
}

// Pairs (2-2 through A-A)
const pairs = {
  //       2     3     4     5     6     7     8     9    10     A
  '2':  ['Ph','Ph','P', 'P', 'P', 'P', 'H', 'H', 'H', 'H'],
  '3':  ['Ph','Ph','P', 'P', 'P', 'P', 'H', 'H', 'H', 'H'],
  '4':  ['H', 'H', 'H', 'Ph','Ph','H', 'H', 'H', 'H', 'H'],
  '5':  ['D', 'D', 'D', 'D', 'D', 'D', 'D', 'D', 'H', 'H'],
  '6':  ['Ph','P', 'P', 'P', 'P', 'H', 'H', 'H', 'H', 'H'],
  '7':  ['P', 'P', 'P', 'P', 'P', 'P', 'H', 'H', 'H', 'H'],
  '8':  ['P', 'P', 'P', 'P', 'P', 'P', 'P', 'P', 'P', 'Rp'],
  '9':  ['P', 'P', 'P', 'P', 'P', 'S', 'P', 'P', 'S', 'S'],
  '10': ['S', 'S', 'S', 'S', 'S', 'S', 'S', 'S', 'S', 'S'],
  'A':  ['P', 'P', 'P', 'P', 'P', 'P', 'P', 'P', 'P', 'P'],
}

function getDealerIndex(dealerCard) {
  const normalized = ['J', 'Q', 'K'].includes(dealerCard) ? '10' : dealerCard
  return DEALER_COLS.indexOf(normalized)
}

export function getBasicStrategyAction(playerCards, dealerUpCard, canDouble = true, canSplit = true, canSurrender = true) {
  const faceUpCards = playerCards.filter(c => c.faceUp)
  if (faceUpCards.length === 0) return null

  const dealerIdx = getDealerIndex(dealerUpCard)
  if (dealerIdx === -1) return null

  // Check for pair
  if (canSplit && faceUpCards.length === 2) {
    const v1 = faceUpCards[0].value
    const v2 = faceUpCards[1].value
    const norm = v => ['10', 'J', 'Q', 'K'].includes(v) ? '10' : v
    if (norm(v1) === norm(v2)) {
      const pairKey = norm(v1)
      if (pairs[pairKey]) {
        const action = pairs[pairKey][dealerIdx]
        return resolveAction(action, canDouble, canSplit, canSurrender)
      }
    }
  }

  // Calculate hand total
  let total = 0
  let aces = 0
  for (const card of faceUpCards) {
    if (card.value === 'A') {
      aces++
      total += 11
    } else if (['J', 'Q', 'K', '10'].includes(card.value)) {
      total += 10
    } else {
      total += parseInt(card.value, 10)
    }
  }
  let soft = aces > 0
  while (total > 21 && aces > 0) {
    total -= 10
    aces--
    if (aces === 0) soft = false
  }

  // Soft totals
  if (soft && aces > 0 && total >= 13 && total <= 20) {
    const table = softTotals[total]
    if (table) {
      const action = table[dealerIdx]
      return resolveAction(action, canDouble, canSplit, canSurrender)
    }
  }

  // Hard totals
  const clampedTotal = Math.min(Math.max(total, 8), 21)
  const table = hardTotals[clampedTotal]
  if (table) {
    const action = table[dealerIdx]
    return resolveAction(action, canDouble, canSplit, canSurrender)
  }

  // Less than 8 always hit
  return 'H'
}

function resolveAction(action, canDouble, canSplit, canSurrender) {
  // If we can't do the recommended action, fall back
  switch (action) {
    case 'D':
      return canDouble ? 'D' : 'H'
    case 'Ds':
      return canDouble ? 'D' : 'S'
    case 'P':
      return canSplit ? 'P' : 'H'
    case 'Ph':
      return canSplit ? 'P' : 'H'
    case 'Pd':
      return canSplit ? 'P' : (canDouble ? 'D' : 'H')
    case 'Rh':
      return canSurrender ? 'R' : 'H'
    case 'Rs':
      return canSurrender ? 'R' : 'S'
    case 'Rp':
      return canSurrender ? 'R' : (canSplit ? 'P' : 'H')
    default:
      return action
  }
}

// Hi-Lo Index Deviations (Illustrious 18)
export function getCountDeviation(playerCards, dealerUpCard, trueCount, faceUpCards) {
  const cards = faceUpCards || playerCards.filter(c => c.faceUp)
  if (cards.length === 0) return null

  const dealerNorm = ['J', 'Q', 'K'].includes(dealerUpCard) ? '10' : dealerUpCard

  let total = 0
  let aces = 0
  for (const card of cards) {
    if (card.value === 'A') { aces++; total += 11 }
    else if (['J', 'Q', 'K', '10'].includes(card.value)) total += 10
    else total += parseInt(card.value, 10)
  }
  while (total > 21 && aces > 0) { total -= 10; aces-- }

  const tc = Math.round(trueCount)

  // Insurance
  if (dealerNorm === 'A' && tc >= 3) {
    return { action: 'INSURANCE', detail: 'Take insurance — TC ≥ 3' }
  }

  // 16 vs 10: stand if TC >= 0
  if (total === 16 && dealerNorm === '10' && tc >= 0) {
    return { action: 'S', detail: 'Stand 16v10 — TC ≥ 0 (deviation)' }
  }

  // 15 vs 10: surrender/stand if TC >= 4
  if (total === 15 && dealerNorm === '10' && tc >= 4) {
    return { action: 'S', detail: 'Stand/Surrender 15v10 — TC ≥ 4 (deviation)' }
  }

  // 10 vs 10: double if TC >= 4
  if (total === 10 && dealerNorm === '10' && tc >= 4) {
    return { action: 'D', detail: 'Double 10v10 — TC ≥ 4 (deviation)' }
  }

  // 12 vs 3: stand if TC >= 2
  if (total === 12 && dealerNorm === '3' && tc >= 2) {
    return { action: 'S', detail: 'Stand 12v3 — TC ≥ 2 (deviation)' }
  }

  // 12 vs 2: stand if TC >= 3
  if (total === 12 && dealerNorm === '2' && tc >= 3) {
    return { action: 'S', detail: 'Stand 12v2 — TC ≥ 3 (deviation)' }
  }

  // 11 vs A: double if TC >= 1
  if (total === 11 && dealerNorm === 'A' && tc >= 1) {
    return { action: 'D', detail: 'Double 11vA — TC ≥ 1 (deviation)' }
  }

  // 9 vs 2: double if TC >= 1
  if (total === 9 && dealerNorm === '2' && tc >= 1) {
    return { action: 'D', detail: 'Double 9v2 — TC ≥ 1 (deviation)' }
  }

  // 10 vs A: double if TC >= 4
  if (total === 10 && dealerNorm === 'A' && tc >= 4) {
    return { action: 'D', detail: 'Double 10vA — TC ≥ 4 (deviation)' }
  }

  // 9 vs 7: double if TC >= 3
  if (total === 9 && dealerNorm === '7' && tc >= 3) {
    return { action: 'D', detail: 'Double 9v7 — TC ≥ 3 (deviation)' }
  }

  return null
}

export function getActionAdvice(playerCards, dealerUpCard, trueCount, options = {}) {
  const { canDouble = true, canSplit = true, canSurrender = true } = options
  const faceUpCards = playerCards.filter(c => c.faceUp)

  // Check for count deviation first
  const deviation = getCountDeviation(playerCards, dealerUpCard, trueCount, faceUpCards)
  if (deviation) {
    return {
      action: deviation.action,
      detail: deviation.detail,
      isDeviation: true
    }
  }

  const baseAction = getBasicStrategyAction(playerCards, dealerUpCard, canDouble, canSplit, canSurrender)

  const actionLabels = {
    'H': 'HIT',
    'S': 'STAND',
    'D': 'DOUBLE DOWN',
    'P': 'SPLIT',
    'R': 'SURRENDER',
    'INSURANCE': 'TAKE INSURANCE'
  }

  return {
    action: baseAction,
    label: actionLabels[baseAction] || baseAction,
    detail: 'Basic strategy',
    isDeviation: false
  }
}

export const ACTION_LABELS = {
  'H': 'HIT',
  'S': 'STAND',
  'D': 'DOUBLE DOWN',
  'P': 'SPLIT',
  'R': 'SURRENDER',
  'INSURANCE': 'INSURANCE'
}
