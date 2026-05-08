# CHIP-8 Web Emulator

A fully-featured CHIP-8 emulator that runs in your browser, complete with a built-in debugger, disassembler, and 80+ classic games.

![CHIP-8 Emulator Screenshot](image.png)

## Features

- **Accurate Emulation**: Faithful implementation of the original CHIP-8 specification
- **Built-in Debugger**: Step through instructions, inspect memory, registers, and stack
- **Live Disassembly**: View decoded instructions as they execute
- **Adjustable Clock Speed**: Run from 1Hz to 2000Hz
- **Visual Keypad**: On-screen hex keypad (1-F) with keyboard mapping support
- **80+ Included Games**: Classic CHIP-8 games and demos ready to play
- **Quirks Support**: Handles different CHIP-8 variants (load/store quirks, shift quirks)

## Quick Start

1. Open `index.html` in your web browser
2. Select a game from the dropdown menu
3. Use the on-screen keypad or your keyboard to play

## Keyboard Mapping

The CHIP-8 uses a hexadecimal keypad (0-9, A-F). The emulator maps these to your keyboard:

```
Chip-8 Key    Keyboard
--------      --------
1 2 3 C       1 2 3 4
4 5 6 D   →   Q W E R
7 8 9 E       A S D F
A 0 B F       Z X C V
```

## Controls

| Control | Description |
|---------|-------------|
| **Game Select** | Choose from 80+ built-in ROMs |
| **Reset** | Restart the current game |
| **Pause** | Pause/resume emulation |
| **Step** | Execute one instruction (when paused) |
| **Clock Speed** | Adjust emulation speed (1-2000 Hz) |

## Included Games

The emulator comes with a curated collection of classic CHIP-8 games:

**Arcade Classics:**
- Pong (1 & 2 player variants)
- Space Invaders
- Tetris
- Breakout / Brix
- Snake / Worm

**Puzzle Games:**
- 15 Puzzle
- Connect 4
- Tic-Tac-Toe
- Hidden (Memory)
- Reversi

**Action Games:**
- Blitz (Bomber)
- Lunar Lander
- Space Flight
- Tank
- UFO

**Demos & Tests:**
- IBM Logo
- Trip8 Demo
- Kaleidoscope
- Delay Timer Test
- Random Number Test

*And many more! See the full list in `roms/roms.json`*

## Project Structure

```
web-chip8/
├── index.html          # Main application UI
├── styles.css          # Styling and layout
├── chip8.js            # Core CHIP-8 CPU emulation
├── instructionSet.js   # Opcode implementations
├── system.js           # Emulator system integration
├── main.js             # UI and event handling
├── extra.js            # Utility functions
├── roms/               # Game ROMs and metadata
│   ├── roms.json       # Game descriptions and quirks
│   └── *.ch8           # ROM files
└── image.png           # Screenshot
```

## Technical Details

### Architecture

- **chip8.js**: Core CPU with 4KB RAM, 16 registers (V0-VF), stack, timers
- **instructionSet.js**: Complete 35-opcode instruction set implementation
- **system.js**: Display rendering, sound, and game loop management
- **main.js**: DOM interaction, debugging interface, user input

### CHIP-8 Specifications

- **Resolution**: 64x32 monochrome display
- **Memory**: 4KB (4096 bytes)
- **Registers**: 16 general-purpose 8-bit registers (V0-VF)
- **Stack**: 16 levels deep
- **Timers**: 60Hz delay and sound timers
- **Input**: 16-key hexadecimal keypad

### Quirks

Some games were written for specific CHIP-8 implementations with subtle differences. The emulator supports:

- **Load/Store Quirk**: Some games expect `FX55`/`FX65` to increment I register
- **Shift Quirk**: Some games use VX directly instead of VY in shift operations

These are configured per-game in `roms/roms.json`.

## Development

The emulator is built with vanilla JavaScript, HTML5 Canvas for rendering, and no external dependencies.

### Adding New ROMs

1. Place your `.ch8` file in the `roms/` directory
2. Add an entry to `roms/roms.json`:

```json
{
    "title": "My Game",
    "file": "My Game.ch8",
    "description": "Description of my game",
    "quirks": { "loadStore": false, "shift": false }
}
```

3. Refresh the browser

## Credits

- CHIP-8 originally created by Joseph Weisbecker in 1977
- Games by various authors (see `roms/roms.json` for attributions)
- Emulator implementation by [Your Name]

## License

This project is open source. ROM files are included for educational purposes.

## Resources

- [CHIP-8 Wikipedia](https://en.wikipedia.org/wiki/CHIP-8)
- [CHIP-8 Technical Reference](http://devernay.free.fr/hacks/chip8/C8TECH10.HTM)
- [Cowgod's Chip-8 Technical Reference](http://johnearnest.github.io/Octo/docs/chip8ref.pdf)
