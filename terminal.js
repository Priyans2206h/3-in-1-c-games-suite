(function () {
  const outputEl = document.getElementById('term-output');
  const inputEl = document.getElementById('term-input');
  const restartBtn = document.getElementById('btn-restart');
  const termBody = document.getElementById('term-body');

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
      if (board[1][1] === ' ') return [1, 1];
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
    boardMap[4] = 14; boardMap[9] = 31; boardMap[20] = 38; boardMap[28] = 84;
    boardMap[40] = 59; boardMap[51] = 67; boardMap[63] = 81; boardMap[71] = 91;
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

  // --- NUMBER GUESSING GAME ENGINE ---
  async function runNumberGuessing() {
    let playAgain = 1;

    while (playAgain === 1) {
      clearTerm();
      appendText('=========================================\n');
      appendText('   NUMBER GUESSING GAME (C MINI PROJECT) \n');
      appendText('=========================================\n\n');

      appendText('Select Difficulty Level:\n');
      appendText('1. Easy   (1 to 50  - 10 Tries)\n');
      appendText('2. Medium (1 to 100 - 7 Tries)\n');
      appendText('3. Hard   (1 to 200 - 5 Tries)\n\n');

      const choice = await getIntInput('Enter your choice (1-3): ', 1, 3);
      let maxRange = 100;
      let maxTries = 7;

      if (choice === 1) {
        maxRange = 50;
        maxTries = 10;
      } else if (choice === 3) {
        maxRange = 200;
        maxTries = 5;
      } else {
        maxRange = 100;
        maxTries = 7;
      }

      const secretNumber = Math.floor(Math.random() * maxRange) + 1;
      let attempts = 0;

      appendText(`\nI have chosen a secret number between 1 and ${maxRange}.\n`);
      appendText(`You have ${maxTries} attempts to guess it!\n`);

      while (attempts < maxTries) {
        const guess = await getIntInput(`\nAttempt ${attempts + 1}/${maxTries} - Enter your guess (1-${maxRange}): `, 1, maxRange);
        attempts++;

        if (guess === secretNumber) {
          appendText(`\n🎉 CONGRATULATIONS! You guessed ${secretNumber} in ${attempts} attempts! 🎉\n`);
          break;
        } else if (guess < secretNumber) {
          appendText('>> Too LOW! Try a higher number. ⬆️\n');
        } else {
          appendText('>> Too HIGH! Try a lower number. ⬇️\n');
        }

        if (attempts === maxTries) {
          appendText(`\n💀 GAME OVER! You ran out of tries. The secret number was ${secretNumber}.\n`);
        }
      }

      playAgain = await getIntInput('\nDo you want to play again? (1 = Yes, 0 = No): ', 0, 1);
    }

    appendText('\nThanks for playing Number Guessing Game!\n');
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
      appendText('  3. Number Guessing Game\n');
      appendText('  4. Exit\n\n');
      appendText('----------------------------------------------------\n');

      const choice = await getIntInput(' Enter your choice (1-4): ', 1, 4);

      if (choice === 1) await runTicTacToe();
      else if (choice === 2) await runSnakeAndLadder();
      else if (choice === 3) await runNumberGuessing();
      else if (choice === 4) {
        clearTerm();
        appendText('\nThanks for playing! Goodbye!\n\n');
        await waitForEnter();
      }
    }
  }

  window.addEventListener('DOMContentLoaded', () => {
    initArcade();
  });
})();
