# Blackjack Card Counting Agent

A real-time blackjack assistant designed to run side-by-side with a live or online game. It tracks the Hi-Lo card count as you input cards, applies full basic strategy, and gives you clear betting and action advice based on the current count.

---

## Features

- **Hi-Lo card counting** — running count and true count calculated live
- **Full basic strategy** — hard totals, soft totals, and pairs for 4-6-8 deck games (dealer hits soft 17)
- **Illustrious 18 count deviations** — basic strategy overrides triggered by the true count
- **Betting advice** — before each hand, the app tells you how much to bet based on the count
- **Action advice** — when it's your turn, the app recommends Hit / Stand / Double Down / Split / Surrender
- **Insurance advice** — recommends taking insurance when true count ≥ 3
- **Visual table** — 7-seat arc layout, dealer at top, quick card assignment per seat
- **Split support** — track both hands independently
- **Session stats** — hands played, count history, % of hands played with a favorable count
- **Shuffle reset** — one button clears the count and prompts you to re-estimate remaining decks
- **Unknown deck count** — adjustable decks-remaining slider since the exact shoe size is rarely known

---

## Getting Started

**Requirements:** Node.js 18+

```bash
# Install dependencies
npm install

# Start the dev server
npm run dev
```

Then open `http://localhost:5173` in your browser alongside your game.

---

## How to Use

### 1. Setup
- Select which seat you are sitting in (1–7)
- Set the number of active players at the table
- Enter your best estimate of how many decks are in the shoe (can be adjusted at any time)

### 2. Betting Phase
Before cards are dealt, the count and betting advice are displayed:

| True Count | Advice |
|---|---|
| ≤ 0 | Bet minimum — count is unfavorable |
| +1 to +2 | Bet 2x minimum — slight advantage |
| +3 to +4 | Bet 4x minimum — good advantage |
| ≥ +5 | Bet maximum — count is very favorable |

### 3. Dealing Cards
- Click a seat to select it
- Click a card value (A, 2–9, 10, J, Q, K) to assign it to that seat
- Cards are face-up by default; toggle to face-down for the dealer's hole card
- Face-down cards **do not affect the count** until revealed
- Each card assigned automatically updates the running count

### 4. Playing Phase
- Work through each player seat left to right
- Record what action each player takes: Hit, Stand, Double Down, Split, Surrender, Bust, or Blackjack
- When it reaches **your seat**, the advice panel shows the recommended action based on:
  - Your hand total (hard or soft)
  - The dealer's up card
  - The current true count (for deviation overrides)

### 5. Dealer Phase
- Reveal the dealer's hole card (this updates the count)
- Record the dealer's hits and final action

### 6. Results
- Record each player's outcome: Win, Lose, Push, or Blackjack
- Hit **New Round** to clear the table and return to the betting phase — the count continues

### 7. Shuffle
- Hit the **SHUFFLE** button at any time when the shoe is reshuffled
- This resets the running count to 0 and prompts you to re-enter estimated remaining decks

---

## Card Counting System — Hi-Lo

| Card | Count Value |
|---|---|
| 2, 3, 4, 5, 6 | +1 (low cards favor the dealer) |
| 7, 8, 9 | 0 (neutral) |
| 10, J, Q, K, A | -1 (high cards favor the player) |

**Running Count** — cumulative sum of all face-up cards seen since the last shuffle.

**True Count** — running count divided by estimated decks remaining. This normalizes the count across different shoe sizes and is what all advice is based on.

```
True Count = Running Count / Estimated Decks Remaining
```

Since the exact number of decks in the shoe is rarely known, use the slider to keep a rough estimate of how many decks have been played through.

---

## Basic Strategy

The app implements the mathematically optimal basic strategy for multi-deck games (4-6-8 decks) where the dealer hits on soft 17. This covers:

- **Hard totals** (8 through 21) vs every dealer up-card
- **Soft totals** (A+2 through A+9) vs every dealer up-card
- **Pairs** (2-2 through A-A) vs every dealer up-card, including split/double combinations

### Illustrious 18 Deviations

When the true count reaches certain thresholds, the optimal play deviates from base strategy. The app applies all 10 most impactful deviations automatically:

| Situation | Base Strategy | Deviation |
|---|---|---|
| Insurance | Never | Take if TC ≥ +3 |
| 16 vs 10 | Surrender/Hit | Stand if TC ≥ 0 |
| 15 vs 10 | Surrender/Hit | Stand if TC ≥ +4 |
| 10 vs 10 | Stand | Double if TC ≥ +4 |
| 12 vs 3 | Hit | Stand if TC ≥ +2 |
| 12 vs 2 | Hit | Stand if TC ≥ +3 |
| 11 vs A | Hit | Double if TC ≥ +1 |
| 9 vs 2 | Hit | Double if TC ≥ +1 |
| 10 vs A | Hit | Double if TC ≥ +4 |
| 9 vs 7 | Hit | Double if TC ≥ +3 |

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | React 18 |
| Build tool | Vite 5 |
| Styling | Plain CSS (no UI library) |
| State | React `useReducer` |
| Logic | Pure JavaScript (no dependencies) |

No backend, no API calls, no data leaves your device.

---

## Project Structure

```
src/
├── App.jsx                  # Root component, game state machine (useReducer)
├── main.jsx                 # React entry point
├── components/
│   ├── Table.jsx            # Visual table layout — 7-seat arc + dealer zone
│   ├── Seat.jsx             # Individual seat — cards, total, action/result badges
│   ├── CardInput.jsx        # 13-card grid with Hi-Lo indicators, face-up/down toggle
│   ├── AdvicePanel.jsx      # Betting advice + action advice with count deviation display
│   ├── CountDisplay.jsx     # Running count, true count, decks-remaining slider
│   └── Controls.jsx         # Phase flow buttons + Shuffle button
├── logic/
│   ├── counting.js          # Hi-Lo values, running/true count, betting advice tiers
│   ├── basicStrategy.js     # Full strategy tables + Illustrious 18 deviation overrides
│   └── gameState.js         # Phase constants and initial state factory
└── styles/
    ├── main.css             # Global styles, dark green felt theme
    ├── table.css            # Table layout and seat positioning
    └── components.css       # Component-level styles
```

---

## Disclaimer

Card counting is not illegal, but casinos reserve the right to refuse service. This tool is intended for educational purposes and personal use in legal contexts. Always check and comply with the rules of the venue or platform you are playing on.
