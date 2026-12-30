# Hopf knot

A menu made of rings in four dimensions. Every ring is linked through every other ring, and no two ever touch. It is a real piece of math called a Hopf fibration, and what you see is its shadow in three dimensions.

![Rings of thin colored light turning through each other](pictures/knot.gif)

## Run it

```
npm start
```

Open http://localhost:8080. There is nothing to install.

- Point at a ring and the others let go of the light.
- Press a ring to go through it. Each one is a place.
- Press a bead to open that one thing.
- Drag to turn it through the fourth dimension, so the inside becomes the outside.
- Press the exact middle and it turns inside out, to a second set of rings.

## Use it in a page

```js
import { makeKnot } from './knot.js';

const knot = makeKnot({
  canvas, box, name,                 // where it draws, where it listens, where it writes a ring's name
  places: [{ k: 'mail', n: 'Mail' }],
  under: [{ k: 'north', n: 'North' }], // the second set, through the middle
  colors: { mail: [1, 0.52, 0.15] },
  go: (place) => {},
});
knot.data({ mail: { items: [{ t: 'First letter', w: 0.8 }] } });
knot.run(true);
```

`index.html` is a full working example. It is plain WebGL2 in one file, with no libraries.

## Who made this

Zander Covell. I build software by directing AI: I decide what it should do, how it should feel and what it must never do, use every build myself, and send it back until it is right. Claude writes the code and runs most of the tests. This piece comes out of Omen, the system that runs my PC. More at [firstroundleads.com](https://firstroundleads.com).

The code is here to read and run. If you want to use it in something of yours, ask me.
