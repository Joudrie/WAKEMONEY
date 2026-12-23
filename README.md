# WAKEMONEY

**[Open the site](https://joudrie.github.io/WAKEMONEY/)**

It is locked. The first time, use the full link you were sent. After that, the link above works on the same phone or computer.

**[Website demo](https://joudrie.github.io/WAKEMONEY/demo/)** is open to anyone. It shows four kinds of business in three styles each. Files are in `docs/demo/`.

## Changing the site

```
node tools/site.mjs unlock "<full link>"   # puts the readable files in private/
# edit or add pages in private/docs/scripts, instructions or documents; add downloads to private/files/ and card photos to private/photos/
node tools/site.mjs lock                    # rebuilds docs/, then commit and push docs/
```

`private/` and the full link never get committed.
