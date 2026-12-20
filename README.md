# LOTM-Tree

[Open the live tree](https://loganhyslop.github.io/LOTM-Tree/) or [download the standalone page](https://github.com/LoganHyslop/LOTM-Tree/raw/refs/heads/main/index.html) and open it in a browser. The source code contains spoilers.

Type the last chapter you finished, then press Enter or the arrow beside the field. The slider only displays progress. Opening the page again resets it to chapter 1.

All 22 pathways grow from Sequence 9 near the trunk to Sequence 0 at the tips. Tap a pathway emblem to zoom to the start of its branch. Tap an orb or choose a pathway from the menu to jump to reading size. The number in each orb is its sequence. Select a revealed name to open the supporting chapter.

- Drag or scroll to move. Shift-scroll moves sideways.
- Pinch, use + and −, or hold Ctrl or Command while scrolling to zoom.
- Select **Fit tree** to see the full canopy again.
- With the tree focused, use the arrow keys to pan, + and − to zoom, or Home to reset.

## Coverage

The data uses the [Beyonder reader](https://beyonder.pages.dev/book/) and its [Webnovel chapter files](https://github.com/Bittu5134/LOTM-Reader/tree/main/chapters/lotm/webnovel), including the side material through entry 1435. No sequel or wiki data is needed.

A reveal chapter is a reading cutoff. It can come later than the first mention of a word, for example when a later chapter establishes the rank of a character whose potion name was already given. Some placements rely on context and may be debatable. A slot stays at `???` if its rank or name could not be established. Roman numerals are navigation labels, ordered by first reveal.

## Artwork

The 22 emblems are the [Lord of Mysteries Wiki pathway symbols](https://lordofthemysteries.fandom.com/wiki/Category:Official_Pathway_Symbols) collected in [ndiuky/lotm](https://github.com/ndiuky/lotm/tree/main/sticker). The standalone page embeds resized WebP copies. All emblems are visible from the start. Names and chapter links remain gated by reading progress.

## Maintenance

The `pathways` array in index.html contains one row per branch, ordered from Sequence 9 to 0. Each entry is `[chapter, name]` or `[]` for an unresolved slot. To suggest a correction, include the chapter number and sequence rank.

Run `node test.mjs` to check the renderer against the table across all chapter cutoffs using a simulated DOM. The tests also cover navigation, rewinding, source links, invalid input, label spacing, scrolling, pinch zoom and fitting the tree at several viewport sizes. They do not verify the interpretation of the novel or browser layout.
