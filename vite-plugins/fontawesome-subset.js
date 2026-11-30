// Build-Plugin: Font Awesome nur mit den Icons ausliefern, die die Website wirklich nutzt.
//
// all.min.css enthält ~1970 Icon-Regeln der Form `.fa-house{--fa:"\f015"}` (~76 KB), wir nutzen
// davon nur ein paar Dutzend. Das blockiert unnötig lange das Rendern (v. a. mobil, siehe
// Lighthouse "render-blocking resources"). Beim Build werden deshalb alle .html/.js/.json-Dateien
// des Projekts nach `fa-…`-Klassen durchsucht und nur deren Icon-Regeln behalten. Alles andere
// (Grundregeln, Größen-/Animationsklassen, @font-face) bleibt unverändert.
//
// Nur im Build aktiv - im Dev-Server gilt das volle CSS, damit ein neu eingefügtes Icon sofort
// funktioniert. Icon-Namen müssen dafür als vollständige Klasse im Code stehen (z. B. "fa-star"),
// nicht zusammengesetzt wie 'fa-' + name - sonst fehlt das Icon im Build.
import { readFileSync, readdirSync, statSync } from 'fs';
import { join, extname } from 'path';

const SKIP_DIRS = new Set(['node_modules', 'dist', '.git', '.claude', 'test-results', 'playwright-report']);
const SCAN_EXT = new Set(['.html', '.js', '.json']);
const ICON_RULE = /((?:\.fa-[a-z0-9-]+,?)+)\{--fa:"[^"]*"\}/g;

function collectFiles(dir, out = []) {
    for (const name of readdirSync(dir)) {
        if (SKIP_DIRS.has(name)) continue;
        const path = join(dir, name);
        if (statSync(path).isDirectory()) collectFiles(path, out);
        else if (SCAN_EXT.has(extname(name))) out.push(path);
    }
    return out;
}

export default function fontAwesomeSubset({ root = process.cwd() } = {}) {
    let used = new Set();
    return {
        name: 'fontawesome-subset',
        apply: 'build',
        enforce: 'pre',
        buildStart() {
            used = new Set();
            for (const file of collectFiles(root)) {
                for (const match of readFileSync(file, 'utf8').matchAll(/fa-[a-z0-9-]+/g)) used.add(match[0]);
            }
        },
        transform(code, id) {
            if (!id.includes('@fortawesome/fontawesome-free/css/all')) return null;
            let kept = 0;
            const subset = code.replace(ICON_RULE, (rule, selectors) => {
                const keep = selectors.split(',').some((sel) => used.has(sel.slice(1)));
                if (keep) kept++;
                return keep ? rule : '';
            });
            this.info?.(`Font Awesome: ${kept} Icons behalten`);
            return { code: subset, map: null };
        },
    };
}
