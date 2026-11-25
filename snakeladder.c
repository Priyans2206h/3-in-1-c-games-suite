#include "common.h"
#include "snakeladder.h"

#define BOARD_SIZE 100

static int board_map[BOARD_SIZE + 1];

static void init_board_map(void) {
    for (int i = 0; i <= BOARD_SIZE; i++) {
        board_map[i] = i;
    }

    /* Ladders (Bottom -> Top) */
    board_map[4]  = 14;
    board_map[9]  = 31;
    board_map[20] = 38;
    board_map[28] = 84;
    board_map[40] = 59;
    board_map[51] = 67;
    board_map[63] = 81;
    board_map[71] = 91;

    /* Snakes (Head -> Tail) */
    board_map[17] = 7;
    board_map[54] = 34;
    board_map[62] = 19;
    board_map[64] = 60;
    board_map[87] = 24;
    board_map[93] = 73;
    board_map[95] = 75;
    board_map[99] = 78;
}

static void display_board(int *positions, int num_players, const char player_colors[][16]) {
    printf(COLOR_CYAN "\n------------------------------------------------------------\n" COLOR_RESET);
    printf("                  SNAKE & LADDER BOARD                      \n");
    printf(COLOR_CYAN "------------------------------------------------------------\n" COLOR_RESET);

    for (int row = 9; row >= 0; row--) {
        printf("|");
        for (int col = 0; col < 10; col++) {
            int sq;
            if (row % 2 == 1) {
                sq = row * 10 + (10 - col);
            } else {
                sq = row * 10 + (col + 1);
            }

            /* Check if any player is at this square */
            int found_player = -1;
            for (int p = 0; p < num_players; p++) {
                if (positions[p] == sq) {
                    found_player = p;
                    break;
                }
            }

            if (found_player != -1) {
                printf("%sP%d  " COLOR_RESET "|", player_colors[found_player], found_player + 1);
            } else if (board_map[sq] > sq) {
                /* Ladder start */
                printf(COLOR_GREEN "L%-2d " COLOR_RESET "|", sq);
            } else if (board_map[sq] < sq) {
                /* Snake head */
                printf(COLOR_RED "S%-2d " COLOR_RESET "|", sq);
            } else {
                printf(" %-3d|", sq);
            }
        }
        printf("\n");
    }
    printf(COLOR_CYAN "------------------------------------------------------------\n" COLOR_RESET);
    printf(COLOR_GREEN "Ladders: 4->14, 9->31, 20->38, 28->84, 40->59, 51->67, 63->81, 71->91\n" COLOR_RESET);
    printf(COLOR_RED "Snakes:  17->7, 54->34, 62->19, 64->60, 87->24, 93->73, 95->75, 99->78\n" COLOR_RESET);
    printf(COLOR_CYAN "------------------------------------------------------------\n" COLOR_RESET);
}

void play_snake_and_ladder(void) {
    init_board_map();
    clear_screen();
    printf(COLOR_BOLD COLOR_MAGENTA "========================================\n" COLOR_RESET);
    printf(COLOR_BOLD COLOR_MAGENTA "        SNAKE AND LADDER GAME           \n" COLOR_RESET);
    printf(COLOR_BOLD COLOR_MAGENTA "========================================\n\n" COLOR_RESET);

    int num_players = get_int_input("Enter number of players (2 to 4): ", 2, 4);
    char player_names[4][32];
    int positions[4] = {0, 0, 0, 0};
    int is_bot[4] = {0, 0, 0, 0};
    const char colors[4][16] = {COLOR_RED, COLOR_BLUE, COLOR_YELLOW, COLOR_GREEN};

    printf("\nChoose game setup:\n");
    printf("1. All Human Players\n");
    printf("2. 1 Human vs Computer Bots\n");
    int setup_choice = get_int_input("Enter choice (1-2): ", 1, 2);

    for (int i = 0; i < num_players; i++) {
        if (setup_choice == 2 && i > 0) {
            snprintf(player_names[i], sizeof(player_names[i]), "Bot %d", i);
            is_bot[i] = 1;
        } else {
            printf("Enter name for Player %d: ", i + 1);
            char buf[64];
            if (fgets(buf, sizeof(buf), stdin)) {
                buf[strcspn(buf, "\r\n")] = '\0';
                if (strlen(buf) > 0) {
                    strncpy(player_names[i], buf, sizeof(player_names[i]) - 1);
                } else {
                    snprintf(player_names[i], sizeof(player_names[i]), "Player %d", i + 1);
                }
            }
        }
    }

    int turn = 0;
    int winner = -1;

    while (winner == -1) {
        clear_screen();
        display_board(positions, num_players, colors);

        printf("\nCurrent Standings:\n");
        for (int p = 0; p < num_players; p++) {
            printf("  %sP%d (%s)" COLOR_RESET ": Square %d\n", colors[p], p + 1, player_names[p], positions[p]);
        }
        printf("\n");

        int current = turn % num_players;
        printf(COLOR_BOLD "%s%s's turn (P%d)!" COLOR_RESET "\n", colors[current], player_names[current], current + 1);

        if (!is_bot[current]) {
            printf("Press Enter to roll the dice...");
            int c;
            while ((c = getchar()) != '\n' && c != EOF) {}
        } else {
            printf(COLOR_CYAN "Bot is rolling dice...\n" COLOR_RESET);
        }

        int dice = roll_dice();
        printf("🎲 You rolled a " COLOR_BOLD "%d" COLOR_RESET "!\n", dice);

        int old_pos = positions[current];
        if (old_pos + dice <= BOARD_SIZE) {
            int new_pos = old_pos + dice;
            printf("Moved from %d to %d.\n", old_pos, new_pos);

            if (board_map[new_pos] > new_pos) {
                printf(COLOR_GREEN "🎉 LADDER! Climbed up from %d to %d!\n" COLOR_RESET, new_pos, board_map[new_pos]);
                new_pos = board_map[new_pos];
            } else if (board_map[new_pos] < new_pos) {
                printf(COLOR_RED "🐍 OOPS! Bitten by a snake! Slid down from %d to %d!\n" COLOR_RESET, new_pos, board_map[new_pos]);
                new_pos = board_map[new_pos];
            }

            positions[current] = new_pos;
            if (positions[current] == BOARD_SIZE) {
                winner = current;
            }
        } else {
            printf(COLOR_YELLOW "Need exact roll to reach 100! Turn skipped.\n" COLOR_RESET);
        }

        if (winner != -1) break;

        /* Bonus roll on 6 */
        if (dice == 6) {
            printf(COLOR_CYAN "🌟 Rolled a 6! You get an extra roll!\n" COLOR_RESET);
            wait_for_enter();
            continue;
        }

        wait_for_enter();
        turn++;
    }

    clear_screen();
    display_board(positions, num_players, colors);
    printf(COLOR_BOLD COLOR_GREEN "\n🏆🏆🏆 CONGRATULATIONS %s (P%d)! YOU WON THE GAME! 🏆🏆🏆\n\n" COLOR_RESET,
           player_names[winner], winner + 1);
    wait_for_enter();
}
