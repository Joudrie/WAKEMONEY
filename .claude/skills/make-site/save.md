# Saving a real customer's website
Every real customer gets one private repo in Sean's own GitHub, called `site-<slug>`. Sean decided that; a new customer is the OK to make it. Never public, never in WAKEMONEY.

1. In `~/sites/<slug>`: `git add -A && git commit -m "First version"`.
2. Make the repo, private: `gh api user/repos -f name=site-<slug> -F private=true`. If that's refused, use the tool `offer_new_repository` with the name `site-<slug>` at the very end (Sean gets a form to tap), and say that the site isn't saved until that's done.
3. Attach it with the tool `add_repo` (access: push).
4. `git remote add origin https://github.com/<owner>/site-<slug>.git && git push -u origin HEAD:main`.
5. Open it once with `gh api repos/<owner>/site-<slug> --jq .private`. It has to say `true`.

Made a moving piece? Add one line to `tools/maker/taken.md` in WAKEMONEY so nobody else gets the same one, with no name, no town and nothing about the customer. Commit that on this chat's own branch.
