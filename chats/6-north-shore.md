# Chat 6: the rest of the North Shore, then Pelham
**Your folders:** `work/towns/`, `work/6-*`. You may also change `tools/town.py` and `tools/shop/town.sh`, small and careful, because chat 2 uses them too.

**The goal:** a scored list for every North Shore town, the same way as Wakefield. No Boston.

We have Wakefield, Melrose, Saugus, Stoneham, Reading, Lynnfield and Woburn. Chat 2 is doing Peabody, Medford and Malden. Don't do those.

## The towns, in this order
How many places are our kind of business (food, cars, hair and nails, trades, yards, dentists, pets, lawyers), from the Census, 2023:

1. **Close, 11 miles or less:** Lynn 687, Salem 369, Beverly 305, Danvers 287, North Reading 167, Middleton 133, Marblehead 131, Swampscott 114 (put Nahant in with it, 7)
2. **Around Pelham, New Hampshire:** Pelham 112, Salem NH 316, Hudson 223, Windham 107. Sean knows someone who lives and works in Pelham, so that one matters most of the four.
3. **Farther up the coast:** Gloucester 269, Newburyport 167, Amesbury 128, Ipswich 104, Salisbury 102, Rowley 77, Georgetown 67, Topsfield 51, Essex 48, Rockport 42, Boxford 40, Hamilton 30, Manchester-by-the-Sea 27, Newbury 25, Wenham 15. The small ones can share one list.

## For each town
1. `bash tools/shop/town.sh <Town> <zip> <west,east,south,north> ~/towns/<town>`, in the background. Two or three towns at a time. Lynn has more than one zip code, so the tools need to take several.
2. New Hampshire needs the tools to take a state. The nonprofit list is `eo_nh.csv` there. Call that Salem "Salem NH" everywhere, so it never mixes with Salem, Massachusetts.
3. Open the odd websites with `tools/look.js`, run it again, then `tools/recheck.py`, as README.md says. Automatic notes are often wrong, so look at a sample of every kind of result yourself before you trust it.
4. Score it on your own computer with `tools/columns.mjs`. Every big chain, bank, school, town office and hospital should come out at 0%.
5. Save `work/towns/<town>/town.json` and push after each town. Never commit the raw records or an exact loan amount.
6. **Then look up the best ones by hand,** 40 a town, best score first, with step 1 of `tools/shop/FACTS.md`: open, no good website, right phone. Save as `work/towns/<town>/fixes.json`: `{id, open, why, phone, website, note, source, date}`. Get all the lists of part 1 done before you start on this. Searches are shared by all the chats, so if they run out, go on to the next town's list.

Write `work/towns/README.md` as you go: each town, how many places, how many green, how many looked up, and the five best.

## Finished when
Every town above has a list, and the best 40 in each have been looked up.
