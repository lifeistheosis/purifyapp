# The walks of Admin's patches

What used the patches in a browser on January 1, kept for whoever lays them on a newer tree. Lay the patches, build that tree's website and serve it, each from the top of the repository:

```
node scripts/gate/website.mjs build --cwd <the tree>
node scripts/gate/website.mjs start --cwd <the tree> --port 3100
```

Then, beside it, with a folder for the pictures:

```
OUT=<a folder> node docs/plans/update-notes/admin/walks/switches.mjs
TREE=<the tree> OUT=<a folder> node docs/plans/update-notes/admin/walks/report-translation.mjs
```

| Walk | What it says |
|---|---|
| `switches.mjs` | Settings, Notifications: each switch alone, a prayer's time, the last one off lets the browser go, a browser that says no, an account from before, Arabic. `WIDTHS='[[390,844]]'` for one width |
| `report-translation.mjs` | The link at the foot in every language at eight widths, the sheet used in six, by the keyboard alone, and the real route. `foot`, `use`, `keys` or `real` after it for one part |

Nothing in them is real. Their reader is made up, and what would be saved or sent is answered by the walk itself. The one part that asks the real route, `real`, expects a server with no key to write with, as the gate's website is: **never point it at the live website.**
