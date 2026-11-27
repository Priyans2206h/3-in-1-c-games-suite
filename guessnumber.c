#include "common.h"
#include "guessnumber.h"

void play_guess_number(void) {
    int playAgain = 1;

    while (playAgain == 1) {
        clear_screen();
        printf(COLOR_BOLD COLOR_CYAN "=========================================\n" COLOR_RESET);
        printf(COLOR_BOLD COLOR_GREEN "   NUMBER GUESSING GAME (C MINI PROJECT) \n" COLOR_RESET);
        printf(COLOR_BOLD COLOR_CYAN "=========================================\n\n" COLOR_RESET);

        // Difficulty Menu
        printf("Select Difficulty Level:\n");
        printf("  " COLOR_BOLD "1." COLOR_RESET " Easy   (1 to 50  - 10 Tries)\n");
        printf("  " COLOR_BOLD "2." COLOR_RESET " Medium (1 to 100 - 7 Tries)\n");
        printf("  " COLOR_BOLD "3." COLOR_RESET " Hard   (1 to 200 - 5 Tries)\n\n");

        int choice = get_int_input("Enter your choice (1-3): ", 1, 3);
        int maxRange, maxTries;

        if (choice == 1) {
            maxRange = 50;
            maxTries = 10;
        } else if (choice == 3) {
            maxRange = 200;
            maxTries = 5;
        } else {
            maxRange = 100;
            maxTries = 7;
        }

        int secretNumber = (rand() % maxRange) + 1;
        int attempts = 0;

        printf("\n" COLOR_YELLOW "I have chosen a secret number between 1 and %d.\n" COLOR_RESET, maxRange);
        printf("You have " COLOR_BOLD "%d" COLOR_RESET " attempts to guess it!\n", maxTries);

        while (attempts < maxTries) {
            char prompt[64];
            snprintf(prompt, sizeof(prompt), "\nAttempt %d/%d - Enter your guess (1-%d): ", attempts + 1, maxTries, maxRange);
            int guess = get_int_input(prompt, 1, maxRange);
            attempts++;

            if (guess == secretNumber) {
                printf(COLOR_BOLD COLOR_GREEN "\n🎉 CONGRATULATIONS! You guessed %d in %d attempts! 🎉\n" COLOR_RESET, secretNumber, attempts);
                break;
            } else if (guess < secretNumber) {
                printf(COLOR_CYAN ">> Too LOW! Try a higher number. ⬆️\n" COLOR_RESET);
            } else {
                printf(COLOR_MAGENTA ">> Too HIGH! Try a lower number. ⬇️\n" COLOR_RESET);
            }

            if (attempts == maxTries) {
                printf(COLOR_BOLD COLOR_RED "\n💀 GAME OVER! You ran out of tries. The secret number was %d.\n" COLOR_RESET, secretNumber);
            }
        }

        playAgain = get_int_input("\nDo you want to play again? (1 = Yes, 0 = No): ", 0, 1);
    }

    printf(COLOR_YELLOW "\nThanks for playing Number Guessing Game!\n" COLOR_RESET);
    wait_for_enter();
}
