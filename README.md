# LOTM-Tree

[Download the standalone page](https://github.com/LoganHyslop/LOTM-Tree/raw/refs/heads/main/index.html) and open it in a browser. The source code contains spoilers.

Type the last chapter you finished, then press Enter or the arrow beside the field. The slider only displays progress. Use the arrows beside **Pathways** to browse all 22 branches. Each revealed name links to its supporting chapter. Opening the page again resets it to chapter 1.

## Coverage

The data uses the [Beyonder reader](https://beyonder.pages.dev/book/) and its [Webnovel chapter files](https://github.com/Bittu5134/LOTM-Reader/tree/main/chapters/lotm/webnovel), including the side material through entry 1435. No sequel or wiki data is needed.

A reveal chapter is a reading cutoff. It can come later than the first mention of a word, for example when a later chapter establishes the rank of a character whose potion name was already given. Some placements rely on context and may be debatable. A slot stays at `???` if its rank or name could not be established. Roman numerals are navigation labels, ordered by first reveal.

## Maintenance

The `pathways` array in index.html contains one row per branch, ordered from Sequence 9 to 0. Each entry is `[chapter, name]` or `[]` for an unresolved slot. To suggest a correction, include the chapter number and sequence rank.

Run `node test.mjs` to check the renderer against the table across all chapter cutoffs using a simulated DOM. The tests also cover navigation, rewinding, source links and invalid input. They do not verify the interpretation of the novel or browser layout.
