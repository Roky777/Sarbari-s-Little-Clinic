# Sarbari’s Little Clinic

A portrait browser game for young children. Join Sarbari to help a patient, learn about body parts and everyday care, and see the result of each action. The 16 activities use simple taps, drags, and swipes.

## Run the game

Serve this repository as a static site. From the repository root, run:

```sh
python3 -m http.server 8000
```

Open http://localhost:8000/. Use `?debug=1` and tap **Playtest** to jump to an activity without changing the normal save.

The loading screen prepares the artwork, score, and sound effects before revealing Play. Sound starts after the player interacts, as required by browser autoplay controls.

All release artwork, audio, and fonts are directly inside `assets/`.

[Audio credits and licenses](audio-credits.html) · [Fredoka font license](assets/fredoka-LICENSE.txt)
