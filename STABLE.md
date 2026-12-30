# Stable versions

## v1.2 (goes live with the owner's OK)

One layout for every poem, English and Nepali (owner's request, 2026-12-30). It replaces `kpoem-full`,
the one-post layout of 2026-12-29, which hid the site's painted drawings on that post.

- Phones and upright tablets: picture on top, poem at full width, the site's drawings between stanzas.
- Desktop and sideways tablets: poem left, picture right, drawings below it (as in v1.1).
- The Mithila canvas behind the page is unchanged. Assets repo unchanged from v1.1.
- Code: the "v171 poem layout" script (`stack()`) and the first post-view style block in src/layouts/Theme.astro.
- `kpoem-tight` on a verse gives single line spacing (used by "seven seconds of you").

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
