// Build-Plugin: Font Awesome nur mit den Icons ausliefern, die die Website wirklich nutzt.
//
// 1. CSS: all.min.css enthält ~1970 Icon-Regeln der Form `.fa-house{--fa:"\f015"}` (~76 KB), wir
//    nutzen davon nur ein paar Dutzend. Beim Build werden alle .html/.js/.json-Dateien des Projekts
//    nach `fa-…`-Klassen durchsucht und nur deren Icon-Regeln behalten. Alles andere (Grundregeln,
//    Größen-/Animationsklassen, @font-face) bleibt unverändert.
// 2. Schriften: Die Icon-Schriften (fa-solid ~112 KB, fa-brands ~108 KB, …) werden auf genau die
//    Zeichen der behaltenen Icons reduziert (subset-font). Die verkleinerten Dateien bekommen einen
//    neuen Dateinamen (Hash über den neuen Inhalt) - sonst könnte ein Browser später eine alte,
//    zwischengespeicherte Datei ohne ein neu hinzugekommenes Icon verwenden. Schlägt das
//    Verkleinern fehl, bleibt die Originalschrift (nur Warnung, Build läuft weiter).
//
// Nur im Build aktiv - im Dev-Server gilt das volle Font Awesome, damit ein neu eingefügtes Icon
// sofort funktioniert. Icon-Namen müssen dafür als vollständige Klasse im Code stehen (z. B.
// "fa-star"), nicht zusammengesetzt wie 'fa-' + name - sonst fehlt das Icon im Build.
import { readFileSync, readdirSync, statSync } from 'fs';
import { join, extname, basename } from 'path';
import { createHash } from 'crypto';
import subsetFont from 'subset-font';

const SKIP_DIRS = new Set(['node_modules', 'dist', '.git', '.claude', 'test-results', 'playwright-report']);
const SCAN_EXT = new Set(['.html', '.js', '.json']);
const ICON_RULE = /((?:\.fa-[a-z0-9-]+,?)+)\{--fa:"([^"]*)"\}/g;
const FA_FONT = /(^|\/)fa-[a-z0-9-]+-[A-Za-z0-9_-]{8}\.woff2$/;

function collectFiles(dir, out = []) {
    for (const name of readdirSync(dir)) {
        if (SKIP_DIRS.has(name)) continue;
        const path = join(dir, name);
        if (statSync(path).isDirectory()) collectFiles(path, out);
        else if (SCAN_EXT.has(extname(name))) out.push(path);
    }
    return out;
}

// CSS-String-Inhalt wie "\f015" oder "A" in Unicode-Codepoints umwandeln
function codepoints(cssString) {
    const out = [];
    const re = /\\([0-9a-fA-F]{1,6})\s?|\\(.)|([\s\S])/gu;
    for (const m of cssString.matchAll(re)) {
        if (m[1]) out.push(parseInt(m[1], 16));
        else out.push((m[2] ?? m[3]).codePointAt(0));
    }
    return out;
}

export default function fontAwesomeSubset({ root = process.cwd() } = {}) {
    let used = new Set();
    let glyphs = new Set();
    return {
        name: 'fontawesome-subset',
        apply: 'build',
        enforce: 'pre',
        buildStart() {
            used = new Set();
            glyphs = new Set();
            for (const file of collectFiles(root)) {
                for (const match of readFileSync(file, 'utf8').matchAll(/fa-[a-z0-9-]+/g)) used.add(match[0]);
            }
        },
        transform(code, id) {
            if (!id.includes('@fortawesome/fontawesome-free/css/all')) return null;
            let kept = 0;
            const subset = code.replace(ICON_RULE, (rule, selectors, content) => {
                const keep = selectors.split(',').some((sel) => used.has(sel.slice(1)));
                if (!keep) return '';
                kept++;
                codepoints(content).forEach((cp) => glyphs.add(cp));
                return rule;
            });
            this.info?.(`Font Awesome: ${kept} Icons behalten`);
            return { code: subset, map: null };
        },
        async generateBundle(_, bundle) {
            if (!glyphs.size) return;
            const text = [...glyphs].map((cp) => String.fromCodePoint(cp)).join('');
            const umbenannt = {};
            for (const [fileName, asset] of Object.entries(bundle)) {
                if (asset.type !== 'asset' || !FA_FONT.test(fileName)) continue;
                try {
                    const original = Buffer.from(asset.source);
                    const klein = await subsetFont(original, text, { targetFormat: 'woff2' });
                    const hash = createHash('sha256').update(klein).digest('base64url').slice(0, 8);
                    const neuerName = fileName.replace(/-[A-Za-z0-9_-]{8}\.woff2$/, `-${hash}.woff2`);
                    delete bundle[fileName];
                    this.emitFile({ type: 'asset', fileName: neuerName, source: klein });
                    umbenannt[basename(fileName)] = basename(neuerName);
                    this.info?.(`${basename(fileName)}: ${Math.round(original.length / 1024)} KB -> ${Math.round(klein.length / 1024)} KB`);
                } catch (fehler) {
                    this.warn(`Font-Subsetting für ${fileName} fehlgeschlagen, Originalschrift bleibt: ${fehler.message}`);
                }
            }
            // Verweise in den CSS-Dateien auf die neuen Dateinamen umstellen
            for (const asset of Object.values(bundle)) {
                if (asset.type !== 'asset' || !asset.fileName.endsWith('.css')) continue;
                let css = String(asset.source);
                for (const [alt, neu] of Object.entries(umbenannt)) css = css.split(alt).join(neu);
                asset.source = css;
            }
        },
    };
}
