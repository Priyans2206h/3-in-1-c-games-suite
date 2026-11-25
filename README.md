# 🎮 3-in-1 Retro Game Suite in C

A complete, full-fledged retro console arcade built purely in standard **C (C99)** featuring three classic games:
1. **Tic-Tac-Toe (X & O Game)** with Single Player AI Bot and 2-Player Local PvP
2. **Snake & Ladder** on a full 100-tile boustrophedon zigzag grid for 2–4 players
3. **Mini Ludo** with yards, 28-cell main track, home stretches, and token capture rules

> **Academic Project:** Programming for Problem Solving  
> **Institution:** Unitedworld Institute of Technology (UIT) | Karnavati University  
> **Faculty:** Miki Patel  
> **Author:** Priyansh Patel  

---

## 🌟 Live Demo (Vercel)

You can play the games live directly in your browser on the interactive terminal simulator:  
👉 **[Play Live on Vercel](https://vercel.com)** *(Deploy with 1-click import from this GitHub repo)*

---

## 📂 Project Architecture

```
├── main.c           # Main menu & arcade launcher
├── common.h         # Shared ANSI color codes & utility prototypes
├── common.c         # Cross-platform screen clear, dice roll & input sanitizer
├── tictactoe.h      # Tic-Tac-Toe header
├── tictactoe.c      # 3x3 grid logic, win/draw detection, AI bot
├── snakeladder.h    # Snake & Ladder header
├── snakeladder.c    # 100-square grid rendering, ladders/snakes LUT
├── ludo.h           # Mini Ludo header
├── ludo.c           # Yard activation, token state machine, captures, home stretch
├── Makefile         # Automated build pipeline for GCC/Clang
├── 3_in_1_Games_C_Project_Presentation.pptx # Official PPTX presentation with KU/NAAC A+ template
├── index.html       # Web showcase & interactive terminal emulator
├── style.css        # Modern responsive dark-mode styling
├── terminal.js      # Full JS terminal engine simulating C arcade
└── vercel.json      # Vercel deployment configuration
```

---

## 💻 Local Compilation & Running (C Native)

### Prerequisites
- GCC or Clang compiler
- Make (optional, direct gcc command provided)

### Build with Make
```bash
make
```

Or compile manually with `gcc`:
```bash
gcc -Wall -Wextra -std=c99 -O2 -o game_suite main.c common.c tictactoe.c snakeladder.c ludo.c
```

### Run Native Game
```bash
./game_suite
```

---

## 🚀 How to Deploy to Vercel

1. Go to [vercel.com](https://vercel.com) and log in with your GitHub account.
2. Click **Add New...** → **Project**.
3. Select this repository: `3-in-1-c-games-suite`.
4. Leave all build settings default (Framework preset: **Other** / Static).
5. Click **Deploy**! Your project will be live with an active web terminal emulator.
