# Flock & Will

An agency experiment for NMED3203. You can steer a flock of birds with your pointer, but the flock has rules and a will of its own. The Obedience slider sets how much it listens, and a live meter shows how much of the flock’s movement comes from you and how much from the flock itself.

## How to play

- Mouse or touch: move over the sky to lure the flock. Press and hold to scare it away.
- Keyboard: arrow keys move the lure, hold Space (with the sky focused) to scare, P pauses, R resets.
- Obedience slider: how strongly the flock follows you. Try 0%, then 100%.
- The dashed blue ring is where the flock wants to go on its own.

## Files

- `index.html`: page structure
- `style.css`: styles
- `script.js`: flocking simulation (the `DESIGN` block at the top holds all tunable numbers)

## Testing

The game was tested with 1 person. They found the interface easy to understand and said they liked the design.

## AI use

This project was made with the help of Claude (Anthropic), an AI assistant.

- Claude suggested the concept ideas, and "Flock & Will" was chosen from them.
- Claude wrote the code (HTML, CSS and JavaScript), including the flocking rules and the influence meter.
- Claude did not run the game itself. Testing and final review were done by a person, not by AI.

## Publish on GitHub Pages

1. Create a new repository and upload `index.html`, `style.css` and `script.js` (and this README).
2. Go to Settings, then Pages.
3. Under Build and deployment, choose "Deploy from a branch", pick `main` and `/ (root)`, and save.
4. Your game will be live at `https://<username>.github.io/<repository>/` within a minute or two.
