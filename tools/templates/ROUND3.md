# Round 3: what real owners' sites showed
Chat 1 built six real-looking sites with our styles and had them judged as the owner: 7 and 8 out of 10. We want 9. Fix your lines, then run check.js on all kinds (0 bad) and look at 5 different kinds, inner pages too, at 390, 1024 and 1360 wide.
**All styles**
- The owner's main button (site.first) is in the top bar on every page on a computer, and on a phone every inner page shows Call at the top (an icon with a label for screen readers is fine, 48px).
- At 1024 wide nothing collides or shrinks to a slit.
- Reduced motion now really means 0 seconds (base.css): make sure everything ends in its finished state.
- style.css stays under 20 kB: take out what's no longer used.
**bold**: double gap between words in fitted lines ("PULL RIGHT IN", "FIND THE SHOP"); the + on a question is dark on dark.
**classic**: a long menu lands on top of the name around 1024; a two-line name stays visible in the open phone menu; a name like "Law Office of Maria Santos" breaks badly.
**clean**: contact says "Closing at" twice; one question alone gets stretched; "example . com" and "4 : 30" show gaps around the dot and colon; fewer than 6 services float in a big white screen; between 900 and 1100 wide long names plus six links wrap.
**warm**: `.words` isn't scoped; `.t-in` has no css; the footer is one column on a computer; the "whole list" button is white on white; the mint sky shows up with red and cream; at 1024 the window shrinks to a slit.
**photo**: nothing special, the lines for all styles.
Final message, 5 lines at most.
