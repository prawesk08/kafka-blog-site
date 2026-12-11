# kafka-podcast-feed

This Worker finishes the two podcast feeds in R2 (`kafka-audio`), which `https://audio.kafka.blog/` serves:

- `podcast-en.xml` feeds the English show on Spotify.
- `podcast-ne.xml` feeds the Nepali show on Spotify.

Before this folder existed, the code lived only in Cloudflare. That version had no cron, so it never ran. It also fetched `podcast-seasons.json` at module load, which Workers don't allow, so the file was never used.

## What it does every hour (:07)

1. Reads both feeds from R2.
2. Puts the "Read the full post (or switch voices): <url>" line first in `<description>` and `<itunes:summary>`, and the sign-off line last.
3. Gives every episode an `<itunes:season>`. The first match below wins:
   - `podcast-seasons.json` on assets.kafka.blog. This is the owner's choice and always wins.
   - The season already given to its other-language twin. Twins share a `pair-...` label.
   - Label rules in `src/index.js` (`LABEL_RULES`), for example `series-britannia` → 6, `English Poetry` → 2, `Science` → 8.
   - Episodes that match nothing get no season. `/status` lists them.
4. Writes a feed back only if it changed, and only if no newer feed was uploaded during the run.

Spotify re-reads the RSS feeds on its own schedule (usually within a few hours), so new episodes and fixes appear there without any further step.

## Check and deploy

```bash
node --test workers/podcast-feed/test/transform.test.mjs
```

```bash
cd workers/podcast-feed && npx wrangler deploy
```

After deploying, `https://kafka-podcast-feed.lensandflares.workers.dev/status` shows what the next run would change. It writes nothing. `?f=podcast-ne.xml` previews a finished feed.

## Adding a new season

Add the number to `podcast-seasons.json` in the assets repo, and to the `_note` legend. Add a label rule here if a new series label should map to it.
