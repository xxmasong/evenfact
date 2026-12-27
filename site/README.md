# site

The public front door serves the Evenfact landing and status pages, static PWA files, and proxies everything else to the application. Reading is open. The `nv_app=1` cookie only remembers that a visitor chose to enter the app; Evenfact accounts are handled by the Laravel API.

```sh
SITE_PORT=5101 SITE_UPSTREAM=http://127.0.0.1:4000 node site/server.mjs
```

| Variable | Meaning |
| --- | --- |
| `SITE_PORT`, `SITE_HOST` | Where the front door listens (default `0.0.0.0:5100`) |
| `SITE_UPSTREAM` | The running Evenfact app |

`/browse` enters the reader, `/logout` returns to the landing page, and `/demo` is handled by the app's shared demo account. The demo resets at midnight (UTC+8). No dependencies; Node 20 or later.
