# 🎮 3-in-1 Retro Game Suite in C

A complete console arcade built purely in standard **C (C99)** featuring three classic games:
1. **Tic-Tac-Toe (X & O Game)** with Single Player AI Bot and 2-Player Local PvP
2. **Snake & Ladder** on a full 100-tile boustrophedon zigzag grid for 2–4 players
3. **Number Guessing Game** with 3 difficulty modes, dynamic range generation, and directional hints (from [pz.run/6RcTdHlVqCiRu](https://pz.run/6RcTdHlVqCiRu))

> **Academic Project:** Programming for Problem Solving  
> **Institution:** Unitedworld Institute of Technology (UIT) | Karnavati University  
> **Faculty:** Miki Patel  
> **Presented by:** Priyansh Patel, Hetkumar Patel, Dayal Trivedi  
> **Enrollment Nos:** 2000015200, 2000016215, 2000016206  

---

## 🌟 Live Demo (Vercel)

You can play all 3 games live directly in your browser on the interactive terminal simulator:  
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
├── guessnumber.h    # Number Guessing Game header
├── guessnumber.c    # Number Guessing Game logic & difficulty levels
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
gcc -Wall -Wextra -std=c99 -O2 -o game_suite main.c common.c tictactoe.c snakeladder.c guessnumber.c
```

### Run Native Game
```bash
./game_suite
```

---

## 🔗 Related Repositories

- **Standalone Number Guessing Game (C)**: [https://github.com/Priyans2206h/Number-Guessing-Game-C](https://github.com/Priyans2206h/Number-Guessing-Game-C)
- **Shared Programiz Playground**: [https://pz.run/6RcTdHlVqCiRu](https://pz.run/6RcTdHlVqCiRu)
