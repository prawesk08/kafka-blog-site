"""Features: modern authors (batch 3). Their books are under copyright, so quotes are only things they said in
speeches and interviews, Nobel citations, or lines from public-domain originals in my own translation."""
WQ = lambda n: 'https://en.wikiquote.org/wiki/' + n
NOBEL = lambda y, s: f'https://www.nobelprize.org/prizes/literature/{y}/{s}/facts/'
FEATURES = {

'Aldous Huxley': dict(
  sections=[
    ('A family of scientists', [
      "Aldous Huxley was born in 1894 in Godalming, Surrey, grandson of T. H. Huxley, ‘Darwin’s bulldog’, and brother of the biologist Julian Huxley. An eye infection at sixteen left him nearly blind for a time and ended his hopes of becoming a doctor. He read with a magnifying glass, went to Oxford, and began as a satirist of clever, idle people.",
      "Brave New World (1932) imagines a future where people are grown in bottles, sorted into castes and kept happy with sex, shopping and a drug called soma. He moved to California in 1937, wrote for Hollywood, and later explored mysticism and psychedelics in The Doors of Perception (1954). He died in Los Angeles on 22 November 1963, the same day as President Kennedy and C. S. Lewis.",
    ]),
  ],
  timeline=[
    ('1894', 'Born in Godalming, 26 July.'),
    ('1911', 'Eye disease leaves him nearly blind.'),
    ('1932', 'Brave New World.'),
    ('1937', 'Moves to California.'),
    ('1954', 'The Doors of Perception.'),
    ('1963', 'Dies in Los Angeles, 22 November.'),
  ],
  tidbits=[
    "The Doors took their band name from The Doors of Perception.",
    "He taught French briefly at Eton; one of his pupils was Eric Blair, later George Orwell.",
    "He worked on the screenplay of the 1940 film of Pride and Prejudice.",
  ],
  read=[('Wikipedia', 'https://en.wikipedia.org/wiki/Aldous_Huxley')],
),

'Allen Ginsberg': dict(
  sections=[
    ('Howl', [
      "Allen Ginsberg was born in Newark, New Jersey, in 1926, son of a poet father and a mother who suffered from severe mental illness. At Columbia he met Jack Kerouac and William Burroughs, the core of what became the Beat Generation.",
      "On 7 October 1955, at the Six Gallery in San Francisco, he read Howl aloud for the first time while Kerouac passed round jugs of wine and shouted ‘Go!’. When City Lights published Howl and Other Poems in 1956, customs seized copies and the publisher, Lawrence Ferlinghetti, was tried for obscenity. The judge ruled the poem had ‘redeeming social importance’, and it became one of the most read poems of the century.",
      "He spent the rest of his life as a poet, Buddhist, anti-war campaigner and campaigner for gay rights, and died in New York in 1997.",
    ]),
  ],
  timeline=[
    ('1926', 'Born in Newark, 3 June.'),
    ('1955', 'First reading of Howl at the Six Gallery.'),
    ('1956', 'Howl and Other Poems.'),
    ('1957', 'Obscenity trial; the poem is cleared.'),
    ('1974', 'National Book Award for The Fall of America.'),
    ('1997', 'Dies in New York, 5 April.'),
  ],
  tidbits=[
    "He appears in the background of Bob Dylan’s Subterranean Homesick Blues film clip.",
    "He wrote Howl partly for Carl Solomon, whom he met in a psychiatric hospital.",
    "He coined the phrase ‘flower power’.",
  ],
  read=[('Wikipedia', 'https://en.wikipedia.org/wiki/Allen_Ginsberg')],
),

'Anaïs Nin': dict(
  sections=[
    ('The diarist', [
      "Anaïs Nin was born in 1903 in Neuilly-sur-Seine, near Paris, to a Cuban composer father who left the family when she was ten. On the boat to New York with her mother she began a diary, as a letter to the absent father, and kept it for the rest of her life, filling some 35,000 pages.",
      "In 1930s Paris she befriended Henry Miller and paid to publish his Tropic of Cancer. Her fiction sold little, but when the first volume of her edited diary came out in 1966 it made her famous, and a voice for women writing about their inner lives. She died in Los Angeles in 1977.",
    ]),
  ],
  timeline=[
    ('1903', 'Born in Neuilly-sur-Seine, 21 February.'),
    ('1914', 'Begins her diary.'),
    ('1931', 'Meets Henry Miller in Paris.'),
    ('1966', 'The Diary of Anaïs Nin, Volume 1.'),
    ('1977', 'Dies in Los Angeles, 14 January.'),
  ],
  tidbits=[
    "She wrote her first diary pages in French.",
    "Unexpurgated versions of the diaries, published after her death, changed the picture of her life.",
  ],
  read=[('Wikipedia', 'https://en.wikipedia.org/wiki/Anaïs_Nin')],
),

'Andy Weir': dict(
  sections=[
    ('From a blog to Mars', [
      "Andy Weir was born in California in 1972, the son of a particle physicist and an electrical engineer. He started programming for a national laboratory at fifteen and worked for years as a software engineer.",
      "He posted The Martian chapter by chapter on his website, checking the orbital mechanics himself, and when readers asked for an e-book he sold it on Amazon for 99 cents. It became a bestseller and a Ridley Scott film with Matt Damon. Project Hail Mary (2021), about a schoolteacher who wakes up alone on a spaceship and finds an unexpected friend, was another hit.",
    ]),
  ],
  timeline=[
    ('1972', 'Born in California, 16 June.'),
    ('2011', 'Self-publishes The Martian.'),
    ('2015', 'The Martian, the film.'),
    ('2017', 'Artemis.'),
    ('2021', 'Project Hail Mary.'),
  ],
  tidbits=[
    "He wrote his own software to calculate the spacecraft trajectories in The Martian.",
    "Project Hail Mary was filmed with Ryan Gosling.",
  ],
  read=[('Wikipedia', 'https://en.wikipedia.org/wiki/Andy_Weir')],
),

'Arundhati Roy': dict(
  sections=[
    ('Ayemenem', [
      "Arundhati Roy was born in Shillong in 1961 and grew up in Ayemenem, Kerala, with her mother Mary Roy, who later won a landmark case for Syrian Christian women’s right to inherit. She trained as an architect in Delhi and wrote screenplays.",
      "The God of Small Things (1997), the story of twins in Kerala and a forbidden love across caste, won the Booker Prize. She did not write another novel for twenty years, turning instead to essays against big dams, nuclear weapons, corporate power and the Indian state, which made her both celebrated and attacked. The Ministry of Utmost Happiness came in 2017.",
    ]),
  ],
  timeline=[
    ('1961', 'Born in Shillong, 24 November.'),
    ('1997', 'The God of Small Things; Booker Prize.'),
    ('1999', '‘The Greater Common Good’, against the Narmada dams.'),
    ('2017', 'The Ministry of Utmost Happiness.'),
  ],
  tidbits=[
    "She was the first Indian woman to win the Booker.",
    "She acted in and wrote the film In Which Annie Gives It Those Ones (1989).",
    "Her mother Mary Roy ran a well-known school in Kottayam.",
  ],
  read=[('Wikipedia', 'https://en.wikipedia.org/wiki/Arundhati_Roy')],
),

'Carl Sagan': dict(
  sections=[
    ('Brooklyn and the stars', [
      "Carl Sagan was born in Brooklyn in 1934 to a garment worker and his wife. As a child he asked a librarian for a book about stars and was handed one about Hollywood. He went on to become a planetary scientist at Cornell, worked on the Mariner, Viking and Voyager missions, and showed that Venus is a greenhouse hell.",
    ]),
    ('Cosmos', [
      "Cosmos (1980), the thirteen-part television series he wrote and presented with Ann Druyan and Steven Soter, was watched by hundreds of millions of people, and the book became a bestseller. He helped put the Golden Record on the Voyager spacecraft and persuaded NASA to turn Voyager 1 round for the ‘Pale Blue Dot’ photograph of Earth. The Demon-Haunted World (1995) is his defence of science as a candle in the dark. He died in December 1996, aged 62.",
    ]),
  ],
  quotes=[
    ("Extraordinary claims require extraordinary evidence.", 'Cosmos (1980), the line he made famous', WQ('Carl_Sagan')),
    ("This combustible mixture of ignorance and power, sooner or later, is going to blow up in our faces.", 'on a society built on science that few people understand, his last interview, with Charlie Rose, 27 May 1996', 'https://www.openculture.com/2025/04/carl-sagan-issues-a-chilling-warning-about-the-decline-of-scientific-thinking-in-america.html'),
  ],
  timeline=[
    ('1934', 'Born in Brooklyn, 9 November.'),
    ('1977', 'Voyager Golden Record.'),
    ('1978', 'Pulitzer Prize for The Dragons of Eden.'),
    ('1980', 'Cosmos.'),
    ('1990', 'Pale Blue Dot photograph.'),
    ('1995', 'The Demon-Haunted World.'),
    ('1996', 'Dies in Seattle, 20 December.'),
  ],
  tidbits=[
    "He wrote the novel Contact, filmed with Jodie Foster.",
    "Asteroid 2709 Sagan and the Mars Pathfinder landing site are named after him.",
    "He and Ann Druyan fell in love while choosing music for the Golden Record.",
  ],
  read=[('Wikipedia', 'https://en.wikipedia.org/wiki/Carl_Sagan')],
),

'Charles Bukowski': dict(
  sections=[
    ('The post office', [
      "Charles Bukowski was born in Andernach, Germany, in 1920 and taken to Los Angeles as a toddler. His father beat him; acne scarred his face; he found refuge in the public library. He drank, drifted and wrote, then gave up writing for ten years.",
      "For more than a decade he sorted mail for the US Post Office. In 1969 the publisher John Martin offered him $100 a month for life to quit and write. He did, and his first novel, Post Office, came out in 1971. His poems, in collections like Love Is a Dog from Hell (1977), are blunt, funny and tender about drinking, horses, women and loneliness. He died in San Pedro in 1994.",
    ]),
  ],
  timeline=[
    ('1920', 'Born in Andernach, Germany, 16 August.'),
    ('1952', 'Starts at the US Post Office.'),
    ('1969', 'Quits to write full time.'),
    ('1971', 'Post Office.'),
    ('1977', 'Love Is a Dog from Hell.'),
    ('1994', 'Dies in San Pedro, 9 March.'),
  ],
  tidbits=[
    "His gravestone reads ‘Don’t Try’.",
    "Barfly (1987), with Mickey Rourke, is based on his life and script.",
    "Black Sparrow Press, founded to publish him, kept him in print for decades.",
  ],
  read=[('Wikipedia', 'https://en.wikipedia.org/wiki/Charles_Bukowski')],
),

'Chimamanda Ngozi Adichie': dict(
  sections=[
    ('Nsukka', [
      "Chimamanda Ngozi Adichie was born in Enugu in 1977 and grew up in Nsukka, in the house once lived in by Chinua Achebe, on the campus where her father was a professor of statistics. She studied medicine briefly, then left for the United States at nineteen.",
      "Purple Hibiscus (2003) is told by a fifteen-year-old girl under a violent, devout father. Half of a Yellow Sun (2006) is set in the Biafran war her family lived through. Americanah (2013) follows a young Nigerian woman discovering race in America. Her talks, The Danger of a Single Story and We Should All Be Feminists, made her one of the most watched speakers in the world.",
    ]),
  ],
  quotes=[
    ("The single story creates stereotypes, and the problem with stereotypes is not that they are untrue, but that they are incomplete.", 'The Danger of a Single Story, TED talk, 2009', 'https://www.ted.com/talks/chimamanda_ngozi_adichie_the_danger_of_a_single_story'),
    ("We teach girls to shrink themselves, to make themselves smaller.", 'We Should All Be Feminists, TEDx talk, 2012', 'https://www.ted.com/talks/chimamanda_ngozi_adichie_we_should_all_be_feminists'),
  ],
  timeline=[
    ('1977', 'Born in Enugu, 15 September.'),
    ('2003', 'Purple Hibiscus.'),
    ('2006', 'Half of a Yellow Sun.'),
    ('2009', 'The Danger of a Single Story.'),
    ('2013', 'Americanah.'),
  ],
  tidbits=[
    "Beyoncé sampled her feminism talk in ‘***Flawless’ (2013).",
    "Half of a Yellow Sun won the Orange Prize in 2007.",
    "She grew up in a house where Chinua Achebe had lived.",
  ],
  read=[('Wikipedia', 'https://en.wikipedia.org/wiki/Chimamanda_Ngozi_Adichie')],
),

'Dan Brown': dict(
  sections=[
    ('Codes and symbols', [
      "Dan Brown was born in Exeter, New Hampshire, in 1964, where his father taught maths at Phillips Exeter Academy and his mother was a church musician. He tried to make it as a songwriter and taught English before turning to thrillers.",
      "The Da Vinci Code (2003) sent Harvard symbologist Robert Langdon through the Louvre and across Europe after a secret about Jesus and Mary Magdalene. It sold over 80 million copies, angered the Catholic Church, drew historians’ objections and sent tourists to Rosslyn Chapel. Angels & Demons, Inferno and others followed.",
    ]),
  ],
  timeline=[
    ('1964', 'Born in Exeter, New Hampshire, 22 June.'),
    ('2000', 'Angels & Demons, the first Langdon book.'),
    ('2003', 'The Da Vinci Code.'),
    ('2006', 'The film, with Tom Hanks.'),
  ],
  tidbits=[
    "He grew up with puzzles and codes as family games.",
    "His wife Blythe, an art historian, helped with the research.",
  ],
  read=[('Wikipedia', 'https://en.wikipedia.org/wiki/Dan_Brown')],
),

'Eric H. Cline': dict(
  sections=[
    ('The archaeologist', [
      "Eric H. Cline is an American archaeologist and historian who teaches at George Washington University and has dug at Megiddo, the biblical Armageddon, and other sites in Israel and Greece.",
      "1177 B.C.: The Year Civilization Collapsed (2014) asks why the linked Bronze Age world of Egypt, the Hittites, Mycenae and Ugarit fell apart within a generation. His answer is not one cause but many at once: drought, earthquakes, famine, rebellions, the ‘Sea Peoples’ and the failure of trade, a ‘systems collapse’. A revised edition came out in 2021, and a sequel about what happened next, After 1177 B.C., in 2024.",
    ]),
  ],
  timeline=[
    ('2014', '1177 B.C.'),
    ('2021', 'Revised edition.'),
    ('2024', 'After 1177 B.C.: The Survival of Civilizations.'),
  ],
  tidbits=[
    "1177 BC is the year Ramesses III recorded fighting off the Sea Peoples.",
    "His history of Megiddo is called Digging Up Armageddon.",
  ],
  read=[('Wikipedia', 'https://en.wikipedia.org/wiki/Eric_H._Cline')],
),

'Han Kang': dict(
  sections=[
    ('Gwangju', [
      "Han Kang was born in Gwangju, South Korea, in 1970, the daughter of the novelist Han Seung-won. Her family moved to Seoul shortly before the 1980 Gwangju massacre, in which the army killed hundreds of protesters, and photographs of it seen in childhood stayed with her.",
      "The Vegetarian (2007) is about a woman who stops eating meat after a dream, and the violence her family turns on her. Deborah Smith’s translation won the International Booker in 2016. Human Acts returns to Gwangju, and We Do Not Part to the Jeju massacre. In 2024 she became the first Korean, and the first Asian woman, to win the Nobel Prize in Literature.",
    ]),
  ],
  said=[
    ("For her intense poetic prose that confronts historical traumas and exposes the fragility of human life.", 'the Nobel Prize citation, 2024', NOBEL(2024, 'kang')),
  ],
  timeline=[
    ('1970', 'Born in Gwangju, 27 November.'),
    ('1993', 'Debuts as a poet.'),
    ('2007', 'The Vegetarian.'),
    ('2014', 'Human Acts.'),
    ('2016', 'International Booker Prize.'),
    ('2024', 'Nobel Prize in Literature.'),
  ],
  tidbits=[
    "Her translator, Deborah Smith, had only started learning Korean six years earlier.",
    "She has a manuscript in the Future Library in Oslo, to be published in 2114.",
    "She did not hold a press conference after the Nobel, saying it was not the time for celebration with wars going on.",
  ],
  read=[('Wikipedia', 'https://en.wikipedia.org/wiki/Han_Kang')],
),

'Haruki Murakami': dict(
  sections=[
    ('The jazz bar', [
      "Haruki Murakami was born in Kyoto in 1949 and grew up in Kobe, reading Western novels and listening to jazz. He and his wife Yoko ran a jazz bar, Peter Cat, in Tokyo. In 1978, watching a baseball game, he decided he could write a novel, and began that night at his kitchen table.",
      "Hard-Boiled Wonderland and the End of the World (1985) runs two stories side by side, one a cyberpunk chase in Tokyo, the other a quiet walled town where a man reads old dreams from unicorn skulls. Norwegian Wood made him a star in Japan; The Wind-Up Bird Chronicle and Kafka on the Shore made him one of the most translated writers alive. He runs marathons and still keeps a huge record collection.",
    ]),
  ],
  quotes=[
    ("Between a high, solid wall and an egg that breaks against it, I will always stand on the side of the egg.", 'Jerusalem Prize speech, 2009', WQ('Haruki_Murakami')),
  ],
  timeline=[
    ('1949', 'Born in Kyoto, 12 January.'),
    ('1974', 'Opens the Peter Cat jazz bar.'),
    ('1979', 'Hear the Wind Sing.'),
    ('1985', 'Hard-Boiled Wonderland and the End of the World.'),
    ('1987', 'Norwegian Wood.'),
    ('2002', 'Kafka on the Shore.'),
  ],
  tidbits=[
    "The idea to write came to him at a baseball game, when a batter hit a double.",
    "His memoir about running is What I Talk About When I Talk About Running.",
    "Waseda University has a library devoted to him, partly to hold his records.",
  ],
  read=[('Wikipedia', 'https://en.wikipedia.org/wiki/Haruki_Murakami')],
),

'J. D. Salinger': dict(
  sections=[
    ('Holden', [
      "Jerome David Salinger was born in New York in 1919. In the Second World War he landed at Utah Beach on D-Day with chapters of a novel in his pack, fought through the Hürtgen Forest and was among the first soldiers into a liberated concentration camp.",
      "The Catcher in the Rye (1951), two days in New York with sixteen-year-old Holden Caulfield, who hates phonies, became the book of teenage alienation. Then fame drove him away. He moved to Cornish, New Hampshire, stopped publishing after 1965, refused interviews and photographs, and kept writing only for himself until he died in 2010.",
    ]),
  ],
  quotes=[
    ("There is a marvelous peace in not publishing.", 'telephone interview with The New York Times, 1974', WQ('J._D._Salinger')),
  ],
  timeline=[
    ('1919', 'Born in New York, 1 January.'),
    ('1944', 'Lands on Utah Beach, D-Day.'),
    ('1951', 'The Catcher in the Rye.'),
    ('1953', 'Moves to Cornish, New Hampshire; Nine Stories.'),
    ('1965', 'Last published story.'),
    ('2010', 'Dies in Cornish, 27 January.'),
  ],
  tidbits=[
    "He carried early chapters of Catcher with him through the war.",
    "He never allowed a film of Catcher.",
  ],
  read=[('Wikipedia', 'https://en.wikipedia.org/wiki/J._D._Salinger')],
),

'J. R. R. Tolkien': dict(
  sections=[
    ('The philologist', [
      "John Ronald Reuel Tolkien was born in 1892 in Bloemfontein, South Africa, and brought to England as a small child. His father and then his mother died, and a Catholic priest raised him. He fought at the Somme in 1916, where most of his closest friends were killed, and began inventing the languages and legends of Middle-earth in army notebooks.",
      "As a professor of Anglo-Saxon at Oxford he wrote on an exam script, one summer, ‘In a hole in the ground there lived a hobbit.’ The Hobbit (1937) led to a sequel that took twelve years: The Lord of the Rings, published in three volumes in 1954–55. He talked it through with C. S. Lewis and the Inklings in an Oxford pub. He died in 1973.",
    ]),
  ],
  quotes=[
    ("I am in fact a Hobbit (in all but size).", 'letter to Deborah Webster, 1958', WQ('J._R._R._Tolkien')),
  ],
  said=[
    ("This book is like lightning from a clear sky.", 'C. S. Lewis, reviewing The Fellowship of the Ring, 1954', WQ('J._R._R._Tolkien')),
  ],
  timeline=[
    ('1892', 'Born in Bloemfontein, 3 January.'),
    ('1916', 'Battle of the Somme.'),
    ('1925', 'Professor of Anglo-Saxon at Oxford.'),
    ('1937', 'The Hobbit.'),
    ('1954–55', 'The Lord of the Rings.'),
    ('1973', 'Dies in Bournemouth, 2 September.'),
  ],
  tidbits=[
    "He worked on the Oxford English Dictionary, on words beginning with W.",
    "His gravestone and his wife Edith’s carry the names Beren and Lúthien.",
    "Sindarin and Quenya, his Elvish languages, have full grammars.",
  ],
  read=[('Wikipedia', 'https://en.wikipedia.org/wiki/J._R._R._Tolkien')],
),

'Jack Kerouac': dict(
  sections=[
    ('Lowell to the road', [
      "Jean-Louis Lebris de Kerouac was born in Lowell, Massachusetts, in 1922 to French-Canadian parents and spoke French before English. A football scholarship took him to Columbia, where he met Allen Ginsberg and William Burroughs.",
      "Between 1947 and 1950 he crossed America again and again, often with Neal Cassady. In April 1951 he typed On the Road in about three weeks on a single roll of taped-together paper some 120 feet long. Publishers took six years to accept it. When it came out in 1957 it made him the face of the Beat Generation, a role he hated. The Dharma Bums (1958) follows his Buddhist mountain friendship with the poet Gary Snyder. He died in 1969, aged 47.",
    ]),
  ],
  said=[
    ("That’s not writing, that’s typing.", 'Truman Capote, on Kerouac, 1959', WQ('Truman_Capote')),
  ],
  timeline=[
    ('1922', 'Born in Lowell, 12 March.'),
    ('1951', 'Types the On the Road scroll.'),
    ('1957', 'On the Road.'),
    ('1958', 'The Dharma Bums.'),
    ('1969', 'Dies in St Petersburg, Florida, 21 October.'),
  ],
  tidbits=[
    "The original scroll sold at auction in 2001 for $2.43 million.",
    "He said ‘beat’ meant beatific, not beaten.",
    "He worked one summer as a fire lookout on Desolation Peak.",
  ],
  read=[('Wikipedia', 'https://en.wikipedia.org/wiki/Jack_Kerouac')],
),

'Jared Diamond': dict(
  sections=[
    ('Birds and history', [
      "Jared Diamond was born in Boston in 1937. He trained in physiology, studied the gall bladder, and spent decades on bird expeditions in New Guinea. A question from a New Guinean politician, Yali – why do white people have so much cargo and we so little? – started his best-known book.",
      "Guns, Germs, and Steel (1997) argues that geography, not race, explains why Eurasian societies conquered others: the plants and animals that could be domesticated, the east–west shape of continents, and the germs that came with farm animals. It won the Pulitzer Prize and was made into a National Geographic series in 2005. Collapse and The World Until Yesterday followed.",
    ]),
  ],
  timeline=[
    ('1937', 'Born in Boston, 10 September.'),
    ('1997', 'Guns, Germs, and Steel.'),
    ('1998', 'Pulitzer Prize.'),
    ('2005', 'Collapse; the TV series.'),
  ],
  tidbits=[
    "He speaks a dozen languages, including several from New Guinea.",
  ],
  read=[('Wikipedia', 'https://en.wikipedia.org/wiki/Jared_Diamond')],
),

'Jeffrey Archer': dict(
  sections=[
    ('Rise, fall, rise', [
      "Jeffrey Archer was born in London in 1940 and grew up in Weston-super-Mare. He became a Conservative MP at 29, lost almost everything in a fraudulent investment, and wrote his way out of debt with Not a Penny More, Not a Penny Less (1976). Kane and Abel made him one of the world’s bestselling authors.",
      "He became a life peer, then in 2001 was jailed for perjury and wrote prison diaries about it. The Clifton Chronicles (2011–2016), seven books following Harry Clifton from a Bristol dockyard family across a century, were his longest saga.",
    ]),
  ],
  timeline=[
    ('1940', 'Born in London, 15 April.'),
    ('1969', 'Elected MP for Louth.'),
    ('1976', 'Not a Penny More, Not a Penny Less.'),
    ('1979', 'Kane and Abel.'),
    ('2001', 'Jailed for perjury.'),
    ('2011–16', 'The Clifton Chronicles.'),
  ],
  tidbits=[
    "He writes every draft by hand, in two-hour blocks.",
    "He ran the 100 yards for Great Britain as a young man.",
  ],
  read=[('Wikipedia', 'https://en.wikipedia.org/wiki/Jeffrey_Archer')],
),

'Joseph E. Schwartzberg': dict(
  sections=[
    ('The atlas', [
      "Joseph E. Schwartzberg (1928–2018) was an American geographer at the University of Minnesota who spent much of his career on South Asia. He edited the Historical Atlas of South Asia (1978), a huge, carefully mapped history of the subcontinent from prehistory to the present, still a standard reference and now free online. He also wrote on South Asian maps for the History of Cartography and, in later life, campaigned for reforming the United Nations.",
    ]),
  ],
  timeline=[
    ('1928', 'Born.'),
    ('1978', 'A Historical Atlas of South Asia.'),
    ('2018', 'Dies.'),
  ],
  tidbits=[
    "The whole atlas is free to read online through the University of Chicago’s Digital South Asia Library.",
  ],
  read=[('The atlas online', 'https://dsal.uchicago.edu/reference/schwartzberg/'), ('Wikipedia', 'https://en.wikipedia.org/wiki/Joseph_E._Schwartzberg')],
),

'Kazuo Ishiguro': dict(
  sections=[
    ('Nagasaki to Guildford', [
      "Kazuo Ishiguro was born in Nagasaki in 1954 and moved to England at five when his father, an oceanographer, took a job there. He wanted to be a singer-songwriter and played guitar in folk clubs before studying creative writing at East Anglia.",
      "The Remains of the Day (1989), told by an English butler who has given his life to service and missed it, won the Booker Prize. Never Let Me Go (2005) follows friends from an English boarding school slowly realising what they were made for. In 2017 he won the Nobel Prize.",
    ]),
  ],
  said=[
    ("Who, in novels of great emotional force, has uncovered the abyss beneath our illusory sense of connection with the world.", 'the Nobel Prize citation, 2017', NOBEL(2017, 'ishiguro')),
  ],
  timeline=[
    ('1954', 'Born in Nagasaki, 8 November.'),
    ('1960', 'Moves to England.'),
    ('1989', 'The Remains of the Day; Booker Prize.'),
    ('2005', 'Never Let Me Go.'),
    ('2017', 'Nobel Prize in Literature.'),
    ('2021', 'Klara and the Sun.'),
  ],
  tidbits=[
    "He wrote The Remains of the Day in a four-week ‘crash’ of nonstop writing.",
    "He has written lyrics for the jazz singer Stacey Kent.",
  ],
  read=[('Wikipedia', 'https://en.wikipedia.org/wiki/Kazuo_Ishiguro')],
),

'Khaled Hosseini': dict(
  sections=[
    ('Kabul', [
      "Khaled Hosseini was born in Kabul in 1965, the son of a diplomat and a teacher. His family was in Paris when the Soviet invasion came, and they were given asylum in the United States. He trained as a doctor and practised medicine in California, writing in the early mornings.",
      "The Kite Runner (2003), about two boys in Kabul, a betrayal and a return, became a worldwide bestseller. A Thousand Splendid Suns (2007) followed, and he started a foundation to help Afghan refugees and became a UNHCR goodwill envoy.",
    ]),
  ],
  timeline=[
    ('1965', 'Born in Kabul, 4 March.'),
    ('1980', 'Family granted asylum in the US.'),
    ('2003', 'The Kite Runner.'),
    ('2007', 'A Thousand Splendid Suns.'),
    ('2013', 'And the Mountains Echoed.'),
  ],
  tidbits=[
    "He stopped practising medicine to write full time after The Kite Runner’s success.",
    "The Kite Runner film (2007) was shot largely in Kashgar, China.",
  ],
  read=[('Wikipedia', 'https://en.wikipedia.org/wiki/Khaled_Hosseini')],
),

'Milan Kundera': dict(
  sections=[
    ('Prague, 1968', [
      "Milan Kundera was born in Brno in 1929, the son of a pianist. He joined the Communist Party young, was expelled, rejoined, and taught film in Prague. His first novel, The Joke (1967), about a student ruined by a postcard joke, came out during the Prague Spring. After the Soviet invasion in 1968 his books were banned and he lost his job.",
      "In 1975 he moved to France and was stripped of Czech citizenship. The Unbearable Lightness of Being (1984), about a surgeon, his wife, his lover and a dog in and after 1968, made him world-famous. He began writing in French, gave almost no interviews, and died in Paris in 2023. Czechia gave him back his citizenship in 2019.",
    ]),
  ],
  timeline=[
    ('1929', 'Born in Brno, 1 April.'),
    ('1967', 'The Joke.'),
    ('1975', 'Moves to France.'),
    ('1984', 'The Unbearable Lightness of Being.'),
    ('1988', 'The film, with Daniel Day-Lewis.'),
    ('2023', 'Dies in Paris, 11 July.'),
  ],
  tidbits=[
    "He wanted his books read in his own French translations; he revised the earlier ones heavily.",
    "His library and archive went to the Moravian Library in Brno.",
  ],
  read=[('Wikipedia', 'https://en.wikipedia.org/wiki/Milan_Kundera')],
),

'Muhammed Zafar Iqbal': dict(
  sections=[
    ('Scientist and storyteller', [
      "Muhammed Zafar Iqbal was born in Sylhet in 1952. His father, a police officer, was killed by the Pakistani army in 1971, during the Liberation War. He studied physics in Dhaka and at the University of Washington, worked at Caltech and Bell Communications Research, and came home to teach computer science at Shahjalal University in Sylhet.",
      "He is Bangladesh’s best-loved writer of science fiction and children’s books, and a campaigner for science and maths education. Amar Bondhu Rashed (My Friend Rashed, 1994) tells the 1971 war through the eyes of schoolboys and their brave new friend, and was made into a film in 2011.",
    ]),
  ],
  timeline=[
    ('1952', 'Born in Sylhet, 23 December.'),
    ('1971', 'His father is killed in the Liberation War.'),
    ('1994', 'Amar Bondhu Rashed.'),
    ('2011', 'The film of Amar Bondhu Rashed.'),
  ],
  tidbits=[
    "His elder brother was the writer and filmmaker Humayun Ahmed.",
    "He helped found Bangladesh’s maths olympiad movement.",
  ],
  read=[('Wikipedia', 'https://en.wikipedia.org/wiki/Muhammad_Zafar_Iqbal')],
),

'Ocean Vuong': dict(
  sections=[
    ('Letters to a mother', [
      "Ocean Vuong was born near Saigon in 1988 and spent his first year in a refugee camp in the Philippines before his family settled in Hartford, Connecticut. He did not learn to read until he was eleven. He went on to study at Brooklyn College and became a poet; Night Sky with Exit Wounds won the T. S. Eliot Prize in 2017.",
      "On Earth We’re Briefly Gorgeous (2019) is a novel in the form of a letter from a son to a mother who cannot read it, about war, work in nail salons, addiction, first love and language itself.",
    ]),
  ],
  timeline=[
    ('1988', 'Born near Saigon, 14 October.'),
    ('1990', 'Arrives in Hartford.'),
    ('2016', 'Night Sky with Exit Wounds.'),
    ('2019', 'On Earth We’re Briefly Gorgeous.'),
    ('2019', 'MacArthur Fellowship.'),
    ('2025', 'The Emperor of Gladness.'),
  ],
  tidbits=[
    "He teaches poetry at New York University.",
  ],
  read=[('Wikipedia', 'https://en.wikipedia.org/wiki/Ocean_Vuong')],
),

'Osamu Dazai': dict(
  sections=[
    ('The disqualified man', [
      "Osamu Dazai was the pen name of Shūji Tsushima, born in 1909 into a rich landowning family in Kanagi, Aomori, in the far north of Japan. He studied French literature in Tokyo, flirted with communism, drank heavily and was often ill. His life was marked by repeated suicide attempts, which he wrote into his fiction.",
      "The Setting Sun (1947) made him the voice of a defeated, disoriented post-war Japan. No Longer Human (1948), the notebooks of a man who feels he has never understood how to be human and hides behind clowning, was finished just before his death in June 1948, aged 38. It is one of the bestselling novels ever published in Japan.",
    ]),
  ],
  timeline=[
    ('1909', 'Born in Kanagi, Aomori, 19 June.'),
    ('1935', 'Shortlisted for the first Akutagawa Prize.'),
    ('1947', 'The Setting Sun.'),
    ('1948', 'No Longer Human; dies in Tokyo, June.'),
  ],
  tidbits=[
    "His family home in Kanagi, Shayōkan, is now a museum.",
    "His body was found on what would have been his 39th birthday.",
  ],
  read=[('Wikipedia', 'https://en.wikipedia.org/wiki/Osamu_Dazai')],
),

'Pablo Neruda': dict(
  sections=[
    ('Twenty love poems', [
      "Ricardo Eliécer Neftalí Reyes Basoalto was born in Parral, Chile, in 1904; his mother died two months later. He took the name Pablo Neruda as a teenager so that his father, who disliked poetry, would not find out. At nineteen he published Twenty Love Poems and a Song of Despair (1924), which became one of the bestselling books of poetry in Spanish.",
      "He served as a diplomat in Burma, Ceylon, Spain and Mexico, turned communist after the Spanish Civil War, was a senator, was forced into hiding and exile, and wrote the vast Canto General. He won the Nobel Prize in 1971. He died in Santiago twelve days after the 1973 coup.",
    ]),
  ],
  quotes=[
    ("Tonight I can write the saddest lines.", 'Poem 20, Twenty Love Poems and a Song of Despair (1924); my translation from the Spanish', WQ('Pablo_Neruda')),
    ("Love is so short, forgetting is so long.", 'Poem 20 (1924); my translation', WQ('Pablo_Neruda')),
    ("There is no insurmountable solitude.", 'Nobel lecture, 13 December 1971', 'https://www.nobelprize.org/prizes/literature/1971/neruda/lecture/'),
  ],
  said=[
    ("For a poetry that with the action of an elemental force brings alive a continent’s destiny and dreams.", 'the Nobel Prize citation, 1971', NOBEL(1971, 'neruda')),
  ],
  timeline=[
    ('1904', 'Born in Parral, 12 July.'),
    ('1924', 'Twenty Love Poems and a Song of Despair.'),
    ('1927–35', 'Consul in Rangoon, Colombo, Batavia, then Spain.'),
    ('1950', 'Canto General.'),
    ('1971', 'Nobel Prize in Literature.'),
    ('1973', 'Dies in Santiago, 23 September.'),
  ],
  tidbits=[
    "Gabriel García Márquez called him the greatest poet of the 20th century in any language.",
    "His three houses, in Santiago, Valparaíso and Isla Negra, are museums.",
    "The film Il Postino imagines his exile on an Italian island.",
  ],
  read=[('Wikipedia', 'https://en.wikipedia.org/wiki/Pablo_Neruda')],
),

'Paul Kalanithi': dict(
  sections=[
    ('The neurosurgeon', [
      "Paul Kalanithi was born in New York in 1977 to Indian Christian parents and grew up in Kingman, Arizona. He studied English literature and biology at Stanford and the history of medicine at Cambridge, because he wanted to understand what makes life meaningful, then trained as a neurosurgeon.",
      "In 2013, at 36 and close to finishing his training, he was diagnosed with stage IV lung cancer. He went back to operating, became a father, and wrote When Breath Becomes Air about facing his own death. He died in March 2015; his wife Lucy finished the book with an epilogue, and it was published in 2016.",
    ]),
  ],
  timeline=[
    ('1977', 'Born in New York, 1 April.'),
    ('2013', 'Diagnosed with lung cancer.'),
    ('2014', 'His daughter Cady is born.'),
    ('2015', 'Dies, 9 March.'),
    ('2016', 'When Breath Becomes Air.'),
  ],
  tidbits=[
    "He never smoked.",
    "His essay ‘How Long Have I Got Left?’ in The New York Times started the book.",
  ],
  read=[('Wikipedia', 'https://en.wikipedia.org/wiki/Paul_Kalanithi')],
),

'Paulo Coelho': dict(
  sections=[
    ('Rio', [
      "Paulo Coelho was born in Rio de Janeiro in 1947. As a rebellious teenager his parents had him committed to a psychiatric hospital three times, an experience he later turned into Veronika Decides to Die (1998). He wrote songs for the rock star Raul Seixas, was briefly arrested and tortured under the military dictatorship, and worked in the music business.",
      "In 1986 he walked the Camino de Santiago, and two years later wrote The Alchemist, which sold almost nothing at first and then became one of the bestselling books in history. He writes in Portuguese and has been translated into more than 80 languages.",
    ]),
  ],
  timeline=[
    ('1947', 'Born in Rio de Janeiro, 24 August.'),
    ('1986', 'Walks the Road to Santiago.'),
    ('1988', 'The Alchemist.'),
    ('1998', 'Veronika Decides to Die.'),
    ('2002', 'Elected to the Brazilian Academy of Letters.'),
  ],
  tidbits=[
    "His first publisher dropped The Alchemist after a print run of 900 copies.",
    "He has sometimes encouraged readers to pirate his books online.",
  ],
  read=[('Wikipedia', 'https://en.wikipedia.org/wiki/Paulo_Coelho')],
),

'Peter Frankopan': dict(
  sections=[
    ('The centre of the world', [
      "Peter Frankopan was born in London in 1971 into a family of Croatian descent. He is a historian of Byzantium and professor of global history at Oxford, and has translated the Alexiad of Anna Komnene.",
      "The Silk Roads (2015) turns the map round: instead of starting with Greece, Rome and western Europe, it puts the lands between the Mediterranean and China – Persia, Central Asia, the steppe – at the centre of world history, following religions, furs, slaves, silver and oil along the routes. It became a surprise international bestseller. The Earth Transformed (2023) does the same for climate.",
    ]),
  ],
  timeline=[
    ('1971', 'Born in London, 22 September.'),
    ('2012', 'The First Crusade: The Call from the East.'),
    ('2015', 'The Silk Roads.'),
    ('2018', 'The New Silk Roads.'),
    ('2023', 'The Earth Transformed.'),
  ],
  tidbits=[
    "He also runs a group of boutique hotels with his wife.",
    "The Silk Roads was a bestseller in China and across Central Asia.",
  ],
  read=[('Wikipedia', 'https://en.wikipedia.org/wiki/Peter_Frankopan')],
),

'Salman Rushdie': dict(
  sections=[
    ('Midnight’s child', [
      "Salman Rushdie was born in Bombay in 1947, two months before Indian independence, and sent to school at Rugby in England. He wrote advertising copy, including a famous cream-cake slogan, while working on novels.",
      "Midnight’s Children (1981) tells India’s history through Saleem Sinai, born at the stroke of midnight on 15 August 1947 with magical powers shared by every child born in that hour. It won the Booker and later the ‘Booker of Bookers’. In 1989 Iran’s Ayatollah Khomeini issued a fatwa calling for his death over The Satanic Verses, and he lived in hiding for years. In 2022 he was stabbed on stage in New York State and lost an eye; he wrote about it in Knife (2024).",
    ]),
  ],
  timeline=[
    ('1947', 'Born in Bombay, 19 June.'),
    ('1981', 'Midnight’s Children; Booker Prize.'),
    ('1989', 'The fatwa.'),
    ('1993', '‘Booker of Bookers’.'),
    ('2008', '‘Best of the Booker’.'),
    ('2022', 'Attacked at Chautauqua.'),
    ('2024', 'Knife.'),
  ],
  tidbits=[
    "He was knighted in 2007.",
    "Midnight’s Children won the Booker’s best-of prize twice, in 1993 and 2008.",
  ],
  read=[('Wikipedia', 'https://en.wikipedia.org/wiki/Salman_Rushdie')],
),

'Samuel Beckett': dict(
  sections=[
    ('Dublin, Paris', [
      "Samuel Beckett was born in Foxrock, near Dublin, in 1906 – on Good Friday, he liked to say. He was a fine cricketer, studied French and Italian at Trinity College, and moved to Paris, where he became an assistant to James Joyce.",
      "Murphy (1938), his first published novel, follows a young Irishman in London who ties himself naked to a rocking chair to free his mind. That January a pimp stabbed Beckett in a Paris street. In the war he joined the French Resistance and won the Croix de Guerre. After it, writing in French, he produced Waiting for Godot (1953), in which two tramps wait for someone who never comes, and changed the theatre. He won the Nobel Prize in 1969 and died in Paris in 1989.",
    ]),
  ],
  said=[
    ("For his writing, which – in new forms for the novel and drama – in the destitution of modern man acquires its elevation.", 'the Nobel Prize citation, 1969', NOBEL(1969, 'beckett')),
  ],
  timeline=[
    ('1906', 'Born in Foxrock, 13 April.'),
    ('1928', 'Paris; meets Joyce.'),
    ('1938', 'Murphy; stabbed in a Paris street.'),
    ('1942', 'Escapes the Gestapo with the Resistance.'),
    ('1953', 'Waiting for Godot opens in Paris.'),
    ('1969', 'Nobel Prize in Literature.'),
    ('1989', 'Dies in Paris, 22 December.'),
  ],
  tidbits=[
    "He is the only Nobel laureate in literature listed in Wisden for first-class cricket.",
    "He met the man who stabbed him and asked why; the man said he didn’t know.",
    "He gave away most of his Nobel prize money.",
  ],
  read=[('Wikipedia', 'https://en.wikipedia.org/wiki/Samuel_Beckett')],
),

'Sylvia Plath': dict(
  sections=[
    ('Boston and Smith', [
      "Sylvia Plath was born in Boston in 1932. Her father, a biology professor and expert on bees, died when she was eight. She was brilliant and driven at Smith College, won a guest editorship at Mademoiselle in New York in 1953, and that summer suffered a severe breakdown and was hospitalised.",
      "At Cambridge on a Fulbright she met the poet Ted Hughes and married him in 1956. The Bell Jar, a novel drawing on that 1953 summer, came out under a pseudonym in January 1963, a month before she died in London, aged 30. Ariel, the poems she wrote in her last months, made her one of the most read poets of the century, and her Collected Poems won the Pulitzer Prize in 1982.",
    ]),
  ],
  timeline=[
    ('1932', 'Born in Boston, 27 October.'),
    ('1953', 'Guest editor at Mademoiselle.'),
    ('1956', 'Marries Ted Hughes.'),
    ('1960', 'The Colossus.'),
    ('1963', 'The Bell Jar, as Victoria Lucas; dies in London, 11 February.'),
    ('1965', 'Ariel.'),
    ('1982', 'Posthumous Pulitzer Prize for poetry.'),
  ],
  tidbits=[
    "She was the first poet to win the Pulitzer Prize after death.",
    "The Bell Jar was not published under her own name in the US until 1971.",
  ],
  read=[('Wikipedia', 'https://en.wikipedia.org/wiki/Sylvia_Plath')],
),

'V. Gordon Childe': dict(
  sections=[
    ('The prehistorian', [
      "Vere Gordon Childe was born in Sydney in 1892, the son of a clergyman. A Marxist, he was blocked from academic jobs in Australia for his politics, went to Oxford and became the most influential archaeologist of his generation, professor at Edinburgh and later director of the Institute of Archaeology in London.",
      "He gave us the ideas of the ‘Neolithic Revolution’ and the ‘Urban Revolution’, and books like Man Makes Himself and What Happened in History. The Aryans (1926) studied the spread of Indo-European languages; he later disowned it after the Nazis twisted the word. He excavated Skara Brae in Orkney. He died in the Blue Mountains of Australia in 1957.",
    ]),
  ],
  timeline=[
    ('1892', 'Born in Sydney, 14 April.'),
    ('1926', 'The Aryans.'),
    ('1927', 'Professor at Edinburgh.'),
    ('1928–30', 'Excavates Skara Brae.'),
    ('1936', 'Man Makes Himself.'),
    ('1957', 'Dies in the Blue Mountains, 19 October.'),
  ],
  tidbits=[
    "He coined the term ‘Neolithic Revolution’.",
  ],
  read=[('Wikipedia', 'https://en.wikipedia.org/wiki/V._Gordon_Childe')],
),

'Yuval Noah Harari': dict(
  sections=[
    ('A brief history', [
      "Yuval Noah Harari was born in Kiryat Ata, Israel, in 1976. He studied history at the Hebrew University and Oxford, wrote his doctorate on medieval military memoirs, and teaches at the Hebrew University in Jerusalem.",
      "Sapiens (2011) began as an introductory world history course. It tells the human story in three revolutions – cognitive, agricultural and scientific – and argues that what sets us apart is our ability to believe in shared fictions like money, nations and gods. Published in Hebrew first, it became a global bestseller in English in 2014. Homo Deus and 21 Lessons for the 21st Century followed.",
    ]),
  ],
  timeline=[
    ('1976', 'Born in Kiryat Ata, 24 February.'),
    ('2011', 'Sapiens in Hebrew.'),
    ('2014', 'Sapiens in English.'),
    ('2016', 'Homo Deus.'),
    ('2018', '21 Lessons for the 21st Century.'),
    ('2024', 'Nexus.'),
  ],
  tidbits=[
    "He meditates for two hours a day and goes on long silent retreats.",
    "There is a graphic-novel version of Sapiens.",
  ],
  read=[('Wikipedia', 'https://en.wikipedia.org/wiki/Yuval_Noah_Harari')],
),
}
