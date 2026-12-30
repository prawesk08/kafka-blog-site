# Stable versions

## v1.2 withdrawn (2026-12-30)

v1.2 (2026-12-29) added a separate poem layout, `kpoem-full`, used by one post. It made that post look
unlike every other poem, so it was removed. The theme is v1.1 again. Do not give one poem its own layout.

## v1.1 (2026-12-20)

Frozen from what was live on 2026-12-20, including every post up to आमाको नाम and दाइको साइकल.

- Site (this repo, branch astro-migration): commit `7eb42b757ebfaa1afa99ad334291347e34fcd01d`
- Assets (prawesk08/kafka-blog-assests, main): commit `306351eb6aba78a6fe1b7caa269deeb637d9cc04`
- Scripts and styles: kafka-core.js?v=258, kafka-post.js?v=213, kafka-ui.js?v=191,
  kafka-collections.js?v=142, kafka-collections.css?v=124, kafka-skin-v191.css, kafka-audio-schema.js?v=6
- Checked: all 847 posts and pages, phone and desktop, no frozen pages, no blank posts, no script errors.

Roll the theme back to v1.1: set those ?v= numbers in src/layouts/Theme.astro (the files stay on
assets.kafka.blog, they are never deleted).

## The stable rule (owner's choice, 2026-12-20)

- The theme is locked. Layout, script and style changes (src/layouts, theme/, the assets
  repo's scripts and CSS) go live only after: a branch preview, the every-page check in
  tools/sitewide-check passing on phone and desktop, and the owner's OK. Then the stable
  version number goes up (v1.2, ...) and this file records the new commits.
- Posts are not locked. New and edited posts keep going live as usual and are part of the
  current stable version.
