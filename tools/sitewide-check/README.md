# Every-page check

Run this before any change to the theme (src/layouts, theme/) or to the assets
scripts and styles (kafka-post.js, kafka-core.js, kafka-collections.*, kafka-ui.js,
skin CSS) goes live. It loads every built page with the changed scripts and flags
frozen pages, blank posts, script errors and stray film dividers.

    npm ci && npm run build
    git clone https://github.com/prawesk08/kafka-blog-assests ../kafka-blog-assests   # with your change checked out
    ASSETS=../kafka-blog-assests node tools/sitewide-check/check.cjs all.txt out-desktop.json
    W=390 H=844 ASSETS=../kafka-blog-assests node tools/sitewide-check/check.cjs all.txt out-phone.json

`all.txt` is the page list: `cd dist && find . -name '*.html' | grep -v '^./_\|^./admin\|^./404' | sed 's#^\.##' > ../all.txt`.
It needs Playwright with Chromium. Exit code 1 means problems; they are printed.

The film list comes from `films-sample.json` (paths of posts with films, as of
2026-12-19). For the real list, save https://www.kafka.blog/__proxy/audio/video-manifest.json
and pass it as `FILMS=/path/to/file.json`.

Why: on 2026-12-18 kafka-post.js v211 froze 59 poem posts with films and nobody
noticed until the owner did. This check finds that in a few minutes.
