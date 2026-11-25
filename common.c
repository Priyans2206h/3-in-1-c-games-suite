#include "common.h"

void clear_screen(void) {
#ifdef _WIN32
    system("cls");
#else
    /* ANSI escape to clear screen & move cursor to top-left */
    printf("\033[H\033[J");
#endif
}

void wait_for_enter(void) {
    printf(COLOR_CYAN "\nPress Enter to continue..." COLOR_RESET);
    int c;
    while ((c = getchar()) != '\n' && c != EOF) {}
}

int roll_dice(void) {
    return (rand() % 6) + 1;
}

int get_int_input(const char *prompt, int min_val, int max_val) {
    int val;
    char buffer[128];
    while (1) {
        printf("%s", prompt);
        if (fgets(buffer, sizeof(buffer), stdin) == NULL) {
            continue;
        }
        if (sscanf(buffer, "%d", &val) == 1 && val >= min_val && val <= max_val) {
            return val;
        }
        printf(COLOR_RED "Invalid input! Please enter a number between %d and %d.\n" COLOR_RESET, min_val, max_val);
    }
}
