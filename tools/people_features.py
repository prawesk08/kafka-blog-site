"""Longer features for the people pages (authors, directors, creators, artists).
Each entry is optional; a person without one keeps the short page.

  sections  [(heading, [paragraph, ...])]   the story, a few short paragraphs
  quotes    [(text, source[, url])]          either public-domain book lines (before 1929), or short things the person
                                             said in interviews/speeches, linked to where it was reported; never lyrics
                                             or lines from copyrighted books/films
  said      [(text, who/source, url)]       what other people said about them
  timeline  [(year, text)]
  tidbits   [text]
  read      [(label, url)]                  further reading
"""
import html

A = lambda s: html.escape(s, quote=True)

FEATURES = {

'Fyodor Dostoevsky': dict(
  sections=[
    ('A doctor’s son in Moscow', [
      "Dostoevsky was born in 1821 in a hospital for the poor in Moscow, where his father worked as a doctor. He was trained as a military engineer in St Petersburg, hated it, and left to write. His first novel, Poor Folk (1846), made him famous almost overnight; the poet Nekrasov ran to the critic Belinsky in the middle of the night to announce a new Gogol.",
    ]),
    ('The firing squad', [
      "In 1849 he was arrested for belonging to the Petrashevsky circle, a group of young men who read banned books and talked about reform. On 22 December the prisoners were led out to Semyonovsky Square, dressed in white shirts and tied to posts. At the last moment a messenger arrived: the Tsar had ‘pardoned’ them. The execution had been staged from the start.",
      "He spent four years in a prison camp in Omsk, in chains, then served as a soldier in Siberia. The only book allowed in the camp was the New Testament. Those years, and the epilepsy that began around then, run through everything he wrote afterwards.",
    ]),
    ('Debts, roulette and the great novels', [
      "Back in St Petersburg he ran magazines that failed, buried his first wife and his brother within months, and gambled away what money he had at the roulette tables of Germany. In 1866, to escape a ruinous contract, he dictated The Gambler in under a month to a young stenographer, Anna Snitkina. They married the next year. She took over his business, paid off the debts and became one of Russia’s first women publishers.",
      "The same years gave the world Crime and Punishment (1866), The Idiot (1869), Demons (1872) and, finally, The Brothers Karamazov (1880). He died in St Petersburg in February 1881; tens of thousands followed his coffin.",
    ]),
    ('Why he still matters', [
      "Dostoevsky wrote ideas the way other writers write characters: they argue, fall in love and commit murder. Notes from Underground (1864) is often called the first existentialist novel. Nietzsche said he was the only psychologist he had anything to learn from, and Freud wrote an essay on him. Constance Garnett’s translations, between 1912 and 1920, brought him to English readers.",
    ]),
  ],
  quotes=[
    ("Pain and suffering are always inevitable for a large intelligence and a deep heart.", 'Crime and Punishment (1866), tr. Constance Garnett'),
    ("Above all, don’t lie to yourself.", 'The Brothers Karamazov (1880), tr. Constance Garnett'),
    ("The awful thing is that beauty is mysterious as well as terrible. God and the devil are fighting there and the battlefield is the heart of man.", 'The Brothers Karamazov (1880), tr. Constance Garnett'),
    ("Man is a mystery. It must be solved, and if you spend your whole life solving it, don’t say you have wasted your time. I am working on this mystery because I want to be a human being.", 'letter to his brother Mikhail, 16 August 1839, aged 17; my translation from the Russian'),
    ("Life is a gift, life is happiness; every minute could be an age of happiness.", 'letter to his brother Mikhail, 22 December 1849, written hours after the mock execution; my translation from the Russian'),
  ],
  timeline=[
    ('1821', 'Born in Moscow, 11 November (new style).'),
    ('1846', 'Poor Folk, his first novel.'),
    ('1849', 'Arrested; mock execution on Semyonovsky Square.'),
    ('1850–54', 'Prison camp in Omsk, then army service in Siberia.'),
    ('1864', 'Notes from Underground.'),
    ('1866', 'Crime and Punishment; The Gambler, dictated to Anna Snitkina.'),
    ('1869', 'The Idiot.'),
    ('1872', 'Demons.'),
    ('1880', 'The Brothers Karamazov; his famous Pushkin speech in Moscow.'),
    ('1881', 'Dies in St Petersburg, 9 February.'),
  ],
  tidbits=[
    "His publisher’s contract said that if a new novel was not delivered by 1 November 1866, the publisher could print all his work for nine years without paying him. The Gambler arrived on time.",
    "Prince Myshkin in The Idiot has epilepsy, like Dostoevsky; the description of the seconds before a seizure is drawn from his own.",
    "Alyosha Karamazov is named after his son Alyosha, who died aged three in 1878.",
    "Raskolnikov’s name comes from raskol, the Russian word for a split or schism.",
    "He wrote much of his late work at night, with strong tea, and slept until the afternoon.",
  ],
  read=[('Wikipedia', 'https://en.wikipedia.org/wiki/Fyodor_Dostoevsky'), ('Free Garnett translations', 'https://www.gutenberg.org/ebooks/author/314'), ('Goodreads', 'https://www.goodreads.com/search?q=Fyodor+Dostoevsky')],
),

'Franz Kafka': dict(
  sections=[
    ('Prague, the shop and the father', [
      "Kafka was born in Prague in 1883, the eldest child of Hermann Kafka, a loud, self-made shopkeeper, and Julie Löwy. He was a German-speaking Jew in a Czech city ruled from Vienna, an outsider three times over. His father loomed over his whole life; in 1919 Kafka wrote him a hundred-page letter that he never delivered.",
    ]),
    ('Insurance by day, writing by night', [
      "He took a law degree in 1906 and from 1908 worked at the Workers’ Accident Insurance Institute, writing reports on accidents in factories and quarries. He was good at the job and was promoted many times. He wrote at night, often until dawn. In one sitting, the night of 22 September 1912, he wrote the story The Judgment, and later that year The Metamorphosis.",
      "He was engaged twice to Felice Bauer and broke it off twice. In 1917 he coughed up blood: tuberculosis. His last years were spent in sanatoriums and, briefly, in Berlin with Dora Diamant, the one partner he lived with. He died near Vienna on 3 June 1924, aged 40, correcting the proofs of A Hunger Artist.",
    ]),
    ('The friend who would not burn the papers', [
      "Kafka asked his friend Max Brod to burn everything unpublished, unread. Brod refused. He published The Trial (1925), The Castle (1926) and Amerika (1927), and carried the papers out of Prague on one of the last trains before the Nazis arrived in 1939. Kafka’s three sisters were later killed in the Holocaust.",
      "Within a few decades ‘Kafkaesque’ had entered English for a world of faceless offices, endless rules and guilt without a crime.",
    ]),
  ],
  quotes=[
    ("When Gregor Samsa woke one morning from troubled dreams, he found himself changed in his bed into a monstrous vermin.", 'The Metamorphosis (1915), opening line; my translation from the German'),
    ("Someone must have slandered Josef K., for without having done anything wrong he was arrested one morning.", 'The Trial (1925), opening line; my translation from the German'),
    ("A book must be the axe for the frozen sea inside us.", 'letter to his friend Oskar Pollak, 27 January 1904; my translation from the German'),
    ("Germany has declared war on Russia. — Swimming school in the afternoon.", 'his diary, 2 August 1914, the whole entry; my translation from the German'),
    ("A cage went in search of a bird.", 'one of the aphorisms he wrote at Zürau, 1917–18; my translation from the German'),
  ],
  timeline=[
    ('1883', 'Born in Prague, 3 July.'),
    ('1906', 'Doctorate in law.'),
    ('1908', 'Joins the Workers’ Accident Insurance Institute, where he stays until 1922.'),
    ('1912', 'Writes The Judgment in one night; meets Felice Bauer; writes The Metamorphosis.'),
    ('1915', 'The Metamorphosis is published.'),
    ('1917', 'Tuberculosis diagnosed.'),
    ('1919', 'Letter to His Father, never sent.'),
    ('1924', 'Dies at Kierling, near Vienna, 3 June.'),
    ('1925–27', 'Brod publishes The Trial, The Castle and Amerika.'),
  ],
  tidbits=[
    "When The Metamorphosis was published he wrote to his publisher asking that the insect not be drawn on the cover. It wasn’t; the cover shows a man covering his face at a door.",
    "Max Brod remembered that when Kafka read the first chapter of The Trial to friends, everyone laughed, Kafka most of all, so much that at times he couldn’t go on.",
    "He was a vegetarian and a follower of ‘Fletcherism’, chewing every bite many times.",
    "He published only a handful of thin books in his lifetime; most of what we read today he wanted destroyed.",
    "After a long court case, his papers kept by Brod’s heirs went to the National Library of Israel in 2016.",
  ],
  read=[('Wikipedia', 'https://en.wikipedia.org/wiki/Franz_Kafka'), ('Goodreads', 'https://www.goodreads.com/search?q=Franz+Kafka')],
),

'Parijat': dict(
  said=[
    ("Parijat is the first poetess of my era.", 'Shankar Lamichhane, as remembered by Kamala Sarup', 'https://www.scoop.co.nz/stories/WO0809/S00358/remembering-a-nepali-woman-writer-parijat.htm'),
    ("The future also belongs to Parijat.", 'Shankar Lamichhane, in his preface to शिरीषको फूल (1965), as quoted in The Record', 'https://www.recordnepal.com/shankar-lamichhane-on-sex-struggle-and-literature'),
    ("That novel is a substantial accomplishment in Nepali literature. As for the preface – a grand accomplishment deserves a grand preface.", 'Shankar Lamichhane, interview with Uttam Kunwar, 1966', 'https://www.recordnepal.com/shankar-lamichhane-on-sex-struggle-and-literature'),
    ("No. Parijat and I work in entirely different ways.", 'Shankar Lamichhane, asked if he and Parijat wrote alike, 1966', 'https://www.recordnepal.com/shankar-lamichhane-on-sex-struggle-and-literature'),
  ],
  quotes=[
    ("To create literature is not my interest but my compulsion. When time disturbs my peace, only then does my pen move.", 'speaking to Kamala Sarup, “Love, Literature and Parijat”, Scoop', 'https://www.scoop.co.nz/stories/HL0504/S00048.htm'),
    ("The duty of a literature is not to create a hero. The work of a literature is to pick up and present heroes.", 'same conversation', 'https://www.scoop.co.nz/stories/HL0504/S00048.htm'),
    ("I am more of a literary person; philosophy is just a subject of interest but literature is my life.", 'interview with Uttam Kunwar, 1963, The Record', 'https://recordnepal.com/i-dont-have-faith-in-this-thing-called-god-conversation-with-parijat-from-1963'),
    ("Life is worthless, but it can’t be ignored.", 'same interview, 1963', 'https://recordnepal.com/i-dont-have-faith-in-this-thing-called-god-conversation-with-parijat-from-1963'),
    ("I also tend to consider that work as a product of my juvenile years.", 'on शिरीषको फूल, years later, in “Peerless Parijat”, Sahityapost', 'https://english.sahityapost.com/peerless-parijat/'),
    ("I should say Sirishko Phool somehow brought me great laurels, whether I deserved them or not.", 'same conversation, Sahityapost', 'https://english.sahityapost.com/peerless-parijat/'),
    ("The result is, women have been both goddesses and slaves, matriarchs and chattels, at the same time!", 'on how Nepali society treats women, same conversation, Sahityapost', 'https://english.sahityapost.com/peerless-parijat/'),
  ],
  sections=[
    ('Darjeeling', [
      "Bishnu Kumari Waiba was born in 1937 in a tea garden near Darjeeling, into a Tamang family. The lamas gave her the name Chheku Dolma. Her mother died when she was small, and she grew up with her father, a doctor who read Marx, Engels and Gandhi and did not believe in God, and with her grandparents.",
    ]),
    ('A flower that is never offered', [
      "She moved to Kathmandu in the 1950s, studied at Padma Kanya College, and in 1959 her first poem appeared in the magazine Dharti. She chose the name Parijat after the night-flowering jasmine, a flower that falls on its own and is never plucked to offer to the gods.",
      "At 26 she became paralysed by a crippling illness, and for most of her life she could hardly leave her bed. Her younger sister Sukanya looked after her. She never married. She lived by her pen, in a small rented room that became a meeting place for young writers.",
    ]),
    ('शिरीषको फूल', [
      "Her first novel, Shirish ko Phool (1965), is the story of Suyogbir, a retired soldier, and Sakambari, a woman who sees through him. It is bleak, strange and unlike the social realism around it. It won the Madan Puraskar, and Parijat became the first woman to win it. Translated by Tanka Vilas Varya as Blue Mimosa, it is one of the few Nepali novels widely read in English.",
      "She went on to write ten novels, poems and stories. In later life she moved to the left, wrote about prisoners and the poor, and helped set up the Prisoners’ Assistance Mission. She died in Kathmandu in 1993.",
    ]),
  ],
  timeline=[
    ('1937', 'Born near Darjeeling.'),
    ('1959', 'First poem published in Dharti.'),
    ('1963', 'Paralysed at 26; her sister Sukanya becomes her carer.'),
    ('1965', 'शिरीषको फूल; wins the Madan Puraskar, the first woman to do so.'),
    ('1993', 'Dies in Kathmandu.'),
  ],
  tidbits=[
    "Waiba is a Tamang clan name; she wrote under one name, was born with another and was blessed with a third.",
    "The writer Shankar Lamichhane called her the first poet of his era.",
    "Blue Mimosa has been taught at the University of Maryland.",
    "Parijat Smriti Kendra in Kathmandu keeps her memory and gives an award in her name.",
  ],
  read=[('Wikipedia', 'https://en.wikipedia.org/wiki/Parijat_(writer)'), ('Goodreads', 'https://www.goodreads.com/search?q=Parijat')],
),

'Laxmi Prasad Devkota': dict(
  said=[
    ("Devkota was born three times into literature: first with Muna Madan, second with Shakuntal and at last with Pagal. He will remain immortal.", 'Balkrishna Sama, playwright and his friend (English translation from a Tribhuvan University thesis)', 'https://elibrary.tucl.edu.np/bitstreams/75b5ffdc-3322-4e9a-b430-8463b04c7d79/download'),
    ("Devkota was greater than all his works; it will be unjust to bind his unparalleled personality within the limits of his works.", 'Balkrishna Sama, as quoted in The Gorkha Times', 'https://web.archive.org/web/20250126051630/https://thegorkhatimes.com/2020/11/15/memorable-aspects-of-poet-laxmi-prasad-devkota/'),
    ("The mysterious fluency of Laxmi Prasad Devkota, who I think is incomparable to anyone I have ever met.", 'Madhav Prasad Ghimire, who worked beside him, 1963', 'https://www.recordnepal.com/a-writer-should-not-be-confined-by-style-or-theory-madhav-prasad-ghimire'),
    ("To say that Devkota is Nepal’s equivalent of Pant, Prasad, and Nirala is no exaggeration.", 'Rahul Sankrityayan, Hindi writer and scholar, 1953', 'https://english.nepalnews.com/s/explainers/everything-you-need-to-know-about-laxmi-prasad-devkota/'),
    ("Devkota’s poems, Ambar’s songs, Bhupi’s satires, Gothale’s stories, a couple of Bijaya’s plays and Rimal’s prose.", 'Shankar Lamichhane, asked in 1966 what was best in Nepali literature', 'https://www.recordnepal.com/shankar-lamichhane-on-sex-struggle-and-literature'),
  ],
  quotes=[
    ("I have poor handwriting. I need someone to fairly copy whatever I write before I send it for publication.", 'to the young Baishnav, who became his scribe, as told in “The Mahakavi’s scribe”, The Kathmandu Post', 'https://kathmandupost.com/miscellaneous/2019/01/12/the-mahakavis-scribe'),
    ("You have been of great help to me, Shyam. But I could never do anything for you. Now it’s my turn to return the favour.", 'to Shyam Das Baishnav, as Baishnav remembers it, The Kathmandu Post', 'https://kathmandupost.com/miscellaneous/2019/01/12/the-mahakavis-scribe'),
    ("Writers must work more fruitfully to lead people toward higher values and broader horizons.", 'speech at the Afro-Asian Writers’ Conference in Tashkent, as quoted by Nepal News', 'https://english.nepalnews.com/s/explainers/everything-you-need-to-know-about-laxmi-prasad-devkota/'),
    ("A Nepali is one who smiles and rises again from danger, who shoulders the burden of the world with courage and cheer.", 'from one of his speeches, as quoted by Nepal News', 'https://english.nepalnews.com/s/explainers/everything-you-need-to-know-about-laxmi-prasad-devkota/'),
    ("Even if all my other works perish, save Muna Madan.", 'his last wish in 1959, as his family and friends remembered it (in their words, not a recording)', 'https://en.wikipedia.org/wiki/Muna_Madan'),
  ],
  sections=[
    ('Born on Laxmi Puja', [
      "Devkota was born in Dhobidhara, Kathmandu, in November 1909, on the night of Laxmi Puja, and was named after the goddess. His father, Til Madhav Devkota, was a Sanskrit scholar. He studied at Durbar High School and Tri-Chandra College, then took a law degree, and supported his family for years by giving private tuition.",
    ]),
    ('मुनामदन', [
      "In 1936 he wrote Muna Madan in the jhyaure metre of Nepali folk songs, not the Sanskrit metres poets were expected to use. It tells of Madan, who leaves his wife Muna to trade in Lhasa and comes home to find her dead. Ordinary people could sing it, and they did. It is still the best-selling book in the Nepali language.",
    ]),
    ('The ‘mad’ poet', [
      "Grief, money trouble and overwork broke him in his late twenties. In 1939 his family sent him to the mental hospital in Ranchi for five months. Out of it came Pagal (The Lunatic), a poem that turns the label back on the sane.",
      "He wrote astonishingly fast. Shakuntal (1945), the first great epic in Nepali, took three months; Sulochana, ten days; Kunjini, it is said, a single day. He wrote in English too, and essays that changed Nepali prose.",
    ]),
    ('Exile, the ministry and the ghat', [
      "Under the Rana regime he left for Banaras, where he edited the opposition paper Yugvani. He later returned to Kathmandu, and in 1957 he served for a year as Minister of Education. A lifelong chain smoker, he was diagnosed with cancer and died on 14 September 1959 at Aryaghat, beside the Bagmati at Pashupatinath. He asked that if all his work were lost, Muna Madan be saved.",
    ]),
  ],
  timeline=[
    ('1909', 'Born in Dhobidhara, Kathmandu.'),
    ('1936', 'मुनामदन.'),
    ('1939', 'Five months in the mental hospital at Ranchi; writes पागल.'),
    ('1945', 'शाकुन्तल, the first Nepali mahakavya.'),
    ('1947–49', 'In Banaras; edits Yugvani against the Ranas.'),
    ('1957–58', 'Minister of Education.'),
    ('1959', 'Dies at Aryaghat, Pashupatinath, 14 September.'),
  ],
  tidbits=[
    "A psychiatrist at Ranchi is said to have called him a ‘geographical mistake’: a genius born in the wrong country.",
    "He is simply called महाकवि, the great poet.",
    "The 2003 film of Muna Madan was Nepal’s submission to the Academy Awards.",
    "He wrote in Nepali, Sanskrit-style and folk metres, free verse and English, sometimes in the same year.",
  ],
  read=[('Wikipedia', 'https://en.wikipedia.org/wiki/Laxmi_Prasad_Devkota'), ('Goodreads', 'https://www.goodreads.com/search?q=Laxmi+Prasad+Devkota')],
),

'Shankar Lamichhane': dict(
  sections=[
    ('Banaras and back', [
      "Shankar Lamichhane was born in Jaisidewal, Kathmandu, on 17 March 1928. His family was poor, and his mother took him and his brother to Banaras, where his brother died soon after they arrived. She worked as a teacher there and raised him alone, and died about ten years later. He came back to Kathmandu and studied at Tri-Chandra College.",
    ]),
    ('The man in the shop', [
      "He made his living in business, not in literature, and some of his literary friends never forgave him for it. In a 1966 interview he listed what people said about him, ending with: he has started commercialising literature, sitting in that shop. His answer was that struggle was his life and literature his hobby.",
      "He wrote as if he were trying out everything Nepali prose had not done yet. When there were too few essays, he wrote essays. When his friend Ishwar Baral said there was no Nepali story in the future tense, he wrote one, म भोलि जन्मनेछु (I Will Be Born Tomorrow). He is credited with bringing stream-of-consciousness into Nepali writing, and with the first portrait essays.",
    ]),
    ('The onion', [
      "एब्स्ट्र्याक्ट चिन्तन: प्याज (1967) collects his essays. In the title essay an onion becomes a way of thinking: you peel layer after layer looking for a centre. The book won the Madan Puraskar for 2024 BS.",
    ]),
    ('Parijat and the preface', [
      "When Parijat finished शिरीषको फूल, Lamichhane wrote its long preface, which he called a kavyanyas, and helped bring the book into print with his own money. Critics still argue that the preface pulls the novel towards his own philosophy. He called that preface one of the pieces of his own he valued most.",
      "Near the end he stopped writing, after an anonymous accusation of plagiarism that he accepted and that critics still debate. He died in Kathmandu on 24 January 1976, aged 47. An essay prize in his name has been given since 2062 BS.",
    ]),
  ],
  quotes=[
    ("Struggle is my life, and literature? Literature is my hobby.", 'interview with Uttam Kunwar, 1966, The Record (tr. Niranjan Kunwar)', 'https://www.recordnepal.com/shankar-lamichhane-on-sex-struggle-and-literature'),
    ("If you ask me what the definition of a soul is, I will give you a one-word answer: literature!", 'same interview, 1966', 'https://www.recordnepal.com/shankar-lamichhane-on-sex-struggle-and-literature'),
    ("I am merely human whose greatest virtue comes from being flawed.", 'same interview, 1966', 'https://www.recordnepal.com/shankar-lamichhane-on-sex-struggle-and-literature'),
    ("One way of looking at it is this – I am merely patching the holes of Nepali literature.", 'same interview, 1966', 'https://www.recordnepal.com/shankar-lamichhane-on-sex-struggle-and-literature'),
    ("I haven’t taken even my own life seriously to this day.", 'same interview, 1966', 'https://www.recordnepal.com/shankar-lamichhane-on-sex-struggle-and-literature'),
  ],
  said=[
    ("Lamichhane is arguably the country’s most innovative writer.", 'The Himalayan Times, when his books were reprinted', 'https://thehimalayantimes.com/entertainment/rediscovering-our-gems'),
  ],
  timeline=[
    ('1928', 'Born in Jaisidewal, Kathmandu, 17 March.'),
    ('1930s–40s', 'Grows up in Banaras with his mother.'),
    ('1965', 'His preface to Parijat’s शिरीषको फूल.'),
    ('1966', 'Long interview with Uttam Kunwar: “struggle is my life”.'),
    ('1967', 'एब्स्ट्र्याक्ट चिन्तन: प्याज; Madan Puraskar.'),
    ('1970', 'गोधूलि संसार, essays.'),
    ('1976', 'Dies in Kathmandu, 24 January.'),
  ],
  tidbits=[
    "He wrote a story in the future tense only because a friend said Nepali literature didn’t have one.",
    "Asked in 1966 what was best in Nepali literature, he named Devkota’s poems, Ambar Gurung’s songs, Bhupi Sherchan’s satires, Gothale’s stories, Bijaya Malla’s plays and Gopal Prasad Rimal’s prose.",
    "His other books include the stories of गौंथलीको गुँड and the essays of गोधूलि संसार and बिम्ब प्रतिबिम्ब.",
    "His first wife, Ratna Rai, was from Darjeeling, like Parijat.",
    "The first Shankar Lamichhane Essay Prize went to Krishna Chandra Singh Pradhan in 2062 BS.",
  ],
  read=[('Wikipedia', 'https://en.wikipedia.org/wiki/Shankar_Lamichhane'), ('The 1966 interview (The Record)', 'https://www.recordnepal.com/shankar-lamichhane-on-sex-struggle-and-literature'), ('Goodreads', 'https://www.goodreads.com/book/show/13445123')],
),

'Stanley Kubrick': dict(
  quotes=[
    ("The very meaninglessness of life forces man to create his own meaning.", 'interview with Eric Norden, Playboy, September 1968', 'https://www.themarginalian.org/2012/07/26/stanley-kubrick-playboy-interview/'),
    ("However vast the darkness, we must supply our own light.", 'same interview, Playboy, 1968', 'https://www.themarginalian.org/2012/07/26/stanley-kubrick-playboy-interview/'),
    ("I suppose it comes down to a rather awesome awareness of mortality.", 'same interview, Playboy, 1968', 'https://www.themarginalian.org/2012/07/26/stanley-kubrick-playboy-interview/'),
    ("If the work is good, what you say about it is usually irrelevant.", 'interview with Tim Cahill, Rolling Stone, 1987', 'https://www.rollingstone.com/movies/movie-news/stanley-kubrick-the-rolling-stone-interview-50911/'),
    ("It’s not pro-war or anti-war. It’s just the way things are.", 'on Full Metal Jacket, 1987, as quoted by Cinephilia & Beyond', 'https://cinephiliabeyond.org/?p=39222'),
  ],
  sections=[
    ('A photographer from the Bronx', [
      "Kubrick was born in the Bronx in 1928, the son of a doctor. He was a poor student but a sharp chess player, and he hustled games in Washington Square Park for money. At 16 he sold a photograph to Look magazine and was soon on its staff. He taught himself film by watching everything at the Museum of Modern Art.",
    ]),
    ('From Hollywood to Hertfordshire', [
      "After small, self-funded films he made The Killing (1956) and Paths of Glory (1957), then took over Spartacus (1960) from another director and hated having no control. He moved to England to make Lolita (1962) and never really came back. From a manor house in Hertfordshire he made every film after that, building Vietnam, the Overlook Hotel and outer space within driving distance of home.",
    ]),
    ('Every film a different genre', [
      "Dr. Strangelove (1964) was a comedy about nuclear war. 2001: A Space Odyssey (1968), written with Arthur C. Clarke, changed science fiction. Then came A Clockwork Orange, the candle-lit Barry Lyndon, The Shining, Full Metal Jacket and Eyes Wide Shut. He was famous for dozens of takes and years of research. He died in March 1999, days after showing Eyes Wide Shut to the studio.",
    ]),
  ],
  timeline=[
    ('1928', 'Born in the Bronx, New York, 26 July.'),
    ('1945', 'Sells his first photo to Look magazine.'),
    ('1957', 'Paths of Glory.'),
    ('1962', 'Lolita, his first film made in England.'),
    ('1964', 'Dr. Strangelove.'),
    ('1968', '2001: A Space Odyssey.'),
    ('1971', 'A Clockwork Orange.'),
    ('1975', 'Barry Lyndon.'),
    ('1980', 'The Shining.'),
    ('1987', 'Full Metal Jacket.'),
    ('1999', 'Eyes Wide Shut; dies on 7 March.'),
  ],
  tidbits=[
    "2001 won him his only Oscar, for visual effects.",
    "For Barry Lyndon he used lenses made for NASA so that scenes could be lit by candles alone.",
    "Full Metal Jacket was shot in England: a derelict gasworks in east London became the ruined city of Huế.",
    "R. Lee Ermey was hired as an adviser, but he was a real Marine drill instructor and won the part of Sergeant Hartman; much of his abuse was his own.",
    "He pulled A Clockwork Orange from British cinemas in 1973; it was not shown there again until after his death.",
    "A.I., a project he worked on for years, was finished by Steven Spielberg in 2001.",
  ],
  read=[('Wikipedia', 'https://en.wikipedia.org/wiki/Stanley_Kubrick')],
),

'David Simon': dict(
  quotes=[
    ("It’s cynical about institutions, and about their capacity for serving the needs of the individual.", 'on The Wire, interview with Reason, 2004', 'https://reason.com/2004/10/01/david-simon-says-2/'),
    ("The city to me is the only possible vehicle we have to measure human achievement.", 'keynote at Observer Ideas, London, 2014', 'https://www.slate.com/blogs/browbeat/2014/10/24/david_simon_interview_show_me_a_hero_like_the_wire_is_about_the_city_and.html'),
    ("The Wire is not a story about the America, it’s about the America that got left behind.", 'Bill Moyers Journal, PBS, 2009', 'https://www.pbs.org/moyers/journal/04172009/transcript1.html'),
    ("Anything that is a stat can be cheated, right down to journalism.", 'same interview, PBS, 2009', 'https://www.pbs.org/moyers/journal/04172009/transcript1.html'),
    ("It’s a love letter to Baltimore.", 'on The Wire, same interview, PBS, 2009', 'https://www.pbs.org/moyers/journal/04172009/transcript1.html'),
  ],
  sections=[
    ('The police reporter', [
      "David Simon was born in Washington, D.C., in 1960 and grew up in the Maryland suburbs. From 1982 he covered crime for The Baltimore Sun. In 1988 he spent a whole year inside the Baltimore police homicide unit, and the book that came out of it, Homicide: A Year on the Killing Streets (1991), became the NBC series Homicide: Life on the Street.",
      "With Ed Burns, a former homicide detective turned schoolteacher, he then spent a year on a single drug corner in West Baltimore. That became The Corner, a book and then an HBO miniseries.",
    ]),
    ('The Wire', [
      "The Wire (2002–2008) looked like a police show and was really a portrait of an American city. Each season added a new piece: the drug trade, the port, city hall, the schools, the newspaper. Many of its actors were local, and some had lived the life on screen. It never won an Emmy, and it is now often named the greatest television series ever made.",
    ]),
    ('After Baltimore', [
      "He went on to make Treme, about New Orleans after Hurricane Katrina; Show Me a Hero, about public housing in Yonkers; The Deuce, about Times Square in the 1970s; and We Own This City, about a corrupt Baltimore police unit.",
    ]),
  ],
  timeline=[
    ('1960', 'Born in Washington, D.C.'),
    ('1982', 'Joins The Baltimore Sun as a police reporter.'),
    ('1991', 'Homicide: A Year on the Killing Streets.'),
    ('1997', 'The Corner, with Ed Burns.'),
    ('2002', 'The Wire begins on HBO; it runs five seasons, to 2008.'),
    ('2010', 'Treme; MacArthur Fellowship.'),
    ('2017', 'The Deuce.'),
    ('2022', 'We Own This City.'),
  ],
  tidbits=[
    "Several characters in The Wire were built from real Baltimore people; Omar Little drew on stick-up men Simon and Burns had known.",
    "Barack Obama said Omar was his favourite character.",
    "Crime writers George Pelecanos, Richard Price and Dennis Lehane all wrote episodes.",
    "The Corner won the Emmy for best miniseries in 2000.",
  ],
  read=[('Wikipedia', 'https://en.wikipedia.org/wiki/David_Simon')],
),

'Bob Dylan': dict(
  quotes=[
    ("Being awarded the Nobel Prize for Literature is something I never could have imagined or seen coming.", 'Nobel banquet speech, read for him in Stockholm, 10 December 2016', 'https://www.nobelprize.org/prizes/literature/2016/dylan/speech/'),
    ("Not once have I ever had the time to ask myself, ‘Are my songs literature?’", 'same speech', 'https://www.nobelprize.org/prizes/literature/2016/dylan/speech/'),
    ("Oh, I think of myself more as a song and dance man, y’know.", 'asked whether he was a singer or a poet, press conference in San Francisco, 3 December 1965', 'https://www.openculture.com/2022/01/bob-dylans-famous-televised-press-conference-after-he-went-electric-1965.html'),
    ("I don’t call myself a poet because I don’t like the word. I’m a trapeze artist.", 'interview with Nora Ephron and Susan Edmiston, 1965', 'https://www.interferenza.net/bcs/interw/65-aug.htm'),
    ("All I can do is be me, whoever that is.", 'Los Angeles Free Press, 1965', 'https://ultimateclassicrock.com/bob-dylan-quotes/'),
  ],
  sections=[
    ('Hibbing to Greenwich Village', [
      "Robert Zimmerman grew up in Hibbing, an iron-mining town in northern Minnesota, listening to blues and country on late-night radio. In January 1961 he arrived in New York, went to visit his hero Woody Guthrie in hospital, and started playing the folk clubs of Greenwich Village. Within a year Columbia Records had signed him.",
    ]),
    ('The voice of a generation, unwillingly', [
      "Blowin’ in the Wind and The Times They Are a-Changin’ made him the voice of the civil rights years; he sang at the March on Washington in 1963. He refused the role. At the Newport Folk Festival in 1965 he played with an electric band, and part of the crowd booed. That same summer Like a Rolling Stone, six minutes long, went to number two in America.",
      "After a motorcycle accident in 1966 he disappeared from the road and recorded quietly with the Band. He came back again and again in different shapes: country on Nashville Skyline, heartbreak on Blood on the Tracks, gospel at the end of the 1970s, and from 1988 the ‘Never Ending Tour’.",
    ]),
    ('The Nobel', [
      "In 2016 the Swedish Academy gave him the Nobel Prize in Literature ‘for having created new poetic expressions within the great American song tradition’. He did not go to Stockholm; Patti Smith sang one of his songs at the ceremony instead. He is still recording and touring in his eighties.",
    ]),
  ],
  timeline=[
    ('1941', 'Born in Duluth, Minnesota, 24 May.'),
    ('1961', 'Arrives in New York.'),
    ('1963', 'The Freewheelin’ Bob Dylan; the March on Washington.'),
    ('1965', 'Goes electric: Bringing It All Back Home, Highway 61 Revisited, Newport.'),
    ('1966', 'Blonde on Blonde; motorcycle accident.'),
    ('1975', 'Blood on the Tracks.'),
    ('1997', 'Time Out of Mind wins the Grammy for Album of the Year.'),
    ('2004', 'Chronicles: Volume One, his memoir.'),
    ('2016', 'Nobel Prize in Literature.'),
    ('2020', 'Rough and Rowdy Ways.'),
  ],
  tidbits=[
    "He also has an Oscar, for Things Have Changed from the film Wonder Boys (2000).",
    "Murder Most Foul, nearly 17 minutes long, was released in 2020.",
    "He is a painter and a welder too; his iron gates have been exhibited.",
    "In 2024 his early years were told in the film A Complete Unknown.",
    "Jimi Hendrix’s All Along the Watchtower is a Dylan song; Dylan later played it Hendrix’s way.",
  ],
  read=[('Wikipedia', 'https://en.wikipedia.org/wiki/Bob_Dylan'), ('Official site', 'https://www.bobdylan.com/')],
),

'Pink Floyd': dict(
  quotes=[
    ("He was the boy wonder.", 'David Gilmour on Syd Barrett, Rolling Stone', 'https://au.rollingstone.com/music/music-news/flashback-pink-floyds-journey-to-the-dark-side-1254'),
    ("He was a charming, ebullient, talented friend. And I miss him. But I’ve been missing him since 1968.", 'Roger Waters on Syd Barrett, The Big Interview with Dan Rather', 'https://electricherald.com/?p=1980'),
    ("For me, Wish You Were Here is the most satisfying album. I really love it.", 'David Gilmour, Guitar World, 1993', 'https://www.guitarworld.com/features/david-gilmour-shine-on-interview-1993'),
    ("If one could play the whole thing back all over again, we probably should have taken longer.", 'Nick Mason on The Dark Side of the Moon, Rolling Stone, 2025', 'https://americansongwriter.com/its-a-great-shame-pink-floyd-drummer-nick-masons-biggest-regret-about-the-dark-side-of-the-moon/'),
    ("Money eats up something inside you.", 'David Gilmour on what success did to the band, 2002', 'https://www.aol.com/articles/pink-floyd-member-insists-band-154238311.html'),
  ],
  sections=[
    ('Syd', [
      "Pink Floyd started in London in the mid-1960s with Syd Barrett, Roger Waters, Nick Mason and Richard Wright. Barrett named the band after two bluesmen, Pink Anderson and Floyd Council, and wrote most of their first album, The Piper at the Gates of Dawn (1967), recorded at Abbey Road while the Beatles were making Sgt. Pepper next door.",
      "Barrett’s mind was coming apart, helped along by LSD. In 1968 David Gilmour, his friend from Cambridge, joined, and soon Barrett was gone. His absence haunts the band’s best work.",
    ]),
    ('The long albums', [
      "With Waters writing the words, Pink Floyd turned albums into single pieces about time, money, madness and loss. The Dark Side of the Moon (1973) stayed on the American album chart for more than 900 weeks. Wish You Were Here (1975) was about Barrett, Animals (1977) about power, and The Wall (1979) about a rock star who walls himself off from the world.",
    ]),
    ('Breaking up, and up again', [
      "Waters left in 1985 and went to court to stop the others using the name. The case was settled in 1987, and Gilmour led the band on A Momentary Lapse of Reason and The Division Bell. The four played together one last time at Live 8 in London in 2005. Barrett died in 2006 and Wright in 2008.",
    ]),
  ],
  timeline=[
    ('1965', 'The band forms in London.'),
    ('1967', 'The Piper at the Gates of Dawn.'),
    ('1968', 'David Gilmour joins; Syd Barrett leaves.'),
    ('1973', 'The Dark Side of the Moon.'),
    ('1975', 'Wish You Were Here.'),
    ('1977', 'Animals.'),
    ('1979', 'The Wall; the film follows in 1982.'),
    ('1985', 'Roger Waters leaves.'),
    ('1994', 'The Division Bell.'),
    ('2005', 'Reunion at Live 8.'),
  ],
  tidbits=[
    "On 5 June 1975, while they were mixing Shine On You Crazy Diamond, a heavy, shaven-headed man walked into the studio. It took them a while to recognise Syd Barrett.",
    "For the Animals cover shoot a giant inflatable pig broke loose over Battersea Power Station and drifted into the flight path of Heathrow.",
    "The Wall’s film was directed by Alan Parker, with Bob Geldof as Pink.",
    "In 2022 Gilmour and Mason released Hey Hey Rise Up, with Ukrainian singer Andriy Khlyvnyuk, for Ukraine.",
    "The Dark Side of the Moon prism cover was designed by Storm Thorgerson and Aubrey Powell’s studio, Hipgnosis.",
  ],
  read=[('Wikipedia', 'https://en.wikipedia.org/wiki/Pink_Floyd'), ('Official site', 'https://www.pinkfloyd.com/')],
),
}


