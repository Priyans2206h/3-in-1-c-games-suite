#include "common.h"
#include "tictactoe.h"

static void print_board(char board[3][3]) {
    printf("\n");
    printf(COLOR_CYAN "        1   2   3\n" COLOR_RESET);
    printf("      +---+---+---+\n");
    for (int r = 0; r < 3; r++) {
        printf(COLOR_CYAN "    %d " COLOR_RESET "|", r + 1);
        for (int c = 0; c < 3; c++) {
            if (board[r][c] == 'X') {
                printf(" " COLOR_RED "%c" COLOR_RESET " |", board[r][c]);
            } else if (board[r][c] == 'O') {
                printf(" " COLOR_YELLOW "%c" COLOR_RESET " |", board[r][c]);
            } else {
                printf("   |");
            }
        }
        printf("\n      +---+---+---+\n");
    }
    printf("\n");
}

static int check_winner(char b[3][3]) {
    /* Rows and Columns */
    for (int i = 0; i < 3; i++) {
        if (b[i][0] != ' ' && b[i][0] == b[i][1] && b[i][1] == b[i][2]) return 1;
        if (b[0][i] != ' ' && b[0][i] == b[1][i] && b[1][i] == b[2][i]) return 1;
    }
    /* Diagonals */
    if (b[0][0] != ' ' && b[0][0] == b[1][1] && b[1][1] == b[2][2]) return 1;
    if (b[0][2] != ' ' && b[0][2] == b[1][1] && b[1][1] == b[2][0]) return 1;

    return 0;
}

static int is_board_full(char b[3][3]) {
    for (int r = 0; r < 3; r++) {
        for (int c = 0; c < 3; c++) {
            if (b[r][c] == ' ') return 0;
        }
    }
    return 1;
}

static void bot_move(char b[3][3], int *out_r, int *out_c) {
    /* 1. Can bot win in 1 move? */
    for (int r = 0; r < 3; r++) {
        for (int c = 0; c < 3; c++) {
            if (b[r][c] == ' ') {
                b[r][c] = 'O';
                if (check_winner(b)) {
                    *out_r = r;
                    *out_c = c;
                    b[r][c] = ' ';
                    return;
                }
                b[r][c] = ' ';
            }
        }
    }

    /* 2. Block player 'X' from winning */
    for (int r = 0; r < 3; r++) {
        for (int c = 0; c < 3; c++) {
            if (b[r][c] == ' ') {
                b[r][c] = 'X';
                if (check_winner(b)) {
                    *out_r = r;
                    *out_c = c;
                    b[r][c] = ' ';
                    return;
                }
                b[r][c] = ' ';
            }
        }
    }

    /* 3. Take center if available */
    if (b[1][1] == ' ') {
        *out_r = 1;
        *out_c = 1;
        return;
    }

    /* 4. Pick random available spot */
    int empty_r[9], empty_c[9], count = 0;
    for (int r = 0; r < 3; r++) {
        for (int c = 0; c < 3; c++) {
            if (b[r][c] == ' ') {
                empty_r[count] = r;
                empty_c[count] = c;
                count++;
            }
        }
    }
    if (count > 0) {
        int idx = rand() % count;
        *out_r = empty_r[idx];
        *out_c = empty_c[idx];
    }
}

