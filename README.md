# Retro TV Portfolio

The personal portfolio of **Rusdiansyah Alief Prasetya**, AI / ML & Data Engineer and Software Engineer.
It plays like an old TV: scroll (or press the remote) to flip through nine channels. Wherever one template hands over to the next, a band of static tunes the picture across.

**Live site: [rusdiansyahalief19.vercel.app](https://rusdiansyahalief19.vercel.app)**

![Channel 01 of the site: a TV full of static with my name on it, a phone, a remote and a sticker around it](.github/preview.jpg)

## Channels

| CH | Channel | What's on |
| --- | --- | --- |
| 01 | Tune In | Who I am, in giant type on a TV full of static |
| 02 | AI Focus | RAG systems, NLP and recommender research, computer vision |
| 03 | About Me | A folder of photos and notes on a meadow desktop |
| 04 | Off Screen | Life outside code on a Y2K desktop: a Paint canvas you can draw on, podcast and stage hosting, KKN, volunteering, singing with friends, leadership, mentoring and teaching |
| 05 | Now Showing | Every project, screened in a 3D cinema |
| 06 | Awards & Orgs | Win95 dialogs for awards and organizations |
| 07 | Highlights | From SMK Telkom Malang to Informatics at Brawijaya, work history led by the research internship, throwable 3D stickers, then five interactive project slides: DNA-binding protein prediction, BSARec, PhagOS, Karhutla IDC and PULIH. Pages open from small windows that grow to fill the screen |
| 08 | Skills | A 3D retro computer and draggable windows of tools |
| 09 | Get In Touch | Contact links, an email window and the closing credits |

Press **1 to 9** on the keyboard, or open the remote in the corner, to jump to any channel.

## Built with

- [React 19](https://react.dev) and [Vite](https://vite.dev)
- [GSAP](https://gsap.com) (ScrollTrigger, SplitText, Draggable) with [Lenis](https://lenis.darkroom.engineering) smooth scrolling
- [Three.js](https://threejs.org) for the retro computer and the cinema
- Visual elements adapted from five slide templates: Group Project, History of Computers, Brainstorming Session, Cinema and a Y2K desktop portfolio

## Locked elements

Everything the site shows that is not code (template graphics, my photos, project screenshots and my CV)
lives in one folder, [`elements/`](elements), and is committed only as one encrypted file,
`elements/elements.vault`. Cloning or forking this repo gives you the code, not the elements.

The build opens the vault with the `ELEMENTS_KEY` environment variable. Without it, `npm run dev` and
`npm run build` stop with a short note. See [`elements/README.md`](elements/README.md) for how it works.

## Run it locally

Needs Node.js 20.19 or newer, and the key in `.env.local`:

```bash
npm ci
echo "ELEMENTS_KEY=<the key>" > .env.local
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Unlocks the elements, then starts the dev server |
| `npm run build` | Unlocks the elements, then builds to `dist/` |
| `npm run preview` | Serves the built site |
| `npm run lock` | Packs `elements/files/` back into the vault after you change a file |
| `npm run lint` | Runs ESLint |

## Deploy on Vercel

1. Import this repository in Vercel. The Vite preset fills in the build settings.
2. In **Environment Variables**, add `ELEMENTS_KEY` with the key.
3. Deploy.

## License

The source code is released under the [MIT License](LICENSE).

The license does not cover the contents of `elements/` or the personal information in
`src/content/data.js`. The template graphics belong to their authors, and the photos, documents and
personal details are mine. Please do not reuse them.
