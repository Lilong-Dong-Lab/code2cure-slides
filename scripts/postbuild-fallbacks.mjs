import { readdirSync, writeFileSync, copyFileSync, existsSync } from 'node:fs'
import { join, relative } from 'node:path'

// Cloudflare Pages has no per-directory SPA fallback: an unmatched path
// hard-404s unless a 404.html exists in the requested directory or the
// closest parent that has one (developers.cloudflare.com/pages/configuration/serving-pages,
// "Not Found behavior"). Deck deep links (/deck/5, /deck/overview) hit
// exactly that hole. The _redirects approach was retired (aggregate script
// deleted; its root rules were inert in production and latent-harmful if
// Pages ever honored them - every deck asset would rewrite to HTML). Fix:
// give every deck dir a 404.html byte-copy of its index.html, and give the
// root a 404.html listing the decks. Slidev still writes per-deck dist
// _redirects files; Pages only reads the root file, so they stay inert.

const distRoot = new URL('../dist', import.meta.url).pathname
const deckDirs = []

function walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue
    const child = join(dir, entry.name)
    if (existsSync(join(child, 'index.html'))) deckDirs.push(child)
    walk(child)
  }
}

walk(distRoot)

for (const dir of deckDirs) {
  copyFileSync(join(dir, 'index.html'), join(dir, '404.html'))
  console.log(`fallback: /${relative(distRoot, dir)}/404.html`)
}

if (!existsSync(join(distRoot, '404.html')) && !existsSync(join(distRoot, 'index.html'))) {
  const links = deckDirs
    .map((dir) => `/${relative(distRoot, dir)}/`)
    .sort()
    .map((path) => {
      const label = path.replace(/^\//, '').replace(/\/$/, '')
      return `<li><a href="${path}">${label}</a></li>`
    })
    .join('\n')
  writeFileSync(
    join(distRoot, '404.html'),
    `<!doctype html>
<meta charset="utf-8">
<title>Page not found</title>
<h1>Page not found</h1>
<p>Decks:</p>
<ul>
${links}
</ul>
`,
  )
  console.log('fallback: /404.html (root deck index)')
}

if (deckDirs.length === 0) console.log('No deck index.html found in dist/')
