// Old URL -> current URL, 301. Copied from the 310 permanent redirects that were set in Blogger
// (Settings > Errors and redirects) before the move; the Worker does not see Blogger's table, so it lives here.
// Keys are matched after percent-decoding and with the trailing slash removed (see lookup()).
// Plain WordPress date paths whose slug matches a current post URL are already handled in worker/index.js.

const TO_KAVITA = [
  'poetry', 'english-poem', 'little-poems', 'love', 'muse', 'heartbreak', 'breakups', 'romance', 'romantic', 'nostalgia',
  'nepali-kabita', 'nepali-poetry', 'literature', 'nepali-literature', 'random-musing', 'rant', 'democracy', 'gen-z-protest',
  'gyanendra', 'hindu-nation', 'hindu-religion', 'hinduism', 'king', 'manusmriti', 'maoist', 'monarchy', 'nepal',
  'nepali-congress', 'nepali-culture', 'nepali-election', 'nepali-politics', 'nepali-royals', 'nepali-society', 'politics',
  'poverty', 'poverty-in-nepal', 'prachanda', 'rabi-lamichane', 'religion', 'republic', 'rural-nepal', 'social', 'kp-oli',
  'current', 'musing', 'love-poems',
  'poetry/page/2', 'poetry/page/3', 'muse/page/2', 'literature/page/2', 'random-musing/page/2', 'nepal/page/2',
  'कविता', 'नेपाली-कविता', 'मौनता', 'नेपाली-साहित्य', 'साहित्य', 'पारिजात', 'गगन-थापा', 'गणतन्त्र', 'गणेशमान-सिँह', 'चुनाव',
  'जनयुद्ध', 'नेपाल/page/2', 'नेपाली-चुनाव', 'नेपाली-राजनीति', 'बाबुराम', 'माओवादी', 'राजतन्त्र', 'राजावादी', 'विपि-कोइराला',
  'सरकार', 'कान्तिवती-देवी-झा', 'मनु-मन्जुल', 'नेपाली-समाज',
].map((t) => '/tag/' + t);