void play_tictactoe(void) {
    clear_screen();
    printf(COLOR_BOLD COLOR_GREEN "========================================\n" COLOR_RESET);
    printf(COLOR_BOLD COLOR_GREEN "          TIC-TAC-TOE (X & O)          \n" COLOR_RESET);
    printf(COLOR_BOLD COLOR_GREEN "========================================\n\n" COLOR_RESET);

    printf("Choose Game Mode:\n");
    printf("1. Two Players (Player 1 [X] vs Player 2 [O])\n");
    printf("2. Single Player vs Computer (Player [X] vs Bot [O])\n");
    int mode = get_int_input("Enter choice (1-2): ", 1, 2);

    char p1_name[32] = "Player 1";
    char p2_name[32] = "Player 2";

    if (mode == 1) {
        printf("Enter name for Player 1 (X): ");
        char buf[64];
        if (fgets(buf, sizeof(buf), stdin)) {
            buf[strcspn(buf, "\r\n")] = '\0';
            if (strlen(buf) > 0) strncpy(p1_name, buf, sizeof(p1_name) - 1);
        }
        printf("Enter name for Player 2 (O): ");
        if (fgets(buf, sizeof(buf), stdin)) {
            buf[strcspn(buf, "\r\n")] = '\0';
            if (strlen(buf) > 0) strncpy(p2_name, buf, sizeof(p2_name) - 1);
        }
    } else {
        printf("Enter your name (X): ");
        char buf[64];
        if (fgets(buf, sizeof(buf), stdin)) {
            buf[strcspn(buf, "\r\n")] = '\0';
            if (strlen(buf) > 0) strncpy(p1_name, buf, sizeof(p1_name) - 1);
        }
        strcpy(p2_name, "Computer Bot");
    }

    char board[3][3];
    for (int r = 0; r < 3; r++) {
        for (int c = 0; c < 3; c++) {
            board[r][c] = ' ';
        }
    }

    int current_player = 1; /* 1: X, 2: O */
    int game_over = 0;

    while (!game_over) {
        clear_screen();
        printf(COLOR_BOLD COLOR_GREEN "=== TIC-TAC-TOE (X & O) ===\n" COLOR_RESET);
        printf("%s (" COLOR_RED "X" COLOR_RESET ")  VS  %s (" COLOR_YELLOW "O" COLOR_RESET ")\n", p1_name, p2_name);
        print_board(board);

        int row = -1, col = -1;
        if (current_player == 1) {
            printf(COLOR_BOLD "%s's turn (X):\n" COLOR_RESET, p1_name);
            while (1) {
                row = get_int_input("Enter Row (1-3): ", 1, 3) - 1;
                col = get_int_input("Enter Column (1-3): ", 1, 3) - 1;
                if (board[row][col] == ' ') {
                    board[row][col] = 'X';
                    break;
                }
                printf(COLOR_RED "Cell (%d, %d) is already occupied! Try another.\n" COLOR_RESET, row + 1, col + 1);
            }
        } else {
            printf(COLOR_BOLD "%s's turn (O):\n" COLOR_RESET, p2_name);
            if (mode == 2) {
                printf(COLOR_CYAN "Computer is thinking...\n" COLOR_RESET);
                bot_move(board, &row, &col);
                board[row][col] = 'O';
                printf("Computer chose Row %d, Col %d\n", row + 1, col + 1);
            } else {
                while (1) {
                    row = get_int_input("Enter Row (1-3): ", 1, 3) - 1;
                    col = get_int_input("Enter Column (1-3): ", 1, 3) - 1;
                    if (board[row][col] == ' ') {
                        board[row][col] = 'O';
                        break;
                    }
                    printf(COLOR_RED "Cell (%d, %d) is already occupied! Try another.\n" COLOR_RESET, row + 1, col + 1);
                }
            }
        }

        if (check_winner(board)) {
            clear_screen();
            print_board(board);
            if (current_player == 1) {
                printf(COLOR_BOLD COLOR_GREEN "🎉 Congratulations %s (X)! You won the game! 🎉\n" COLOR_RESET, p1_name);
            } else {
                printf(COLOR_BOLD COLOR_GREEN "🎉 Congratulations %s (O)! You won the game! 🎉\n" COLOR_RESET, p2_name);
            }
            game_over = 1;
        } else if (is_board_full(board)) {
            clear_screen();
            print_board(board);
            printf(COLOR_BOLD COLOR_YELLOW "🤝 It's a DRAW! Well played both!\n" COLOR_RESET);
            game_over = 1;
        } else {
            current_player = (current_player == 1) ? 2 : 1;
        }
    }

    wait_for_enter();
}
