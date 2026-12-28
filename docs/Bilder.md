# Bilder der Website

Alle Bilder, die auf der Website erscheinen, liegen in **`public/bilder/`**. Online sind sie unter
`https://www.hausmeisterservice-braun.de/bilder/<dateiname>` erreichbar.

## Namensschema

`<seite>-<zweck>[-<nummer>].<format>`, alles klein, Bindestriche, keine Umlaute.

- `startseite-hero.jpg`: großes Bild oben auf der Startseite
- `winterdienst-einsatz-2.webp`: zweites Bild im Einsatz-Slider der Winterdienst-Seite
- `lp-fensterreinigung-hero.webp`: Hero der Landingpage `/lp/fensterreinigung/`, dazu immer `…-hero-600.webp` fürs Handy

## Ein Bild austauschen

1. Neues Bild auf die Größe aus der Tabelle bringen und ins richtige Format umwandeln.
2. Datei in `public/bilder/` mit **exakt demselben Namen** überschreiben. Am Code muss nichts geändert werden.
3. Das Original in voller Auflösung unter demselben Namen in `bilder-archiv/originale/` ablegen, z. B. für Flyer.

Ein Wechsel des Formats (z. B. `.jpg` statt `.webp`) erfordert die Anpassung des Verweises im Code.
Am einfachsten gibt man Claude Code das neue Bild und den Namen aus der Tabelle.

Umwandeln mit ffmpeg (Beispiele):

```bash
# WebP, längste Kante max. 1600 px, Qualität 80
ffmpeg -i neu.jpg -vf "scale='if(gte(iw,ih),min(1600,iw),-2)':'if(gte(iw,ih),-2,min(1600,ih))'" -c:v libwebp -q:v 80 public/bilder/winterdienst-einsatz-2.webp

# Landingpage-Hero: 1200 px breit + 600-px-Variante
ffmpeg -i neu.jpg -vf scale=1200:-2 -c:v libwebp -q:v 80 public/bilder/lp-fensterreinigung-hero.webp
ffmpeg -i neu.jpg -vf scale=600:-2  -c:v libwebp -q:v 80 public/bilder/lp-fensterreinigung-hero-600.webp
```

## Alle Bilder

| Datei | Wo | Zielgröße | Hinweis |
|---|---|---|---|
| `startseite-hero.jpg` | Startseite, Hero (Handy + Desktop) | 2400 px breit, 16:9 | Gesichter liegen im oberen Drittel, Bild wird oben ausgerichtet |
| `gebaeudereinigung-hero.webp` | `/gebaeudereinigung/`, Hero-Hintergrund | ca. 1920 px, 16:9 | Links liegt ein weißer Verlauf mit Text: links ruhige Fläche, Motiv mittig bis rechts |
| `karriere-hero.webp` | `/karriere/`, Hero-Hintergrund | 1920 px breit | |
| `karriere-teilen.jpg` | `/karriere/`, Vorschaubild beim Teilen (WhatsApp, Facebook) | 1200 px breit | Bewusst JPG, weil nicht jede Vorschau WebP anzeigt |
| `leerstandsbetreuung-hero.webp` | `/leerstandsbetreuung/` und `/kontakt/`, Hero-Hintergrund | 1920 px breit | |
| `rauchmelder-hero.webp` | `/rauchmelder/`, Hero-Hintergrund | 1920 px breit | |
| `rasenmaehen-referenz.jpg` | `/rasenmaehen/`, Referenzbild | 1600 px | |
| `ueber-uns.webp` | „Über uns“ auf allen Leistungsseiten (rund), `/hausmeisterservice/` (groß) | 1000 px, Hochformat | Gesicht mittig, wird rund beschnitten |
| `heckenschnitt-vorher-nachher-1…3.webp` | `/heckenschnitt/`, Slider | 1600 px | Vorher/Nachher als ein Bild |
| `reinigung-vorher-nachher-1…2.webp` | `/reinigung/`, Slider | 1600 px | |
| `gartenpflege-referenz-1…2.webp` | `/gartengrundstueckspflege/`, Slider | 1600 px | |
| `winterdienst-einsatz-1…3.webp` | `/winterdienst/`, Slider | 1600 px | |
| `lp-gebaeudereinigung-hero(-600).webp` | `/lp/gebaeudereinigung/` | 1200 × 654 + 600 px | Querformat ca. 16:9, Motiv mittig |
| `lp-bueroreinigung-hero(-600).webp` | `/lp/bueroreinigung/` | 1200 × 654 + 600 px | |
| `lp-praxisreinigung-hero(-600).webp` | `/lp/praxisreinigung/` | 1200 × 654 + 600 px | |
| `lp-treppenhausreinigung-hero(-600).webp` | `/lp/treppenhausreinigung/` | 1200 × 654 + 600 px | |
| `lp-bauendreinigung-hero(-600).webp` | `/lp/bauendreinigung/` | 1200 × 654 + 600 px | |
| `lp-fensterreinigung-hero(-600).webp` | `/lp/fensterreinigung/` | 1024 × 768 + 600 px | Eigenes Foto, Original nur 1024 px breit (nicht hochskaliert) |

Bei den Landingpages stehen Breite und Höhe zusätzlich im Code (`img_w`, `img_h` in `lp/<seite>/index.html`).
Hat das neue Bild andere Maße, müssen diese beiden Werte angepasst werden, sonst verrutscht beim Laden die Seite.

`public/icon.png` (Favicon) bleibt bewusst im Hauptordner, weil Browser es dort erwarten.

## Archiv (wird nicht hochgeladen)

- `bilder-archiv/originale/`: Originale in voller Auflösung, gleicher Name wie in `public/bilder/`. Gut für Flyer und Druck.
- `bilder-archiv/unbenutzt/`: Bilder, die aktuell auf keiner Seite vorkommen (z. B. echte Baustellen- und Gartenfotos). Sie sind nicht weg, werden aber nicht mehr mit hochgeladen.

KI-generierte Bilder (Nano Banana): alle `lp-*-hero` sowie `gebaeudereinigung-hero`. Sie werden in Alt-Texten
nicht als Mitarbeiter von Braun Hausmeisterservice bezeichnet.