const MAP = {
  // posts whose address changed (or that were merged into another post)
  '/2025/04/24/dnaday2025': '/2026/09/rosalind-franklin-the-dark-lady-of-dna.html',
  '/2025/04/24/ode-to-the-blue': '/2025/04/blue-ode-to-you_3.html',
  '/2025/12/01/endogamy': '/2026/10/cousin-marriage-genetic-disease-tutankhamun-habsburgs.html',
  '/2025/12/22/longcovid': '/2026/10/covid-19-long-covid-and-the-old-diseases-it-reawakens.html',
  '/2026/01/23/faith-before-hunger-civilization-zero-point': '/2026/11/faith-before-hunger-when-temples-gave-birth-to-villages-and-farming.html',
  '/2026/05/16/workofgiants': '/2026/11/story-of-roman-britannia-part-1-work-of-giants.html',
  '/2025/12/longcovid.html': '/2026/10/covid-19-long-covid-and-the-old-diseases-it-reawakens.html',
  '/2025/12/endogamy.html': '/2026/10/cousin-marriage-genetic-disease-tutankhamun-habsburgs.html',
  '/2026/01/faith-before-hunger-civilization-zero-point.html': '/2026/11/faith-before-hunger-when-temples-gave-birth-to-villages-and-farming.html',
  '/2025/04/dnaday2025.html': '/2026/09/rosalind-franklin-the-dark-lady-of-dna.html',
  '/2025/04/rosalind-franklin-ra-aru.html': '/2026/09/rosalind-franklin-nepali.html',
  '/2026/05/workofgiants.html': '/2026/11/story-of-roman-britannia-part-1-work-of-giants.html',
  // the 2025 English eel and lobster pieces were rewritten in November 2026; the old addresses lead to the new versions
  '/2025/11/eels.html': '/2026/11/the-mysterious-life-of-the-eel-guests-of-the-river-children-of-the-sea.html',
  '/2025/11/21/eels': '/2026/11/the-mysterious-life-of-the-eel-guests-of-the-river-children-of-the-sea.html',
  '/2025/12/lobsters.html': '/2026/11/lobsters-dont-age-they-die-of-exhaustion-the-trade-off-multicellular-life-makes-with-death.html',
  '/2025/12/02/lobsters': '/2026/11/lobsters-dont-age-they-die-of-exhaustion-the-trade-off-multicellular-life-makes-with-death.html',

  // old WordPress paths with a Nepali slug
  '/2023/02/22/सत्ताको-महाभारत-सञ्जयको': '/2023/02/sattako-mahabharat-hami-dhritarashtraharu.html',
  '/2024/10/08/आज-मेरो-जन्मदिन।': '/2024/10/aaja-mero-janmadin.html',
  '/2024/12/14/प्रस्न-सोध्यो-भनेर-पछी-ला': '/2024/12/prashna-sodhyo-bhanera.html',
  '/2025/03/04/धुवाँमा-चलेको-सहर': '/2025/03/dhuwanma-chaleko-sahar.html',
  '/2025/03/25/भवसनय': '/2025/03/bhavsunya.html',
  '/2025/03/31/ऊ-ध्रुव-म-परिक्रमा': '/2025/03/u-dhruva-ma-parikrama.html',
  '/2025/04/01/बहल': '/2025/04/ho-ma-bahula-hun.html',
  '/2025/04/05/ए-तिमि।': '/2025/04/e-timi.html',
  '/2025/04/13/देशभक्ति।': '/2025/04/deshbhakti.html',
  '/2025/04/24/रोजालिन्ड-फ्रयाङ्कलिन-र': '/2026/09/rosalind-franklin-nepali.html',
  '/2025/08/22/उसका-लागि-कविता।': '/2025/08/usaka-lagi-kabita.html',
  '/2026/09/27/मुसामा-क्यान्सर-जितियो-म': '/2026/09/musama-cancer-jitiyo-manisma-kahile.html',
  '/2026/09/27/रोजालिन्ड-फ्रांकलिन-डीए': '/2026/09/rosalind-franklin-nepali.html',
  '/2026/09/28/जिन-र-डीएनएले-कसरी-आफ्नो-प': '/2026/09/jin-ra-dna-pratilipi.html',
  '/2026/10/18/कोभिड-१९-संक्रमण-लङ-कोभिड': '/2026/10/covid-long-covid-purana-rog.html',
  '/2026/10/18/हात्तीलाई-मानिसझैँ-क्यान': '/2026/10/hatti-lai-cancer-kina-lagdaina.html',

  // old Blogger addresses of the Nepali-titled posts
  '/2026/10/_6.html': '/2026/10/covid-long-covid-purana-rog.html',
  '/2026/10/.html': '/2026/10/hatti-lai-cancer-kina-lagdaina.html',
  '/2026/09/_1.html': '/2026/09/jin-ra-dna-pratilipi.html',
  '/2026/09/_3.html': '/2026/09/musama-cancer-jitiyo-manisma-kahile.html',
  '/2026/09/_8.html': '/2026/09/rosalind-franklin-nepali.html',
  '/2025/08/.html': '/2025/08/usaka-lagi-kabita.html',
  '/2025/04/_0.html': '/2026/09/rosalind-franklin-nepali.html',
  '/2025/04/_1.html': '/2025/04/deshbhakti.html',
  '/2025/04/_8.html': '/2025/04/e-timi.html',
  '/2025/04/_9.html': '/2025/04/ho-ma-bahula-hun.html',
  '/2025/03/_1.html': '/2025/03/u-dhruva-ma-parikrama.html',
  '/2025/03/_5.html': '/2025/03/bhavsunya.html',
  '/2025/03/_7.html': '/2025/03/dhuwanma-chaleko-sahar.html',
  '/2024/12/.html': '/2024/12/prashna-sodhyo-bhanera.html',
  '/2024/10/.html': '/2024/10/aaja-mero-janmadin.html',
  '/2025/04/blog-post_04.html': '/2025/04/e-timi.html',
  '/2025/03/blog-post_31.html': '/2025/03/u-dhruva-ma-parikrama.html',
  '/2025/03/blog-post.html': '/2025/03/bhavsunya.html',
  '/2025/04/blog-post.html': '/2025/04/ho-ma-bahula-hun.html',
  '/2025/04/blog-post_13.html': '/2025/04/deshbhakti.html',
  '/2025/04/blog-post_24.html': '/2026/09/rosalind-franklin-nepali.html',
  '/2025/08/blog-post.html': '/2025/08/usaka-lagi-kabita.html',
  '/2026/09/blog-post.html': '/2026/09/rosalind-franklin-nepali.html',
  '/2026/09/blog-post_27.html': '/2026/09/musama-cancer-jitiyo-manisma-kahile.html',
  '/2026/09/blog-post_28.html': '/2026/09/jin-ra-dna-pratilipi.html',
  '/2026/10/blog-post.html': '/2026/10/hatti-lai-cancer-kina-lagdaina.html',
  '/2026/10/blog-post_18.html': '/2026/10/covid-long-covid-purana-rog.html',
  '/2026/11/blog-post.html': '/2026/11/thakthake-salamander-khutta-feri-palauchha.html',
  '/2025/03/7dhuwandhuwanma-chaleko-sahara-chaleko-sahar.html': '/2025/03/dhuwanma-chaleko-sahar.html',
  '/2025/03/7dhuwanma-chaleko-sahar.html': '/2025/03/dhuwanma-chaleko-sahar.html',
  '/2023/02/.html': '/2023/02/sattako-mahabharat-hami-dhritarashtraharu.html',
  '/2023/02/blog-post.html': '/2023/02/sattako-mahabharat-hami-dhritarashtraharu.html',
  '/p/poems-in-english.html': '/p/nepali-kavita.html',

  // WordPress categories, tags, author and home
  '/tag/science': '/p/science.html',
  '/tag/नेपाल': '/p/nepali-kavita.html',
  '/category/science': '/p/science.html',
  '/tag/biology': '/p/biology-and-cancer.html',
  '/tag/cancer': '/p/biology-and-cancer.html',
  '/tag/cancer-research': '/p/biology-and-cancer.html',
  '/tag/dna': '/p/biology-and-cancer.html',
  '/tag/genetics': '/p/biology-and-cancer.html',
  '/tag/molecular-biology': '/p/biology-and-cancer.html',
  '/tag/rosalind-franklin': '/2026/09/rosalind-franklin-the-dark-lady-of-dna.html',
  '/tag/francis-crick': '/2026/09/rosalind-franklin-the-dark-lady-of-dna.html',
  '/tag/wilkins': '/2026/09/rosalind-franklin-the-dark-lady-of-dna.html',
  '/tag/pancreatic-cancer': '/2026/01/pancreatic-cancer-breakthrough-spain-cnio-reality-check.html',
  '/tag/cnio-pancreatic-cancer-study': '/2026/01/pancreatic-cancer-breakthrough-spain-cnio-reality-check.html',
  '/tag/spain': '/2026/01/pancreatic-cancer-breakthrough-spain-cnio-reality-check.html',
  '/tag/barcelona': '/2026/01/pancreatic-cancer-breakthrough-spain-cnio-reality-check.html',
  '/category/history': '/p/history.html',
  '/tag/history': '/p/history.html',
  '/tag/human-history': '/p/history.html',
  '/tag/sumer': '/p/sumer.html',
  // WordPress tags Google still crawls that were not in Blogger's table (found in Search Console, Dec 2026)
  '/tag/babylon': '/p/sumer.html',
  '/tag/epstein-barr-virus': '/p/biology-and-cancer.html',
  '/tag/ur': '/p/sumer.html',
  '/tag/asyria': '/p/sumer.html',
  '/tag/euphretes': '/p/sumer.html',
  '/tag/neolithic-revolution': '/p/history.html',
  '/tag/milena': '/p/letters.html',
  '/tag/nepali': '/p/nepali-kavita.html',
  '/tag/poets': '/p/nepali-kavita.html',
  '/tag/rothko': '/p/nepali-kavita.html',
  '/tag/uruk': '/p/sumer.html',
  '/tag/akkad': '/p/sumer.html',
  '/tag/mesopotamia': '/p/sumer.html',
  '/tag/origin-of-civilization': '/p/sumer.html',
  '/tag/myths': '/p/sumer.html',
  '/tag/ur-nammu': '/p/sumer.html',
  '/tag/first-city': '/p/sumer.html',
  '/tag/human-civilization': '/p/sumer.html',
  '/tag/asyria': '/p/sumer.html',
  '/tag/invention-of-writing': '/2026/11/kushim-sukkalgir-first-names.html',
  '/category/letters': '/p/letters.html',
  '/tag/letters-to-milena': '/p/letters.html',
  '/category/stories': '/p/stories.html',
  '/tag/story': '/p/stories.html',
  '/tag/अन्तरे': '/2025/11/antarey.html',
  '/tag/अन्तरे-अन्तरी': '/2025/11/antarey.html',
  '/tag/photography': '/p/photos.html',
  '/tag/travel': '/p/photos.html',
  '/tag/new-york': '/p/photos.html',
  '/tag/new-yorker': '/p/photos.html',
  '/tag/city': '/p/photos.html',
  '/tag/prithivi-narayan-shah': '/2026/01/prithivi.html',
  '/tag/पृथिवीनारायण-शाह': '/2026/01/prithivi.html',
  '/tag/भिमसेन-थापा': '/2025/11/ranabahadur.html',
  '/tag/नालापानी': '/2025/11/ranabahadur.html',
  '/tag/मिनपचासको-जाडो': '/2026/02/coldnepal.html',
  '/tag/भुपी-शेरचन': '/2025/05/manusi.html',
  '/tag/blue': '/2025/04/blue-ode-to-you_3.html',
  '/tag/caste-system': '/2025/06/caste.html',
  '/category/poetry': '/p/nepali-kavita.html',
  '/category/english-poetry': '/p/nepali-kavita.html',
  '/category/nepali-poetry': '/p/nepali-kavita.html',
  '/category/nepali-poetry/page/2': '/p/nepali-kavita.html',
  '/category/nepali-literature': '/p/nepali-kavita.html',
  '/category/nepali-literature/page/2': '/p/nepali-kavita.html',
  '/category/musings': '/p/nepali-kavita.html',
  '/category/musings/page/2': '/p/nepali-kavita.html',
  '/category/monologues': '/p/nepali-kavita.html',
  '/category/ramblings': '/p/nepali-kavita.html',
  '/category/ramblings/page/2': '/p/nepali-kavita.html',
  // label pages sit under /search, which robots.txt keeps search engines out of, so these go to the home page instead
  '/category/english': '/',
  '/category/nepali': '/',
  '/category/articles': '/',
  '/author/kafkaintherun': '/',
  '/author/kafkaintherun/page/3': '/',
  '/home': '/',
  // old WordPress feed and sitemap addresses
  '/feed': '/feeds/posts/default?alt=rss',
  '/rss.xml': '/feeds/posts/default?alt=rss',
  '/atom.xml': '/feeds/posts/default',
  '/comments/feed': '/feeds/posts/default?alt=rss',
  '/wp-sitemap.xml': '/sitemap.xml',
  '/sitemap_index.xml': '/sitemap.xml',
  '/page/3': '/',
};
for (const t of TO_KAVITA) MAP[t] = '/p/nepali-kavita.html';

