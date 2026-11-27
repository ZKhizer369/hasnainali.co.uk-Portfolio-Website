# Ventures images

Edit the `slides` arrays in `src/components/ventures/ventureData.ts`. Array order is
playback order; each venture runs independently. Public files use local
`/assets/ventures/slides/...` paths. Preserve the existing five real company URLs
and three `#` destinations until replacements are approved.

The current source is Figma file `0jfmkfc0psUttTSu13ixSy`, frames
488:1622, 488:1630, 488:1637, 488:1644, 488:1650, 488:1654, 488:1666 and 488:1673.
The exact left-to-right child-node mapping, original download URLs and image
classes are in `instructions/ventures-frames-488/manifest.json`.

The dimensions below describe the original Figma exports; locally replaced images
may have different dimensions. The current playback paths follow the code.

| Folder | Playback files, in order | Original unique PNG dimensions, in order |
| --- | --- | --- |
| `automation` | 01.png, 02.png, 03.png | 1254×1254; 1100×1036; 1254×1254 |
| `assistant` | 01.png, 02.png, 03.png | 1486×1398; 3256×2284; 1672×1573 |
| `erp` | 01.png, 02.png, 03.png | 1544×1167; 1856×1747; 1421×1338 |
| `katron` | 01.png, 02.png | 2298×1254; 2298×1254 |
| `tusimo` | 01.png, 01.png | 938×512 |
| `trenvo` | 01.png, 02.png, 03.png | 512×512; 512×512; 512×512 |
| `haust` | 01.png, 02.png, 03.png | 512×512; 512×512; 512×512 |
| `hazelift` | 01.png, 02.png | 542×512; 512×481 |

There are 21 playback positions and 20 unique PNG sources. Tusimo retains its
approved repeated `01.png` entry. The missing `tusimo/03.png` entry was removed
after the user deleted that image. Existing `tusimo/02.png` is not referenced.

## Crops and editing

Every card is a full-width square. Every slide image fills the same card bounds
with centered `object-cover`, preserving its proportions and cropping overflow
edge to edge. The renderer does not use per-slide `frame`, `fit`,
`imageClassName`, or `background` metadata; these remain as historical source
records. The human-approved square/cover requirement supersedes the supplied
frame crops and contained-artwork treatment. No source bitmap was transformed.
The white contact-sheet gaps are not card spacing.

To replace artwork, use the approved original PNG and update its local `src`.
To add a slide, append an entry in that company's array, retaining the current
metadata shape. Reuse the same local `src` for repeated sources. One entry is
static. Never use temporary Figma asset URLs in runtime code.

## Acquisition evidence

On 2026-10-26, all 21 unique manifest sources were downloaded without conversion
with `curl --fail --location`. Each decoded successfully as PNG with
System.Drawing (format GUID `b96b3caf-0728-11d3-9d7b-0000f81ef32e`). Each final local
file's SHA256 equals its downloaded original. Comparing to the upstream inventory
and current files established 16 new unique originals and five matching prior
originals, reordered in HAUST and Trenvo. Originals were preserved byte for byte.

Total bytes across the 21 referenced PNG originals: 21574455.

| Local PNG | SHA256 |
| --- | --- |
| `assistant/01.png` | `b179b9193fe8e91e90532d22e772f12389056d2f7c2b53c3b87ed8737a3b6c6d` |
| `assistant/02.png` | `dbd889af44e27286cf41589d2ff2dcc789ae731c96be30d9f2bd180c85c2d716` |
| `assistant/03.png` | `4e9223e9b407fba3983e09617d8c69238c64f94feb5eb6db188fb9ae16438668` |
| `automation/01.png` | `fd537404a3565d441e7a1b5f4178dcef835ff629ec865d41f25d713dd3c2101b` |
| `automation/02.png` | `e3a398e8f91125b2d5e883eab02ec36a726377dcd45cb4580b1936992f2f2a33` |
| `automation/03.png` | `ae373c114090779fb5a89c21d0e8d9aeb91cb1579580689ffb27b01fbd245c9f` |
| `erp/01.png` | `528384004a13fa37b9b27e17aeb4922b441531fb456ce1309d61a97ad5933f81` |
| `erp/02.png` | `174a485cb12e2397d601ea19dac7ef22ba6605fa1deb08c829ece2f146458375` |
| `erp/03.png` | `944beca877352b582be47313832d10491ea47a372baf8e6d732205220634297d` |
| `haust/01.png` | `b1bbde3a6ee1d2edd6629663c90204632dc7b8b78200edbf03668f92ac8c6e93` |
| `haust/02.png` | `742799d27465afdd7f7ccff23271145017349b7d3389e154b46f2df4d96d0f92` |
| `haust/03.png` | `75558eb144ae3a034fca9d54ea491a940b881efe15b865ca38c0084029f0545e` |
| `hazelift/01.png` | `0a5f22e17859333785a74945f4c78fbd2354d4bed830dd6634ebd7e465fabc9e` |
| `hazelift/02.png` | `09a6ce6225e2327db953cce65e41e25f9b1260619219f13a510be0b6a942c30b` |
| `katron/01.png` | `f37ea249c0249092de1512c4cde7c35953eb93f964ef07dc206b08ce71008542` |
| `katron/02.png` | `f76f186872ba96a39e84c24dd09851dab206a30d15c3e627c064f02b83cc1d83` |
| `trenvo/01.png` | `b2a356bc2ae653174e2c5e7691ceb6b198a99fddb1705e829226e9c0f734b3a9` |
| `trenvo/02.png` | `7d22ceef25877d8dd73efb5c1a3045104933694cdba5f22c262e96ac80b8df7b` |
| `trenvo/03.png` | `f0d592abe1e37ef0be9f5ac6e23b011c23d093e9bea4101b82db5ead2a037d9d` |
| `tusimo/01.png` | `797789fe2213f606c24f9abd57c66ed07477ca5c5ea5f3ba9f5ca50f6f72466e` |
| `tusimo/03.png` | `f77d12f22f4caecb645e24f627c751ea3e8b265316094c0571a241211acb7dd2` |

The existing `arrow-up-right.svg` remains unchanged: the verified original is a
20×20 navy icon, shown in each 48px light circle. Navigation is provided by one
full-card company anchor, with a separately usable pause button.

These records establish acquisition, file usability and configuration. Rendered
responsive crops, interactions and autoplay require the independent verification
stage. The root coordinates the final full build and test run.
