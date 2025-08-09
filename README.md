# 2D Space Shooter - Three.js

A classic 2D space shooter game built with Three.js, featuring smooth gameplay, particle effects, and progressive difficulty.

## Features

- **Player Controls**: WASD or Arrow keys for movement, Space to shoot
- **Enemy AI**: Enemies spawn from the top and shoot back at the player
- **Collision Detection**: Bullets hit enemies and enemies can damage the player
- **Particle Effects**: Explosion effects when enemies are destroyed
- **Progressive Difficulty**: Game gets harder as your score increases
- **Lives System**: Start with 3 lives, lose one when hit
- **Scoring**: Earn 100 points per enemy destroyed
- **Level Progression**: Advance levels every 1000 points
- **Animated Background**: Moving starfield for immersion

## How to Play

1. Open `index.html` in a web browser (requires a local server)
2. Use **WASD** or **Arrow Keys** to move your green spaceship
3. Press **Space** to shoot cyan bullets at red enemies
4. Avoid enemy bullets (red) and collisions
5. Survive as long as possible and rack up points!
6. Press **R** to restart when game over

## Technical Details

- Built with **Three.js** for 3D graphics in 2D space
- Uses orthographic camera for 2D gameplay
- Implements game loop with `requestAnimationFrame`
- Collision detection using distance calculations
- Particle system for explosion effects
- Responsive design that adapts to window size

## Files

- `index.html` - Main HTML file with game UI
- `game.js` - Complete game engine and logic
- `README.md` - This documentation
