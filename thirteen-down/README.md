# Thirteen Down

A freefall game about time. You fall through thirteen worlds, thirty seconds each. Slow time enough and you can meet the people falling beside you. Meeting them is experience, and experience is how slowly you can go.

Self-contained: static files, no build step, nothing shared with anything else in this repository.

## Play

Serve this folder over HTTP (`python3 -m http.server 8000`) and open it. It needs WebGL 2.

| | Mouse and keyboard | Touch | Gamepad |
| --- | --- | --- | --- |
| Drift | mouse, WASD, arrows | drag | left stick |
| Slow time | hold click, Space or Shift | drag the dial down | right trigger |
| Set how far a hold goes | wheel | the dial | how far you pull |
| Rewind (rank 3) | R, Q or right click | Rewind | B or X |
| Hurry (rank 5) | F or E | drag the dial up | left trigger |
| Call a sovereign | 1, 2, 3 | tap their name | d-pad left, up, right |
| Pause | Esc or P | Pause | Start |

## How it works

- **The first fall** is thirty seconds straight through all thirteen worlds, with no control over time. You can skip it. After that, each world lasts thirty seconds unless you slow it.
- **Everyone lives at their own tempo**, marked on the dial. Match it and stay in the ring. Most worlds add a rule of their own: ring bells in order, wind automata, spell a word, carry pollen, keep pace, catch lightning, steer your reflection, pluck arrows, hit drums, hold an orbit.
- **Breath** pays for slowness and comes back in free fall. Nobody charges you while you are with them.
- **Thirteen ranks**, from half speed to a full stop. You need the last one to land.
- **Echoes** (rank 3). Rewinding leaves behind the you that you took back, doing exactly what you undid. Every world has one person who needs you both: stand in one ring, rewind, take the other. On later falls you also pass the you from last time.
- **Rifts** are holes with another world in them. Each one has another inside: keep hitting them to go deeper, miss one and you are back where you were.
- **Loop doors.** In at the amber ring, out at the blue one above it, falling past the you from a moment ago.
- **The Hour** comes for anyone who takes too much time. It moves in real time, so slowing down only slows you. Outfall it, or lose two seconds.
- **Vertigo** follows four meetings without a miss, then five, then more: time costs nothing and everything counts double.
- **Fealty.** Meet three people in a world and its sovereign offers an oath: one boon, one burden. You can serve three. Rivals cannot be served together, and a broken oath is remembered. Once in every world you can call on each one you serve, and they come, whatever world you are in.
- **Down** changes its mind once in most worlds. Up on the screen stays up for you.
- Every sovereign who knows you comes to watch you land.
- Landing unlocks three stranger falls: all thirteen worlds in thirty seconds, this time with your hands on the dial, one where the worlds have collided, and Bottomless, which gets faster until the Hour has caught you three times.

Pause for two options: a steady dial that stops on people by itself (on by default), and a calm camera without shake, blur, zoom, kaleidoscope or turning over.

## Code

Depth is a function of world-time and nothing else, so slowing, stopping, bouncing and rewinding are one operation.

| File | |
| --- | --- |
| `src/time.js` | dial, breath, ranks |
| `src/lore.js` | worlds, people, sovereigns, oaths |
| `src/meet.js` | every kind of meeting |
| `src/game.js` | the fall itself, no rendering |
| `src/world.js`, `src/worlds/` | building the thirteen worlds |
| `src/kit.js`, `src/view.js`, `src/stage.js`, `src/pace.js` | shader, post-processing, camera, picture quality |
| `src/sound.js` | live music and effects |
| `src/bot.js` | plays behind the title, and in the tests |

`npm test` (Node 20 or newer) plays complete falls without a screen. Progress is kept in the browser's local storage.

[three.js](https://threejs.org) r180 is bundled under the MIT License. Anybody, Newsreader and Instrument Sans are bundled under the SIL Open Font License. The licences are beside the files.
