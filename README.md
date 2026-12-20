# Games

Quick browser games for one screen. No downloads, accounts or build steps.

| Game | How to play |
| --- | --- |
| [Impersonator](https://ragvrai.github.io/games/impersonator/) | Spot the courier in a crowd. Play the hunter solo or split the keyboard and mouse with a friend. |
| [Double Trouble](https://ragvrai.github.io/games/double-trouble/) | Use A and D to run, W to jump and a mouse to carry or throw. Finish five chores together in a minute. |
| [Pitch Please](https://ragvrai.github.io/games/) | Sing, imitate, replay and practice. |

## Impersonator

For two players, the hunter looks away before the spy clicks **Show my spy**. Use WASD, arrow keys or the touch stick to take the yellow case to the green exit. Hunt with the mouse or touchscreen. Three misses let the spy escape. Click or lift to fire. A hit stops the spy, and a headshot unlocks a half-speed shot replay. The hunter also wins by running out the clock. Watch the round replay to see where the courier went. Solo hunts get more crowded and faster as you win.

## Double Trouble

One player runs and jumps. The other player points at an item, holds the mouse to pick it up and releases over a target. A quick click toggles a grab. Flick to throw. You can also use the arrow keys and hold Space to grab. On phones, use landscape and the on-screen buttons. Do both jobs alone for a coordination challenge. Beat the first shift to unlock the 35-second Night Shift. Day and night records are separate.

## Run locally

Serve the repository root with `python3 -m http.server 8000` and use the game paths above on localhost. Run `node --test tests/*.test.cjs` on Node 20 or newer. Both new games use shared controls from `arcade/` and Inter from `dist/`. Keep those folders together. The existing root redirect opens Pitch Please. Barlow Condensed and Inter are bundled with their respective SIL Open Font licenses. Games run client-side and use local storage for records and preferences.

# Pitch Please

An original two-player sing-back game and solo practice studio. Audio processing runs in your browser. No account, API keys, dependencies or build step are required by the game.

## Play

1. Open the game over HTTPS or localhost. Try the demo for a synthesized example.
2. Edit both names, then record a melody. Pass the device to your friend to sing it back.
3. Play the duet, save the WAV or retry. Swap roles after each copy. The best average wins.
4. To play asynchronously, use Save melody and send the WAV yourself. Your friend can use Game settings → Start with a recording and match the same turn length.

## Practice

Choose a warm-up, try the daily riff, import an audio file, or capture a playing tab with audio sharing enabled in a compatible desktop browser. Capture uses only audio and ends after 90 seconds. For a YouTube track, play the song in another tab and select that tab. No URL downloading is involved.

Choose a phrase, loop it or slow it down, then record at normal speed. Headphones prevent the guide from bleeding into the microphone. Turn off the guide to sing from memory. Tap the note tiles to hear them. An imported song uses the first clear section for a tonic estimate, which you can override. Changing Sa relabels imported songs and transposes built-in exercises.

## Local development

From this directory run `python3 -m http.server 8000 --directory dist` and open http://localhost:8000. Run `node --test tests/*.test.cjs` with Node 20 or newer. To host the game, serve the contents of `dist/` at any HTTPS path. The optional root index redirects static hosts to that directory.

## Method and limits

Pitch tracking uses normalized autocorrelation over short overlapping windows at 40 frames per second. Scoring compares voiced overlap with a small timing tolerance, then weights the result by pitch similarity. Octave matching is optional. The overlay shows raw pitch and time, so even an octave-equivalent match can show two lines. Individual note feedback reports median signed pitch error in cents after alignment.

Solo or isolated vocals work best. Dense mixes, percussion, background noise and vocal ornaments can confuse the pitch or tonic estimate. There is no automatic vocal isolation. Browser codec and tab-capture support varies. Filters in mobile browsers and Bluetooth latency may affect the results.

Names, settings and the most recent 100 scores are stored locally in the browser. Recordings and songs live in memory until discarded, replaced or the tab is closed. Exports are ordinary WAV files. No audio is uploaded.

The bundled Inter font is distributed under the SIL Open Font License in dist/Inter-license.txt.