const norm = (p) => {
  try { p = decodeURIComponent(p); } catch { /* keep as is */ }
  return p.length > 1 ? p.replace(/\/+$/, '') : p;
};
const TABLE = new Map(Object.entries(MAP).map(([k, v]) => [norm(k), v]));

// path: the already-decoded request path. Returns the new path, or null.
// Patterns the table cannot list one by one: any WordPress author archive (Google still lists /author/naharchowck/)
// and the numbered home pages /page/2/, /page/3/ ... all go to the home page.
const PATTERNS = [
  [/^\/author\/[^/]+(?:\/page\/\d+)?$/, '/'],
  [/^\/page\/\d+$/, '/'],
  // WordPress day archives (/2025/10/01/) -> that month's archive
  [/^\/(\d{4})\/(\d{2})\/\d{2}$/, (m) => `/${m[1]}/${m[2]}/`],
  // any other old WordPress tag or category: the home page, rather than a dead end
  [/^\/(?:tag|category)\/[^/]+(?:\/page\/\d+)?$/, '/'],
  // and their old feeds (/tag/science/feed/): the site's feed
  [/^\/(?:tag|category)\/[^/]+\/feed$/, '/feeds/posts/default?alt=rss'],
];
export function lookup(path) {
  let k = norm(path);
  // old WordPress links with an e-mail address stuck on the end (/tag/science/name@example.com): look up the address
  // without it, and if that is a real page the Worker serves, send it there
  const mail = k.match(/^(.*)\/[^/@]+@[^/]+$/);
  if (mail) { const inner = lookup(mail[1] || '/'); return inner || mail[1] + '/'; }
  const hit = TABLE.get(k);
  if (hit) return hit;
  for (const [re, to] of PATTERNS) { const m = k.match(re); if (m) return typeof to === 'function' ? to(m) : to; }
  return null;
}
