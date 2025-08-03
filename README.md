# Byte Run: Glitch Escape

An endless runner game where you play as a sentient piece of code trying to escape a corrupted computer system.

## Game Features

### Core Gameplay
- **Endless Runner**: Side-scrolling action with increasing difficulty
- **Glitch Zones**: Random control scrambling that adds challenge and surprise
- **Story Elements**: Collect code fragments to unlock memories and discover your origin
- **Power-ups**: Debug Mode (slows time) and Firewall Shield (protection)

### Controls
- **SPACE**: Jump
- **S**: Slide
- **Arrow Keys**: Move left/right
- **Warning**: During glitch zones, controls will be randomly scrambled!

### Game Elements

#### Obstacles
- **Spikes**: Jump over them
- **Walls**: Slide under them
- **Pits**: Avoid falling in

#### Collectibles
- **Code Fragments** (Cyan): Collect to unlock story memories
- **Memory Cores** (Yellow): Bonus points

#### Power-ups
- **Debug Mode** (Green D): Slows down time for 5 seconds
- **Firewall Shield** (Purple S): Protects from one hit for 10 seconds

### Glitch System
- Randomly activated glitch zones scramble your controls
- Visual effects include screen distortion and color shifts
- Adds unpredictability and challenge to gameplay

### Story System
- Collect 5 code fragments to unlock each memory
- 5 total story fragments reveal your mysterious origin
- Memories appear as temporary text overlays

## How to Play

1. Open `index.html` in a web browser
2. Click "START ESCAPE" to begin
3. Use controls to avoid obstacles and collect items
4. Survive as long as possible while uncovering your story
5. Click "VIEW MEMORIES" to see unlocked story fragments

## Technical Details

- Built with HTML5 Canvas and JavaScript
- 60 FPS game loop with smooth animations
- Particle effects for explosions and collectibles
- Dynamic difficulty scaling
- Responsive glitch visual effects

## Game Mechanics

### Scoring
- +1 point per frame survived
- +50 points per code fragment
- +100 points per memory core

### Lives System
- Start with 3 lives
- Lose a life when hitting obstacles (unless shielded)
- Game over when all lives are lost

### Difficulty Progression
- Speed increases every 10 seconds
- More frequent obstacle spawning over time
- Glitch zones become more common

Enjoy your escape from the digital prison!
