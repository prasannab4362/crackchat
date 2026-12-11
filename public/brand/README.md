# CrackChat — Warm Welcome

Chosen direction: concept 03. A cream conversation bubble carries a burgundy C; a flat dusty pink rim suggests a quiet glow. All shapes are abstract, without religious imagery.

## Files

- `mark.svg`: 64 x 64 viewBox, rounded burgundy square, transparent outer corners. Suitable for favicons and interface icons, including 16 x 16 px.
- `mark-full-bleed.svg`: identical symbol and 64 x 64 viewBox, square background with no transparent corners. Intrinsic dimensions: 1024 x 1024 px. Platform masks can supply their own corner radius.
- `wordmark.svg`: icon and custom hand-drawn CrackChat outlines, burgundy lettering on a transparent background. Use on cream or other light surfaces. ViewBox: 0 0 360 64.
- `wordmark-on-burgundy.svg`: matching transparent lockup with cream lettering for burgundy backgrounds.
- `preview.svg`: self-contained vector proof on cream and burgundy. Bottom row shows the mark at 16, 24, 32, and 64 px at the sheet's intrinsic size.

The wordmark spells CrackChat, with both Cs capitalized. All letters and the icon C are filled vector outlines. No fonts, text elements, strokes in the production artwork, filters, gradients, raster assets, external resources, or runtime scripts are used. Exact palette: burgundy #7B1E3A, cream #F7F0E6, dusty pink #D8A7B1.

Keep the mark square and scale proportionally. Use the icon by itself at favicon sizes; use the full wordmark where the name can be read. Suggested clear space: at least 8 units around the 64-unit mark. The pink rim is an accent; recognition rests on the contrasting C and chat silhouette.

The existing `public/crackchat-logo.svg` asset matches `mark.svg`. This delivery updates that SVG asset; it does not change the application's separate inline React logo, generated favicon, or landing-page asset.