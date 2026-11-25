(function () {
  const outputEl = document.getElementById('term-output');
  const inputEl = document.getElementById('term-input');
  const restartBtn = document.getElementById('btn-restart');
  const termBody = document.getElementById('term-body');

  let state = 'MAIN_MENU';
  let inputResolver = null;

  function scrollToBottom() {
    termBody.scrollTop = termBody.scrollHeight;
  }

  function appendText(text) {
    outputEl.textContent += text;
    scrollToBottom();
  }

  function clearTerm() {
    outputEl.textContent = '';
  }

  function askInput(placeholder = 'Type response and press Enter...') {
    inputEl.placeholder = placeholder;
    inputEl.value = '';
    inputEl.focus();
    return new Promise((resolve) => {
      inputResolver = resolve;
    });
  }

  inputEl.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') {
      const val = inputEl.value;
      inputEl.value = '';
      if (inputResolver) {
        appendText('> ' + val + '\n');
        const resolve = inputResolver;
        inputResolver = null;
        resolve(val);
      }
    }
  });

  restartBtn.addEventListener('click', () => {
    initArcade();
  });

  // Safe integer prompt
  async function getIntInput(promptText, minVal, maxVal) {
    while (true) {
      appendText(promptText);
      const valStr = await askInput(`Enter number (${minVal}-${maxVal})...`);
      const val = parseInt(valStr.trim(), 10);
      if (!isNaN(val) && val >= minVal && val <= maxVal) {
        return val;
      }
      appendText(`Invalid input! Please enter a number between ${minVal} and ${maxVal}.\n`);
    }
  }

  async function waitForEnter() {
    appendText('\n[Press Enter to continue...]');
    await askInput('Press Enter to continue...');
  }

  function rollDice() {
    return Math.floor(Math.random() * 6) + 1;
  }

  // --- TIC TAC TOE ENGINE ---
  async function runTicTacToe() {
    clearTerm();
    appendText('========================================\n');
    appendText('          TIC-TAC-TOE (X & O)          \n');
    appendText('========================================\n\n');
    appendText('Choose Game Mode:\n');
    appendText('1. Two Players (Player 1 [X] vs Player 2 [O])\n');
    appendText('2. Single Player vs Computer (Player [X] vs Bot [O])\n\n');

    const mode = await getIntInput('Enter choice (1-2): ', 1, 2);

    let p1Name = 'Player 1';
    let p2Name = 'Player 2';

    if (mode === 1) {
      appendText('Enter name for Player 1 (X): ');
      const n1 = (await askInput()).trim();
      if (n1) p1Name = n1;
      appendText('Enter name for Player 2 (O): ');
      const n2 = (await askInput()).trim();
      if (n2) p2Name = n2;
    } else {
      appendText('Enter your name (X): ');
      const n1 = (await askInput()).trim();
      if (n1) p1Name = n1;
      p2Name = 'Computer Bot';
    }

    const board = [
      [' ', ' ', ' '],
      [' ', ' ', ' '],
      [' ', ' ', ' ']
    ];

    function printBoard() {
      let s = '\n';
      s += '        1   2   3\n';
      s += '      +---+---+---+\n';
      for (let r = 0; r < 3; r++) {
        s += `    ${r + 1} |`;
        for (let c = 0; c < 3; c++) {
          s += ` ${board[r][c]} |`;
        }
        s += '\n      +---+---+---+\n';
      }
      s += '\n';
      return s;
    }

    function checkWinner(b) {
      for (let i = 0; i < 3; i++) {
        if (b[i][0] !== ' ' && b[i][0] === b[i][1] && b[i][1] === b[i][2]) return true;
        if (b[0][i] !== ' ' && b[0][i] === b[1][i] && b[1][i] === b[2][i]) return true;
      }
      if (b[0][0] !== ' ' && b[0][0] === b[1][1] && b[1][1] === b[2][2]) return true;
      if (b[0][2] !== ' ' && b[0][2] === b[1][1] && b[1][1] === b[2][0]) return true;
      return false;
    }

    function isBoardFull(b) {
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
          if (b[r][c] === ' ') return false;
        }
      }
      return true;
    }

    function botMove() {
      // 1. Can Bot win?
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
          if (board[r][c] === ' ') {
            board[r][c] = 'O';
            if (checkWinner(board)) {
              board[r][c] = ' ';
              return [r, c];
            }
            board[r][c] = ' ';
          }
        }
      }
      // 2. Block X?
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
          if (board[r][c] === ' ') {
            board[r][c] = 'X';
            if (checkWinner(board)) {
              board[r][c] = ' ';
              return [r, c];
            }
            board[r][c] = ' ';
          }
        }
      }
      // 3. Center
      if (board[1][1] === ' ') return [1, 1];
      // 4. Random open spot
      const empties = [];
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
          if (board[r][c] === ' ') empties.push([r, c]);
        }
      }
      return empties[Math.floor(Math.random() * empties.length)];
    }

    let currentPlayer = 1;
    let gameOver = false;

    while (!gameOver) {
      clearTerm();
      appendText('=== TIC-TAC-TOE (X & O) ===\n');
      appendText(`${p1Name} (X)  VS  ${p2Name} (O)\n`);
      appendText(printBoard());

      let r = -1, c = -1;
      if (currentPlayer === 1) {
        appendText(`${p1Name}'s turn (X):\n`);
        while (true) {
          r = (await getIntInput('Enter Row (1-3): ', 1, 3)) - 1;
          c = (await getIntInput('Enter Column (1-3): ', 1, 3)) - 1;
          if (board[r][c] === ' ') {
            board[r][c] = 'X';
            break;
          }
          appendText(`Cell (${r + 1}, ${c + 1}) is already occupied! Try another.\n`);
        }
      } else {
        appendText(`${p2Name}'s turn (O):\n`);
        if (mode === 2) {
          appendText('Computer is thinking...\n');
          [r, c] = botMove();
          board[r][c] = 'O';
          appendText(`Computer chose Row ${r + 1}, Col ${c + 1}\n`);
        } else {
          while (true) {
            r = (await getIntInput('Enter Row (1-3): ', 1, 3)) - 1;
            c = (await getIntInput('Enter Column (1-3): ', 1, 3)) - 1;
            if (board[r][c] === ' ') {
              board[r][c] = 'O';
              break;
            }
            appendText(`Cell (${r + 1}, ${c + 1}) is already occupied! Try another.\n`);
          }
        }
      }

      if (checkWinner(board)) {
        clearTerm();
        appendText(printBoard());
        const winner = currentPlayer === 1 ? p1Name : p2Name;
        const mark = currentPlayer === 1 ? 'X' : 'O';
        appendText(`🎉 Congratulations ${winner} (${mark})! You won the game! 🎉\n`);
        gameOver = true;
      } else if (isBoardFull(board)) {
        clearTerm();
        appendText(printBoard());
        appendText("🤝 It's a DRAW! Well played both!\n");
        gameOver = true;
      } else {
        currentPlayer = currentPlayer === 1 ? 2 : 1;
      }
    }

    await waitForEnter();
  }

  // --- SNAKE & LADDER ENGINE ---
  async function runSnakeAndLadder() {
    clearTerm();
    appendText('========================================\n');
    appendText('        SNAKE AND LADDER GAME           \n');
    appendText('========================================\n\n');

    const boardMap = {};
    for (let i = 1; i <= 100; i++) boardMap[i] = i;
    // Ladders
    boardMap[4] = 14; boardMap[9] = 31; boardMap[20] = 38; boardMap[28] = 84;
    boardMap[40] = 59; boardMap[51] = 67; boardMap[63] = 81; boardMap[71] = 91;
    // Snakes
    boardMap[17] = 7; boardMap[54] = 34; boardMap[62] = 19; boardMap[64] = 60;
    boardMap[87] = 24; boardMap[93] = 73; boardMap[95] = 75; boardMap[99] = 78;

    const numPlayers = await getIntInput('Enter number of players (2 to 4): ', 2, 4);
    appendText('\nChoose game setup:\n');
    appendText('1. All Human Players\n');
    appendText('2. 1 Human vs Computer Bots\n');
    const setup = await getIntInput('Enter choice (1-2): ', 1, 2);

    const players = [];
    for (let i = 0; i < numPlayers; i++) {
      if (setup === 2 && i > 0) {
        players.push({ name: `Bot ${i}`, isBot: true, pos: 0 });
      } else {
        appendText(`Enter name for Player ${i + 1}: `);
        const name = (await askInput()).trim() || `Player ${i + 1}`;
        players.push({ name, isBot: false, pos: 0 });
      }
    }

    function renderBoard() {
      let s = '\n------------------------------------------------------------\n';
      s += '                  SNAKE & LADDER BOARD                      \n';
      s += '------------------------------------------------------------\n';

      for (let row = 9; row >= 0; row--) {
        s += '|';
        for (let col = 0; col < 10; col++) {
          const sq = (row % 2 === 1) ? (row * 10 + (10 - col)) : (row * 10 + (col + 1));
          const pIndex = players.findIndex(p => p.pos === sq);
          if (pIndex !== -1) {
            s += `P${pIndex + 1}  |`;
          } else if (boardMap[sq] > sq) {
            s += `L${sq < 10 ? ' ' + sq : sq}|`;
          } else if (boardMap[sq] < sq) {
            s += `S${sq < 10 ? ' ' + sq : sq}|`;
          } else {
            s += `${sq < 10 ? '  ' + sq : (sq < 100 ? ' ' + sq : sq)}|`;
          }
        }
        s += '\n';
      }
      s += '------------------------------------------------------------\n';
      s += 'Ladders: 4->14, 9->31, 20->38, 28->84, 40->59, 51->67, 63->81, 71->91\n';
      s += 'Snakes:  17->7, 54->34, 62->19, 64->60, 87->24, 93->73, 95->75, 99->78\n';
      s += '------------------------------------------------------------\n';
      return s;
    }

    let turn = 0;
    let winner = null;

    while (!winner) {
      clearTerm();
      appendText(renderBoard());
      appendText('\nCurrent Standings:\n');
      players.forEach((p, idx) => {
        appendText(`  P${idx + 1} (${p.name}): Square ${p.pos}\n`);
      });
      appendText('\n');

      const curIdx = turn % numPlayers;
      const cur = players[curIdx];
      appendText(`${cur.name}'s turn (P${curIdx + 1})!\n`);

      if (!cur.isBot) {
        appendText('Press Enter to roll the dice...');
        await askInput('Press Enter to roll...');
      } else {
        appendText('Bot is rolling dice...\n');
      }

      const dice = rollDice();
      appendText(`🎲 You rolled a ${dice}!\n`);

      const oldPos = cur.pos;
      if (oldPos + dice <= 100) {
        let newPos = oldPos + dice;
        appendText(`Moved from ${oldPos} to ${newPos}.\n`);

        if (boardMap[newPos] > newPos) {
          appendText(`🎉 LADDER! Climbed up from ${newPos} to ${boardMap[newPos]}!\n`);
          newPos = boardMap[newPos];
        } else if (boardMap[newPos] < newPos) {
          appendText(`🐍 OOPS! Bitten by snake! Slid down from ${newPos} to ${boardMap[newPos]}!\n`);
          newPos = boardMap[newPos];
        }

        cur.pos = newPos;
        if (cur.pos === 100) {
          winner = cur;
          break;
        }
      } else {
        appendText('Need exact roll to reach 100! Turn skipped.\n');
      }

      if (dice === 6) {
        appendText('🌟 Rolled a 6! You get an extra roll!\n');
        await waitForEnter();
        continue;
      }

      await waitForEnter();
      turn++;
    }

    clearTerm();
    appendText(renderBoard());
    appendText(`\n🏆🏆🏆 CONGRATULATIONS ${winner.name}! YOU WON THE GAME! 🏆🏆🏆\n\n`);
    await waitForEnter();
  }

  // --- LUDO ENGINE ---
  async function runLudo() {
    clearTerm();
    appendText('========================================\n');
    appendText('              MINI LUDO                \n');
    appendText('========================================\n\n');
    appendText('Rules:\n');
    appendText('- Roll a 6 to bring a token out of Base to Start.\n');
    appendText('- Roll 6 awards an extra roll!\n');
    appendText('- Complete 28 track steps + 4 home stretch steps to finish a token.\n');
    appendText("- Landing on an opponent's token sends it back to Base!\n");
    appendText('- First player to get both tokens to HOME wins!\n\n');

    const numPlayers = await getIntInput('Enter number of players (2 to 4): ', 2, 4);
    appendText('\nChoose game setup:\n');
    appendText('1. All Human Players\n');
    appendText('2. 1 Human vs Computer Bots\n');
    const setup = await getIntInput('Enter choice (1-2): ', 1, 2);

    const symbols = ['R', 'B', 'G', 'Y'];
    const offsets = [0, 7, 14, 21];
    const TRACK_LEN = 28;
    const HOME_STRETCH = 4;
    const TOTAL_STEPS = TRACK_LEN + HOME_STRETCH;

    const players = [];
    for (let i = 0; i < numPlayers; i++) {
      let name = `Player ${i + 1}`;
      let isBot = false;
      if (setup === 2 && i > 0) {
        name = `Bot ${i}`;
        isBot = true;
      } else {
        appendText(`Enter name for Player ${i + 1} (${symbols[i]}): `);
        const entered = (await askInput()).trim();
        if (entered) name = entered;
      }
      players.push({
        name,
        isBot,
        symbol: symbols[i],
        offset: offsets[i],
        tokens: [-1, -1] // -1 = Base, 0..27 = track, 28..31 = stretch, 32 = HOME
      });
    }

    function getGlobalCoord(st, offset) {
      if (st < 0 || st >= TRACK_LEN) return -1;
      return (offset + st) % TRACK_LEN;
    }

    function printLudoBoard() {
      let s = '\n====================== MINI LUDO BOARD ======================\n';
      players.forEach(p => {
        s += `${p.name} (${p.symbol}): `;
        p.tokens.forEach((st, idx) => {
          s += `[Token ${idx + 1}: `;
          if (st === -1) s += 'In Base]';
          else if (st === TOTAL_STEPS) s += 'FINISHED ★]';
          else if (st >= TRACK_LEN) s += `Home Stretch ${st - TRACK_LEN + 1}/4]`;
          else s += `Cell ${getGlobalCoord(st, p.offset)} (step ${st + 1}/${TOTAL_STEPS})]`;
          s += '  ';
        });
        s += '\n';
      });

      s += `\nMain Track [Cells 0 to ${TRACK_LEN - 1}] (Starts marked with *):\n+`;
      for (let i = 0; i < TRACK_LEN; i++) s += '----+';
      s += '\n|';
      for (let i = 0; i < TRACK_LEN; i++) {
        let isStart = players.some(p => p.offset === i);
        let cellOccupants = '';
        players.forEach(p => {
          p.tokens.forEach((st, tidx) => {
            if (st >= 0 && st < TRACK_LEN && getGlobalCoord(st, p.offset) === i) {
              cellOccupants += `${p.symbol}${tidx + 1}`;
            }
          });
        });

        if (cellOccupants) {
          s += `${cellOccupants.padEnd(4, ' ').substring(0, 4)}|`;
        } else if (isStart) {
          s += ' *  |';
        } else {
          s += ` ${i < 10 ? '0' + i : i} |`;
        }
      }
      s += '\n+';
      for (let i = 0; i < TRACK_LEN; i++) s += '----+';
      s += '\n=============================================================\n';
      return s;
    }

    let turn = 0;
    let winner = null;

    while (!winner) {
      clearTerm();
      appendText(printLudoBoard());

      const curIdx = turn % numPlayers;
      const cur = players[curIdx];
      appendText(`${cur.name}'s turn (${cur.symbol})!\n`);

      if (!cur.isBot) {
        appendText('Press Enter to roll the dice...');
        await askInput('Press Enter to roll...');
      } else {
        appendText('Bot is rolling...\n');
      }

      const dice = rollDice();
      appendText(`🎲 You rolled a ${dice}!\n\n`);

      const playable = [false, false];
      let playableCount = 0;

      cur.tokens.forEach((st, idx) => {
        if (st === -1) {
          if (dice === 6) { playable[idx] = true; playableCount++; }
        } else if (st < TOTAL_STEPS) {
          if (st + dice <= TOTAL_STEPS) { playable[idx] = true; playableCount++; }
        }
      });

      if (playableCount === 0) {
        appendText(`No valid moves available with roll ${dice}!\n`);
      } else {
        let chosen = -1;
        if (playableCount === 1) {
          chosen = playable[0] ? 0 : 1;
          appendText(`Automatically moving Token ${chosen + 1} (only valid move).\n`);
        } else {
          if (cur.isBot) {
            chosen = (playable[0] && cur.tokens[0] === -1) ? 0 : (playable[1] && cur.tokens[1] === -1 ? 1 : 0);
            appendText(`Bot chose to move Token ${chosen + 1}.\n`);
          } else {
            appendText('Choose token to move:\n');
            cur.tokens.forEach((st, idx) => {
              if (playable[idx]) {
                if (st === -1) appendText(`  ${idx + 1}. Token ${idx + 1} (Bring out from Base to Start)\n`);
                else appendText(`  ${idx + 1}. Token ${idx + 1} (Advance from step ${st} to ${st + dice})\n`);
              }
            });
            while (true) {
              const sel = (await getIntInput('Select token (1-2): ', 1, 2)) - 1;
              if (playable[sel]) {
                chosen = sel;
                break;
              }
              appendText(`Token ${sel + 1} cannot be moved! Choose an active token.\n`);
            }
          }
        }

        // Apply move
        if (cur.tokens[chosen] === -1) {
          cur.tokens[chosen] = 0;
          appendText(`🌟 Token ${chosen + 1} entered the board at Start Cell ${cur.offset}!\n`);
        } else {
          cur.tokens[chosen] += dice;
          const newSt = cur.tokens[chosen];
          if (newSt === TOTAL_STEPS) {
            appendText(`🎉 Token ${chosen + 1} REACHED HOME! 🏁\n`);
          } else if (newSt >= TRACK_LEN) {
            appendText(`Token ${chosen + 1} is in the Home Stretch (${newSt - TRACK_LEN + 1}/4)!\n`);
          } else {
            const gCell = getGlobalCoord(newSt, cur.offset);
            appendText(`Token ${chosen + 1} moved to Cell ${gCell}.\n`);

            // Captures
            players.forEach((other, oIdx) => {
              if (oIdx !== curIdx) {
                other.tokens.forEach((ost, otIdx) => {
                  if (ost >= 0 && ost < TRACK_LEN && getGlobalCoord(ost, other.offset) === gCell) {
                    appendText(`💥 CAPTURE! ${cur.name}'s Token ${chosen + 1} captured ${other.name}'s Token ${otIdx + 1}! Sent back to Base!\n`);
                    other.tokens[otIdx] = -1;
                  }
                });
              }
            });
          }
        }
      }

      if (cur.tokens.every(st => st === TOTAL_STEPS)) {
        winner = cur;
        break;
      }

      if (dice === 6) {
        appendText('🌟 Rolled a 6! You get an extra roll!\n');
        await waitForEnter();
        continue;
      }

      await waitForEnter();
      turn++;
    }

    clearTerm();
    appendText(printLudoBoard());
    appendText(`\n🏆🏆🏆 CONGRATULATIONS ${winner.name}! YOU WON THE LUDO GAME! 🏆🏆🏆\n\n`);
    await waitForEnter();
  }

  // --- MAIN ARCADE LOOP ---
  async function initArcade() {
    clearTerm();
    while (true) {
      clearTerm();
      appendText('====================================================\n');
      appendText('             3-IN-1 RETRO GAME SUITE (C)            \n');
      appendText('====================================================\n');
      appendText(' Welcome to the classic games console arcade in C!\n');
      appendText('----------------------------------------------------\n');
      appendText(' Please choose a game to play:\n\n');
      appendText('  1. Tic-Tac-Toe (X & O Game)\n');
      appendText('  2. Snake and Ladder\n');
      appendText('  3. Ludo (Mini Ludo)\n');
      appendText('  4. Exit\n\n');
      appendText('----------------------------------------------------\n');

      const choice = await getIntInput(' Enter your choice (1-4): ', 1, 4);

      if (choice === 1) await runTicTacToe();
      else if (choice === 2) await runSnakeAndLadder();
      else if (choice === 3) await runLudo();
      else if (choice === 4) {
        clearTerm();
        appendText('\nThanks for playing! Goodbye!\n\n');
        await waitForEnter();
      }
    }
  }

  // Start arcade on page load
  window.addEventListener('DOMContentLoaded', () => {
    initArcade();
  });
})();
