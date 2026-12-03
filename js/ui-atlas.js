/* ui-atlas.js — 9-slice UI frame atlas coordinates and icon cell indices.
 *
 * Classic script (file:// compatible, no import/export or fetch).
 * Pairs with assets/atlases/ui-frames.webp (frameImage) and
 * assets/atlases/ui.webp (iconImage, 4x4 grid).
 */
const UI_ATLAS = {
  frameImage: "atlases/ui-frames",
  iconImage: "atlases/ui",
  frames: {
    "panel.lg":        { x: 16,  y: 16,  w: 480, h: 288, slice: [28, 28, 28, 28] },
    "panel.md":        { x: 512, y: 16,  w: 320, h: 200, slice: [15, 15, 15, 15] },
    "panel.sm":        { x: 848, y: 16,  w: 160, h: 120, slice: [12, 12, 12, 12] },
    "chip":            { x: 232, y: 424, w: 180, h: 64,  slice: [14, 18, 14, 18] },
    "tab":             { x: 16,  y: 424, w: 200, h: 72,  slice: [16, 20, 12, 20] },
    "button.idle":     { x: 16,  y: 320, w: 240, h: 84,  slice: [18, 22, 18, 22] },
    "button.hover":    { x: 272, y: 320, w: 240, h: 84,  slice: [18, 22, 18, 22] },
    "button.pressed":  { x: 528, y: 320, w: 240, h: 84,  slice: [18, 22, 18, 22] },
    "button.disabled": { x: 784, y: 320, w: 224, h: 84,  slice: [18, 22, 18, 22] },
    "badge":           { x: 428, y: 424, w: 160, h: 64,  slice: [10, 12, 10, 12] },
    "slider.track":    { x: 16,  y: 516, w: 280, h: 40,  slice: [10, 16, 10, 16] },
    "slider.thumb":    { x: 316, y: 508, w: 56,  h: 56,  slice: [14, 14, 14, 14] },
    "scroll.thumb":    { x: 392, y: 508, w: 44,  h: 128, slice: [14, 12, 14, 12] },
  },
  icons: { robot: 9, "dişli": 8, mermi: 11, "ağ": 5, soru: 15 },
};
