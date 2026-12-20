# elements

Every picture, photo and document the site shows lives here: graphics from the
slide templates, personal photos, project screenshots and the CV. They are not public.

| Path | What it is | In git? |
| --- | --- | --- |
| `elements.vault` | All of the files, packed into one file and encrypted (AES-256-GCM) | Yes, and it is the only copy in git |
| `files/` | The real files, unpacked from the vault | No (ignored) |

`npm run dev` and `npm run build` unpack the vault into `files/` when the
`ELEMENTS_KEY` environment variable (or `.env.local`) holds the right key.
Without the key the build stops, so a clone or fork of this repo has the code but not the elements.

After adding or changing a file in `files/`, run `npm run lock` and commit `elements.vault`.