# more features live in tools/features/b*.py, each defining FEATURES = {...}
import glob as _g, importlib.util as _u, os as _os
for _f in sorted(_g.glob(_os.path.join(_os.path.dirname(_os.path.abspath(__file__)), 'features', 'b*.py'))):
    _sp = _u.spec_from_file_location(_os.path.basename(_f)[:-3], _f); _m = _u.module_from_spec(_sp); _sp.loader.exec_module(_m)
    FEATURES.update(_m.FEATURES)


def feature_parts(name, pron='his'):
    """(story_html, quotes_html, after_html): story goes after the lead, quotes after it,
    after_html (timeline, tidbits, further reading) after the shelf lists."""
    f = FEATURES.get(name)
    if not f: return '', '', ''
    story = ''.join(f'<h2>{A(h)}</h2>' + ''.join(f'<p>{A(p)}</p>' for p in ps) for h, ps in f.get('sections', []))
    q = f.get('quotes') or []
    quotes = (f'<h2>In {pron} own words</h2>' + ''.join(f'<blockquote class="kpg-quote">“{A(x[0])}”</blockquote><p class="kpg-meta">— ' + (f'<a href="{A(x[2])}" target="_blank" rel="noopener">{A(x[1])}</a>' if len(x) > 2 else A(x[1])) + '</p>' for x in q)) if q else ''
    sd = f.get('said') or []
    if sd:
        obj = {'his': 'him', 'her': 'her', 'their': 'them'}.get(pron, 'them')
        quotes += f'<h2>What others said about {obj}</h2>' + ''.join(f'<blockquote class="kpg-quote">“{A(x[0])}”</blockquote><p class="kpg-meta">— ' + (f'<a href="{A(x[2])}" target="_blank" rel="noopener">{A(x[1])}</a>' if len(x) > 2 else A(x[1])) + '</p>' for x in sd)
    after = ''
    if f.get('timeline'):
        after += '<h2>Year by year</h2><ul class="kpg-songs kpg-time">' + ''.join(f'<li><b>{A(y)}</b> — {A(t)}</li>' for y, t in f['timeline']) + '</ul>'
    if f.get('tidbits'):
        after += '<h2>Tidbits</h2><ul class="kpg-bits">' + ''.join(f'<li>{A(t)}</li>' for t in f['tidbits']) + '</ul>'
    if f.get('read'):
        after += '<p class="kpg-links">Read more: ' + ' '.join(f'<a href="{A(u)}" target="_blank" rel="noopener">{A(l)}</a>' for l, u in f['read']) + '</p>'
    return story, quotes, after
