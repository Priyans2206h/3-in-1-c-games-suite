#include "common.h"
#include "ludo.h"

#define TOKENS_PER_PLAYER 2
#define TRACK_LENGTH 28
#define HOME_STRETCH 4
#define TOTAL_STEPS (TRACK_LENGTH + HOME_STRETCH) /* 32: 0..27 track, 28..31 home stretch, 32 home */

typedef struct {
    char name[32];
    int is_bot;
    const char *color_code;
    char token_symbol;
    int token_steps[TOKENS_PER_PLAYER]; /* -1: In Base, 0..TRACK_LENGTH-1: on main track, 28..31: home stretch, 32: FINISHED */
    int start_offset; /* Main track global cell offset */
} Player;

static int get_global_coord(int steps, int start_offset) {
    if (steps < 0 || steps >= TRACK_LENGTH) return -1;
    return (start_offset + steps) % TRACK_LENGTH;
}

static void print_ludo_board(Player players[4], int num_players) {
    printf(COLOR_CYAN "\n====================== MINI LUDO BOARD ======================\n" COLOR_RESET);
    
    /* Display player status and token positions */
    for (int p = 0; p < num_players; p++) {
        printf("%s%s (%c)" COLOR_RESET ": ", players[p].color_code, players[p].name, players[p].token_symbol);
        for (int t = 0; t < TOKENS_PER_PLAYER; t++) {
            int st = players[p].token_steps[t];
            printf("[Token %d: ", t + 1);
            if (st == -1) {
                printf("In Yard/Base]");
            } else if (st == TOTAL_STEPS) {
                printf(COLOR_GREEN "FINISHED ★" COLOR_RESET "]");
            } else if (st >= TRACK_LENGTH) {
                printf(COLOR_YELLOW "Home Stretch %d/4" COLOR_RESET "]", st - TRACK_LENGTH + 1);
            } else {
                int g_cell = get_global_coord(st, players[p].start_offset);
                printf("Cell %d (step %d/%d)]", g_cell, st + 1, TOTAL_STEPS);
            }
            printf("  ");
        }
        printf("\n");
    }

    /* Print graphical track representation */
    printf("\nMain Track [Cells 0 to %d] (Safe starts marked with *):\n", TRACK_LENGTH - 1);
    printf("+");
    for (int i = 0; i < TRACK_LENGTH; i++) printf("----+");
    printf("\n|");
    for (int i = 0; i < TRACK_LENGTH; i++) {
        /* Check if safe starting spot */
        int is_start = 0;
        for (int p = 0; p < num_players; p++) {
            if (players[p].start_offset == i) is_start = 1;
        }

        /* Check what tokens occupy this cell */
        char cell_repr[16] = "";
        for (int p = 0; p < num_players; p++) {
            for (int t = 0; t < TOKENS_PER_PLAYER; t++) {
                if (players[p].token_steps[t] >= 0 && players[p].token_steps[t] < TRACK_LENGTH) {
                    if (get_global_coord(players[p].token_steps[t], players[p].start_offset) == i) {
                        char piece[8];
                        snprintf(piece, sizeof(piece), "%c%d", players[p].token_symbol, t + 1);
                        strncat(cell_repr, piece, sizeof(cell_repr) - strlen(cell_repr) - 1);
                    }
                }
            }
        }

        if (strlen(cell_repr) > 0) {
            printf("%-4.4s|", cell_repr);
        } else if (is_start) {
            printf(" *  |");
        } else {
            printf(" %02d |", i);
        }
    }
    printf("\n+");
    for (int i = 0; i < TRACK_LENGTH; i++) printf("----+");
    printf("\n" COLOR_CYAN "=============================================================\n" COLOR_RESET);
}

static int has_won(Player *p) {
    for (int t = 0; t < TOKENS_PER_PLAYER; t++) {
        if (p->token_steps[t] != TOTAL_STEPS) return 0;
    }
    return 1;
}

