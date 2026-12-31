# Homepage concepts: Claude

Plain HTML, CSS and JavaScript. No build step, no dependencies, no front matter, so Jekyll copies the files as they are and `sitemap.xml` does not list them.

## A. Regulator (`a/`)

- **Idea:** the page is a regulated system, drawn as a working block diagram.
- **Signature interaction:** a second-order control loop holds the variable-font width of the name. Change the set point, stiffness or damping, push the name with the cursor, or press "Disturb it". The same response is sampled into a CSS `linear()` easing, so the work titles and the button move with the visitor's settings.
- **Theme:** light and dark, from `prefers-color-scheme`. Control-room green; red only for disturbance and error.
- **Reduced motion:** the full response is plotted at once and the name goes straight to its set point.

## B. Chart recorder (`b/`)

- **Idea:** the page is a roll of chart paper and reading it makes the recording.
- **Signature interaction:** scroll speed drives a simulated pen. The trace stays where it was written, scrolling back up draws a fainter second line, and the page ends with the visitor's own readings. Nothing is sent or stored.
- **Theme:** light only, because it is ink on paper.
- **Reduced motion:** the pen draws a straight line that marks progress down the page.

## C. Crosspoint (`c/`)

- **Idea:** a synth-style pin matrix answers "where has he done that?" on the first screen.
- **Signature interaction:** hover, tap or use the arrow keys on a pin; two wires meet at it and the readout shows the claim. Enter jumps to the claim in context. Without JavaScript the pins are ordinary links.
- **Theme:** dark only, so the live pin is the brightest thing on the board.
- **Reduced motion:** the wires switch without sliding.

## For Michael to confirm

Placeholders visible on the pages:

- `[PROJECT OUTCOME]` for SciVal.
- `[PROJECT OUTCOME]` for the EA and Twitch apps at Ex Machina.

Facts to check:

- LinkedIn could not be read (it returned HTTP 999), so everything comes from this repository.
- The repository gives the title and "SciVal, AI", not the split of work, so no page says the SciVal work is frontend. C files it under "AI features". If it includes frontend work, add a pin in the Frontend row and a matching entry under SciVal.
- A and B list frontend as a general skill, not as the SciVal role. It rests on Brandwatch, Ex Machina and Playtech.
- "I design" interfaces rests on the Brandwatch dashboard update and pattern library, and on Modwerk.
- Dates are those on the current homepage: Playtech 2010 to 2013, Brandwatch 2014 to 2018, Ex Machina 2018 to 2020, Elsevier from 2020, Senior from 2022.
- Degree years (2012 and 2014) are from the CV page; the First is from the homepage.
- Modwerk, Gyre and Deianira are described as of the 20 November 2026 project pages. Gyre is a code name.
- The email address is the one on the current contact page.

## Fonts

Latin subsets of Archivo, Azeret Mono, Roboto Serif, IBM Plex Mono, Familjen Grotesk and Martian Mono, all under the [SIL Open Font License 1.1](https://openfontlicense.org).
