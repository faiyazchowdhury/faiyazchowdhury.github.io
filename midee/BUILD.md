# midee build

Built from https://github.com/aayushdutt/midee at commit 16e396d, plus `repertoire.patch`, which adds the
"Your piano repertoire" row (the piano list from the Repertoire app).

To rebuild: check out the commit, `git apply repertoire.patch`, copy the `.mid` files and README from
`samples/` here into `public/samples/`, `npm ci`, `npx vite build --base /midee/`, delete `dist/**/*.map`, and
copy `dist/` over this folder (keep this file and the patch). To add a piece, put its `.mid` in
`public/samples/`, add it to `REPERTOIRE` in `src/core/samples.ts`, and credit it in `samples/README.md`.
