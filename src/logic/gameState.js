export const PHASES = {
  SETUP: 'setup',
  BETTING: 'betting',
  DEALING: 'dealing',
  PLAYING: 'playing',
  DEALER: 'dealer',
  RESULTS: 'results'
}

export const ACTIONS = {
  HIT: 'hit',
  STAND: 'stand',
  DOUBLE: 'double',
  SPLIT: 'split',
  SURRENDER: 'surrender',
  BUST: 'bust',
  BLACKJACK: 'blackjack'
}

export const RESULTS = {
  WIN: 'win',
  LOSE: 'lose',
  PUSH: 'push',
  BLACKJACK: 'blackjack'
}

export function createSeat(id) {
  return {
    id,
    active: false,
    isUser: false,
    cards: [],
    action: null,
    result: null
  }
}

export function createDealer() {
  return {
    id: 'dealer',
    cards: [],
    action: null
  }
}

export function createCard(value, faceUp = true, id = null) {
  return {
    id: id || `${value}-${Date.now()}-${Math.random()}`,
    value,
    faceUp
  }
}

export function createInitialState() {
  return {
    phase: PHASES.SETUP,
    userSeat: null,
    seats: Array.from({ length: 7 }, (_, i) => createSeat(i + 1)),
    dealer: createDealer(),
    runningCount: 0,
    decksRemaining: 6,
    dealtCards: [],
    countHistory: [],
    handsPlayed: 0,
    favorableHands: 0,
    activePlayerIndex: 0,
    sessionStartCount: 0
  }
}

export function getActiveSeatIds(seats) {
  return seats.filter(s => s.active).map(s => s.id)
}

export function getNextActivePlayer(seats, currentIndex) {
  const active = seats.filter(s => s.active)
  return active[currentIndex + 1] || null
}
