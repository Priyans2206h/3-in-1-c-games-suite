#include "common.h"
#include "tictactoe.h"
#include "snakeladder.h"
#include "guessnumber.h"

static void print_banner(void) {
    printf(COLOR_CYAN "====================================================\n" COLOR_RESET);
    printf(COLOR_BOLD COLOR_GREEN "             3-IN-1 RETRO GAME SUITE (C)            \n" COLOR_RESET);
    printf(COLOR_CYAN "====================================================\n" COLOR_RESET);
    printf(" Welcome to the classic games console arcade in C!\n");
    printf(COLOR_CYAN "----------------------------------------------------\n" COLOR_RESET);
}

int main(void) {
    srand((unsigned int)time(NULL));

    int running = 1;
    while (running) {
        clear_screen();
        print_banner();
        printf(" Please choose a game to play:\n\n");
        printf("  " COLOR_BOLD "1." COLOR_RESET " Tic-Tac-Toe (X & O Game)\n");
        printf("  " COLOR_BOLD "2." COLOR_RESET " Snake and Ladder\n");
        printf("  " COLOR_BOLD "3." COLOR_RESET " Number Guessing Game\n");
        printf("  " COLOR_BOLD "4." COLOR_RESET " Exit\n\n");
        printf(COLOR_CYAN "----------------------------------------------------\n" COLOR_RESET);

        int choice = get_int_input(" Enter your choice (1-4): ", 1, 4);

        switch (choice) {
            case 1:
                play_tictactoe();
                break;
            case 2:
                play_snake_and_ladder();
                break;
            case 3:
                play_guess_number();
                break;
            case 4:
                running = 0;
                printf(COLOR_BOLD COLOR_YELLOW "\nThanks for playing! Goodbye!\n\n" COLOR_RESET);
                break;
            default:
                break;
        }
    }

    return 0;
}
