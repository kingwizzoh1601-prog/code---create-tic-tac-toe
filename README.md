# CODE & CREATE | Tic-Tac-Toe

> **Think. Code. Create.** — BL4L Milestone 1 Capstone

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)

## Overview

A collaborative, responsive browser game combining classic Tic-Tac-Toe with a black-and-gold glassmorphism interface, computer intelligence and persistent statistics. Built with vanilla JavaScript, HTML and CSS to demonstrate DOM manipulation, algorithms, accessibility and Git collaboration.

## Features

- Local Player vs Player (PvP) and Player vs Computer (PvC).
- Custom player names and X/O selection.
- Standard 3 × 3 board, win and draw detection, occupied-cell protection and winning animations.
- Start, restart, stop and forfeit controls without refreshing.
- Alternating starting players on restarted rounds.
- Easy, Medium, Hard and automatic computer difficulty.
- Separate PvP and PvC statistics, current and best Player 1 win streaks, and the latest 30 match records across both modes.
- Persistent settings, statistics, history and sound preference using localStorage.
- Responsive design, optional sound effects, keyboard controls and custom favicon.

## How to play

1. Enter player names and select Player 1's symbol.
2. Choose PvP or PvC. In PvC, select a computer strategy.
3. Click **Start game** to apply settings.
4. Place marks in empty squares. Three matching marks in a row, column or diagonal win; a full board without a winner is a draw.
5. Restart for another round, forfeit to concede, or stop to end an unfinished round without recording a loss.
6. Review statistics and match history below the board.

## Computer intelligence

| Strategy | Behaviour |
| --- | --- |
| Easy — Random | Randomly selects an available square. |
| Medium — Strategic | Prioritizes immediate wins, blocks threats, then prefers the centre and corners. |
| Hard — Minimax | Searches future legal moves and chooses the best-scoring outcome. |
| Automatic | Uses the saved best human PvC win streak to determine difficulty. |

Automatic mode unlocks Medium at the selected threshold (3, 5 or 7 consecutive wins), and Hard at twice that threshold. For example, a threshold of 5 unlocks Medium at 5 and Hard at 10. Manual selection bypasses progression.

Minimax recursively evaluates winning, losing and drawing positions, assuming optimal opponent responses. The search uses a temporary board to avoid modifying the live game state.

## Technologies

HTML5, CSS3, vanilla JavaScript, Web Audio API, localStorage, Git and GitHub. No framework, package installation or backend is required.

## Project structure

```text
code---create-tic-tac-toe/
├── index.html
├── css/style.css
├── js/script.js
├── assets/images/favicon.svg
├── .gitignore
└── README.md
```

## Run locally

```bash
git clone https://github.com/kingwizzoh1601-prog/code---create-tic-tac-toe.git
cd code---create-tic-tac-toe
python3 -m http.server 8000
```

Open http://localhost:8000/ in your browser. Press Ctrl+C to stop the server.

## Accessibility and testing

Semantic HTML, labelled controls, descriptive board-cell labels, live game status, visible keyboard focus and reduced-motion support are included.

All 13 locally reported release checks passed: Easy, Medium and Hard gameplay; computer play as X and O; alternating starters; automatic difficulty progression; winner and draw announcements; persistent statistics and history; sound; stop and forfeit; responsive mobile layout; keyboard navigation; and no observed JavaScript runtime errors.

These are manual release checks, not an independent accessibility audit or automated CI certification.

## Team members and contributions

| Team member | Role and contribution |
| --- | --- |
| **Williamson Wafula Wechuli** | Team leader, HTML structure, coordination, integration, documentation and testing. |
| **Babirye Shellah** | CSS development, black-and-gold glassmorphism, responsive layout and visual design. |
| **Mya Orina** | JavaScript game logic, computer strategies, Minimax algorithm and statistics foundations. |

The team used feature branches, meaningful commits and pull requests to develop and integrate the application.

## Deployment

[Source repository](https://github.com/kingwizzoh1601-prog/code---create-tic-tac-toe)

**Live game:** [Play CODE & CREATE Tic-Tac-Toe](https://kingwizzoh1601-prog.github.io/code---create-tic-tac-toe/)

After merging the release into main, configure Settings → Pages → Deploy from a branch → main → /(root).

## Data and privacy

Settings and match records are stored locally in the browser. Statistics are associated with player slots rather than individual accounts. Clearing browser storage or changing browsers may reset the saved data.

## Future improvements

Online multiplayer, additional themes, expanded analytics and installable progressive web app support.

## Acknowledgements

Developed for the BL4L Milestone 1 Capstone, with appreciation for the learning resources and collaborative contributions of the team.

**CODE & CREATE — Think. Code. Create.**
