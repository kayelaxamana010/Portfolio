# Katherine Laxamana · Portfolio

Personal portfolio of Katherine Laxamana, an IT graduate working as a DevOps engineer and automation specialist. It shows six automation projects, three incident case studies and my certificates.

**Live site:** [kslportfolio.vercel.app](https://kslportfolio.vercel.app/)

## What's on the site

| Section | What it shows |
|---|---|
| Hero | Name, headline, rotating role, and counts of projects, case studies and certificates |
| About | Short bio, focus areas, CV, GitHub and LinkedIn |
| Projects | A pinned carousel: scroll to move between the six project cards |
| Case studies | Three written-up incidents, each with step-by-step procedures |
| Certificates | A grid of certificates that open in a full-screen preview |
| Contact | Email, LinkedIn, GitHub and CV links |

Each project and case study has its own detail page with the problem, the results, the pipeline, key features, design decisions, screenshots and the stack.

## Built with

- Plain HTML, CSS and JavaScript. There's no framework and no build step.
- [Lenis](https://github.com/darkroomengineering/lenis) for smooth scrolling, loaded from a CDN.
- Inter Tight and JetBrains Mono from Google Fonts.
- Hosted on [Vercel](https://vercel.com/) as a static site.

## Project structure

```
index.html      Home page (hero, about, projects, case studies, certificates, contact)
project.html    Detail page for one project (?id=...) or case study (?case=...)
data.js         All project and case study content
main.js         Home page: project carousel, case list, certificates, counters
project.js      Detail page: renders a project or case study from data.js
chrome.js       Shared parts on every page: logo, side icon bar, clock and cats,
                smooth scrolling, page transitions, image preview
styles.css      All styles. The colour palette is at the top.
assets/         Images, logos, certificates and the custom cursor
serve.py        Local preview server (not needed on Vercel)
vercel.json     Vercel settings: static site, no build, no caching
```

## Run it locally

You need Python 3. From this folder, run:

```
python serve.py
```

Then open http://localhost:5518. The server turns off browser caching, so a normal refresh always shows your latest changes.

Any static file server works too, as long as it serves from this folder's root. The pages load files from paths like `/data.js`.

## Editing content

### Add or change a project

Projects live in `window.PROJECTS` in `data.js`. Copy an existing entry and change its fields:

| Field | Used for |
|---|---|
| `id` | The page link, for example `project.html?id=defguard` |
| `full` | The title on the card and the detail page |
| `meta`, `when` | The small labels above the title |
| `desc` | The short description |
| `tags` | The tool chips on the card |
| `mock` or `gallery` | The visual on the card: a code snippet, or up to three screenshots |
| `notes` | The role, team and type list |
| `problem`, `metrics`, `pipeline`, `features`, `decisions`, `stack`, `role` | Sections of the detail page |

The home page counters and the carousel update on their own when you add or remove a project.

**Icons:** in `pipeline` and `features`, the first item of each entry is an emoji, for example `["🔐", "MFA compliance classifier", "..."]`. The site doesn't show the emoji. It swaps each one for a matching line icon, using the `EMOJI` table in `project.js`. If you use an emoji that isn't in that table, add it there.

**Numbers:** values in `metrics` such as `"584"`, `"80%"` or `"12h"` roll into place when they scroll into view. Only the digits roll.

### Add or change a case study

Case studies live in `window.CASES` in `data.js` and work the same way. Their detail page also shows `steps` and `procedure`.

### Add a certificate

Put the image in `assets/`, then add a line to the `certs` list near the top of `main.js`:

```js
["file-name.png", "Certificate title", "Issuer"],
```

### Change the colours

The palette is at the top of `styles.css`:

| Variable | Colour |
|---|---|
| `--cream` | Ivory background |
| `--cream-2` | Cream |
| `--ink` | Navy text and dark buttons |
| `--citrus` | Orange accent |

The six project colours are `--purple`, `--orange`, `--red`, `--brown`, `--green` and `--ink-panel`. The names are left over from an earlier design; the values are navy and citrus shades.

## Deploying

The site deploys to Vercel from the `main` branch of this repository. A push to any other branch creates a preview link first.

`vercel.json` tells Vercel to serve the files as they are, with no install or build step. Because browsers may keep old copies of files, the HTML loads the CSS and JS with a version tag such as `styles.css?v=27`. When you change a CSS or JS file, raise that number in `index.html` and `project.html` so visitors get the new version.

## History

Earlier versions of this portfolio were built with React, Tailwind and Vite. They are kept in this repository's Git history, and the last one is tagged `v5-react`.
