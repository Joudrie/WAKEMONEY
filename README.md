# WAKEMONEY

**[Open the site](https://joudrie.github.io/WAKEMONEY/)**

It is locked. The first time, use the full link you were sent. After that, the link above works on the same phone or computer.

## Changing the site

```
node tools/site.mjs unlock "<full link>"   # puts the readable files in private/
# edit private/docs/*.md, add files to private/files/
node tools/site.mjs lock                    # rebuilds docs/, then commit and push docs/
```

`private/` and the full link never get committed.
