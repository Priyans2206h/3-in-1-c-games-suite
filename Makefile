CC = gcc
CFLAGS = -Wall -Wextra -std=c99 -O2
TARGET = game_suite

SRCS = main.c common.c tictactoe.c snakeladder.c guessnumber.c
OBJS = $(SRCS:.c=.o)

all: $(TARGET)

$(TARGET): $(OBJS)
	$(CC) $(CFLAGS) -o $(TARGET) $(OBJS)

%.o: %.c common.h
	$(CC) $(CFLAGS) -c $< -o $@

clean:
	rm -f $(OBJS) $(TARGET)

.PHONY: all clean
