# AlleyOS

Alley Wu's portfolio, built to feel like a tablet: a lock screen, a home screen of apps, and a small guide who walks you around.

**Live site:** https://alley-w.github.io

## What's inside

- **Lock screen:** a dark studio with a spotlight. Move the mouse and the light uncovers skills hidden in the dark. Swipe up, scroll or press unlock to open it.
- **Home screen:** apps for About, Education, Skills, Sports, Projects, Experience, Resume and Contact.
- **Skill tray:** drag a skill onto the guide's thought bubble (or tap it) and the guide thinks up where Alley used it.
- **Sports page:** medal and team photos as cards, with the guide rallying a ping-pong ball across them.

Every page has its own link (`#/projects`, `#/resume`, `#/sports` and so on), so any section can be shared directly.

## How it's built

Plain HTML, CSS and JavaScript with no framework, no build step and no dependencies.

- `index.html`: page structure
- `styles.css`: layout, animation, phone layout, reduced-motion and print styles
- `app.js`: routing, page content, the guide's sprite animation and interactions
- `lib/`: project data and the guide's pure logic, shared by the site and the tests
- `public/`: images and the guide's sprite sheets

It respects `prefers-reduced-motion`, works with a keyboard, and the Resume page prints cleanly.

## Run it locally

```bash
python3 -m http.server 5178
```

Then open http://localhost:5178.

## Tests

Uses Node's built-in test runner, no packages needed:

```bash
node --test tests/*.test.js
```