void play_ludo(void) {
    clear_screen();
    printf(COLOR_BOLD COLOR_YELLOW "========================================\n" COLOR_RESET);
    printf(COLOR_BOLD COLOR_YELLOW "              MINI LUDO                \n" COLOR_RESET);
    printf(COLOR_BOLD COLOR_YELLOW "========================================\n\n" COLOR_RESET);
    printf("Rules:\n");
    printf("- Roll a 6 to bring a token out of Base to Start (Cell 0 of your path).\n");
    printf("- Roll 6 also awards an extra roll!\n");
    printf("- Complete %d track steps + %d home stretch steps to finish a token.\n", TRACK_LENGTH, HOME_STRETCH);
    printf("- Landing on an opponent's token sends it back to their Base!\n");
    printf("- First player to get both tokens to HOME wins!\n\n");

    int num_players = get_int_input("Enter number of players (2 to 4): ", 2, 4);

    printf("\nChoose game setup:\n");
    printf("1. All Human Players\n");
    printf("2. 1 Human vs Computer Bots\n");
    int setup_choice = get_int_input("Enter choice (1-2): ", 1, 2);

    Player players[4];
    const char *colors[4] = {COLOR_RED, COLOR_BLUE, COLOR_GREEN, COLOR_YELLOW};
    char symbols[4] = {'R', 'B', 'G', 'Y'};
    int offsets[4] = {0, 7, 14, 21}; /* 28 total track cells distributed evenly */

    for (int i = 0; i < num_players; i++) {
        players[i].color_code = colors[i];
        players[i].token_symbol = symbols[i];
        players[i].start_offset = offsets[i];
        for (int t = 0; t < TOKENS_PER_PLAYER; t++) {
            players[i].token_steps[t] = -1; /* In Base */
        }

        if (setup_choice == 2 && i > 0) {
            snprintf(players[i].name, sizeof(players[i].name), "Bot %d", i);
            players[i].is_bot = 1;
        } else {
            printf("Enter name for Player %d (%c): ", i + 1, symbols[i]);
            char buf[64];
            if (fgets(buf, sizeof(buf), stdin)) {
                buf[strcspn(buf, "\r\n")] = '\0';
                if (strlen(buf) > 0) {
                    strncpy(players[i].name, buf, sizeof(players[i].name) - 1);
                } else {
                    snprintf(players[i].name, sizeof(players[i].name), "Player %d", i + 1);
                }
            }
            players[i].is_bot = 0;
        }
    }

    int turn = 0;
    int winner = -1;

    while (winner == -1) {
        clear_screen();
        print_ludo_board(players, num_players);

        int current = turn % num_players;
        Player *cur_p = &players[current];

        printf(COLOR_BOLD "%s%s's turn (%c)!" COLOR_RESET "\n", cur_p->color_code, cur_p->name, cur_p->token_symbol);

        if (!cur_p->is_bot) {
            printf("Press Enter to roll the dice...");
            int c;
            while ((c = getchar()) != '\n' && c != EOF) {}
        } else {
            printf(COLOR_CYAN "Bot is rolling...\n" COLOR_RESET);
        }

        int dice = roll_dice();
        printf("🎲 You rolled a " COLOR_BOLD "%d" COLOR_RESET "!\n\n", dice);

        /* Determine playable tokens */
        int playable[TOKENS_PER_PLAYER] = {0, 0};
        int playable_count = 0;

        for (int t = 0; t < TOKENS_PER_PLAYER; t++) {
            int st = cur_p->token_steps[t];
            if (st == -1) {
                if (dice == 6) {
                    playable[t] = 1;
                    playable_count++;
                }
            } else if (st < TOTAL_STEPS) {
                if (st + dice <= TOTAL_STEPS) {
                    playable[t] = 1;
                    playable_count++;
                }
            }
        }

        if (playable_count == 0) {
            printf(COLOR_YELLOW "No valid moves available with roll %d!\n" COLOR_RESET, dice);
        } else {
            int chosen_token = -1;

            if (playable_count == 1) {
                for (int t = 0; t < TOKENS_PER_PLAYER; t++) {
                    if (playable[t]) chosen_token = t;
                }
                printf("Automatically moving Token %d (only valid move).\n", chosen_token + 1);
            } else {
                if (cur_p->is_bot) {
                    /* Bot AI: prefer moving out of base on 6, or advancing further */
                    for (int t = 0; t < TOKENS_PER_PLAYER; t++) {
                        if (playable[t] && cur_p->token_steps[t] == -1) {
                            chosen_token = t;
                            break;
                        }
                    }
                    if (chosen_token == -1) {
                        for (int t = 0; t < TOKENS_PER_PLAYER; t++) {
                            if (playable[t]) {
                                chosen_token = t;
                                break;
                            }
                        }
                    }
                    printf("Bot chose to move Token %d.\n", chosen_token + 1);
                } else {
                    printf("Choose token to move:\n");
                    for (int t = 0; t < TOKENS_PER_PLAYER; t++) {
                        if (playable[t]) {
                            if (cur_p->token_steps[t] == -1) {
                                printf("  %d. Token %d (Bring out from Base to Start)\n", t + 1, t + 1);
                            } else {
                                printf("  %d. Token %d (Advance from step %d to %d)\n",
                                       t + 1, t + 1, cur_p->token_steps[t], cur_p->token_steps[t] + dice);
                            }
                        }
                    }
                    while (1) {
                        int sel = get_int_input("Select token: ", 1, TOKENS_PER_PLAYER) - 1;
                        if (playable[sel]) {
                            chosen_token = sel;
                            break;
                        }
                        printf(COLOR_RED "Token %d cannot be moved! Choose a playable token.\n" COLOR_RESET, sel + 1);
                    }
                }
            }

            /* Execute Move */
            if (cur_p->token_steps[chosen_token] == -1) {
                cur_p->token_steps[chosen_token] = 0; /* Placed on starting cell */
                printf(COLOR_GREEN "🌟 Token %d entered the board at Start Cell %d!\n" COLOR_RESET,
                       chosen_token + 1, cur_p->start_offset);
            } else {
                cur_p->token_steps[chosen_token] += dice;
                int new_st = cur_p->token_steps[chosen_token];
                if (new_st == TOTAL_STEPS) {
                    printf(COLOR_GREEN "🎉 Token %d REACHED HOME! 🏁\n" COLOR_RESET, chosen_token + 1);
                } else if (new_st >= TRACK_LENGTH) {
                    printf(COLOR_YELLOW "Token %d is in the Home Stretch (%d/4)!\n" COLOR_RESET,
                           chosen_token + 1, new_st - TRACK_LENGTH + 1);
                } else {
                    int g_cell = get_global_coord(new_st, cur_p->start_offset);
                    printf("Token %d moved to Cell %d.\n", chosen_token + 1, g_cell);

                    /* Check capture opponent token on main track */
                    for (int other = 0; other < num_players; other++) {
                        if (other == current) continue;
                        for (int ot = 0; ot < TOKENS_PER_PLAYER; ot++) {
                            int ot_st = players[other].token_steps[ot];
                            if (ot_st >= 0 && ot_st < TRACK_LENGTH) {
                                int ot_g = get_global_coord(ot_st, players[other].start_offset);
                                if (ot_g == g_cell) {
                                    printf(COLOR_RED "💥 CAPTURE! %s's Token %d captured %s's Token %d! Sent back to Base!\n" COLOR_RESET,
                                           cur_p->name, chosen_token + 1, players[other].name, ot + 1);
                                    players[other].token_steps[ot] = -1;
                                }
                            }
                        }
                    }
                }
            }
        }

        if (has_won(cur_p)) {
            winner = current;
            break;
        }

        /* Check for extra roll on 6 */
        if (dice == 6) {
            printf(COLOR_CYAN "🌟 Rolled a 6! You get an extra roll!\n" COLOR_RESET);
            wait_for_enter();
            continue;
        }

        wait_for_enter();
        turn++;
    }

    clear_screen();
    print_ludo_board(players, num_players);
    printf(COLOR_BOLD COLOR_GREEN "\n🏆🏆🏆 CONGRATULATIONS %s! YOU WON THE LUDO GAME! 🏆🏆🏆\n\n" COLOR_RESET,
           players[winner].name);
    wait_for_enter();
}
