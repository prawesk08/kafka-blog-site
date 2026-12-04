"""Features: television creators and presenters (batch 5)."""
WQ = lambda n: 'https://en.wikiquote.org/wiki/' + n
W = lambda n: 'https://en.wikipedia.org/wiki/' + n
FEATURES = {

'Aaron Sorkin': dict(
  sections=[
    ('Walk and talk', [
      "Aaron Sorkin was born in New York in 1961 and wanted to be an actor. While tending bar at a Broadway theatre he wrote A Few Good Men on cocktail napkins; it became a play and a Tom Cruise film. He went on to write The American President, then created television shows built on fast, witty, idealistic talk.",
      "The West Wing (1999–2006) follows the staff of a liberal president, Josiah Bartlet, through crises and policy fights, often in long walking conversations through corridors. Sorkin wrote almost every episode of the first four seasons himself. The Newsroom (2012–2014) applied the same idealism to a cable news show. He won an Oscar for The Social Network (2010).",
    ]),
  ],
  timeline=[
    ('1961', 'Born in New York, 9 June.'),
    ('1989', 'A Few Good Men on Broadway.'),
    ('1999', 'The West Wing begins.'),
    ('2010', 'The Social Network; Oscar for Best Adapted Screenplay.'),
    ('2012', 'The Newsroom.'),
  ],
  tidbits=[
    "The ‘walk and talk’ style was developed with director Thomas Schlamme.",
    "The West Wing won nine Emmys in its first season, a record at the time.",
  ],
  read=[('Wikipedia', W('Aaron_Sorkin'))],
),

'Achim von Borries': dict(
  sections=[
    ('Babylon Berlin', [
      "Achim von Borries is a German director and screenwriter, born in Munich in 1968, known for the film Love in Thoughts (2004). With Henk Handloegten and Tom Tykwer he created, wrote and directed Babylon Berlin (2017–), based on Volker Kutscher’s crime novels about inspector Gereon Rath in Weimar-era Berlin. The three split the directing of every episode between them. It was the most expensive non-English drama series ever made at its launch.",
    ]),
  ],
  timeline=[('1968', 'Born in Munich.'), ('2004', 'Love in Thoughts.'), ('2017', 'Babylon Berlin begins.')],
  tidbits=["Babylon Berlin was co-produced by the public broadcaster ARD and the pay-TV channel Sky, an unusual partnership."],
  read=[('Wikipedia', W('Babylon_Berlin'))],
),

'Henk Handloegten': dict(
  sections=[
    ('Babylon Berlin', [
      "Henk Handloegten is a German screenwriter and director, born in 1968, who first worked with Tom Tykwer on the script of Good Bye, Lenin! (2003). With Tykwer and Achim von Borries he created Babylon Berlin, adapting Volker Kutscher’s novels about 1920s Berlin – cabarets, gangsters, communists, the Black Reichswehr and the coming collapse – and directing a third of it.",
    ]),
  ],
  timeline=[('1968', 'Born.'), ('2003', 'Co-writes Good Bye, Lenin!'), ('2017', 'Babylon Berlin begins.')],
  tidbits=["The famous Moka Efti nightclub sequence, with the song Zu Asche, zu Staub, was built on a huge studio set in Babelsberg."],
  read=[('Wikipedia', W('Babylon_Berlin'))],
),

'Tom Tykwer': dict(
  sections=[
    ('Run, Lola, run', [
      "Tom Tykwer was born in Wuppertal in 1965 and worked as a cinema projectionist as a teenager. Run Lola Run (1998), with Franka Potente racing through Berlin to save her boyfriend in three different versions of twenty minutes, made him internationally famous. He also composes the music for his own films.",
      "He directed Perfume and, with the Wachowskis, Cloud Atlas, and co-created Babylon Berlin with Achim von Borries and Henk Handloegten, co-writing its electronic-cabaret score.",
    ]),
  ],
  timeline=[('1965', 'Born in Wuppertal, 23 May.'), ('1998', 'Run Lola Run.'), ('2006', 'Perfume.'), ('2012', 'Cloud Atlas.'), ('2017', 'Babylon Berlin begins.')],
  tidbits=["He co-founded the production company X Filme Creative Pool."],
  read=[('Wikipedia', W('Tom_Tykwer'))],
),

'Alastair Fothergill': dict(
  sections=[
    ('The natural history unit', [
      "Alastair Fothergill, born in 1960, joined the BBC Natural History Unit in the 1980s, worked with David Attenborough on The Trials of Life and became the unit’s head. He produced The Blue Planet (2001), the first full series about the life of the oceans, and Planet Earth (2006), the first wildlife series made in high definition, with aerial shots from a stabilised camera that changed how nature is filmed.",
      "He later co-founded Silverback Films and made Our Planet for Netflix.",
    ]),
  ],
  timeline=[('1960', 'Born.'), ('2001', 'The Blue Planet.'), ('2006', 'Planet Earth.'), ('2011', 'Frozen Planet.'), ('2019', 'Our Planet.')],
  tidbits=["Planet Earth’s snow leopard footage was the first of its kind filmed in the wild.", "He studied zoology at Durham University."],
  read=[('Wikipedia', W('Alastair_Fothergill'))],
),

'Michael Gunton': dict(
  sections=[
    ('Life and Planet Earth II', [
      "Michael (Mike) Gunton is a BBC natural history executive producer and the unit’s former creative director. He was executive producer of Life (2009), a ten-part series on the strategies animals and plants use to survive, and of Planet Earth II (2016), shot with lighter cameras, drones and stabilisers to get closer than ever. Its scene of a newly hatched iguana chased by racer snakes became one of the most watched clips in wildlife television.",
    ]),
  ],
  timeline=[('2009', 'Life.'), ('2016', 'Planet Earth II.')],
  tidbits=["The iguana-and-snakes scene was filmed on Fernandina Island in the Galápagos."],
  read=[('Wikipedia', W('Planet_Earth_II'))],
),

'Martha Holmes': dict(
  sections=[
    ('Underwater', [
      "Martha Holmes is a BBC natural history producer, marine biologist and presenter who worked on The Blue Planet and co-presented Sea Trek. She produced Life (2009) with Mike Gunton, the follow-up to Planet Earth that looked at how living things find food, escape predators and raise young.",
    ]),
  ],
  timeline=[('2001', 'Works on The Blue Planet.'), ('2009', 'Life.')],
  tidbits=["David Attenborough narrated the BBC version of Life; Oprah Winfrey narrated the US version."],
  read=[('Wikipedia', W('Life_(British_TV_series)'))],
),

'Amy Sherman-Palladino': dict(
  sections=[
    ('Fast talk', [
      "Amy Sherman-Palladino was born in Los Angeles in 1966, daughter of the comedian Don Sherman. She trained as a dancer, then wrote for Roseanne. Gilmore Girls (2000–2007), about a mother and daughter who talk faster than anyone on television, made her name; she always wears a hat.",
      "The Marvelous Mrs. Maisel (2017–2023), created with her husband Daniel Palladino, follows a 1950s Upper West Side housewife who discovers she is a brilliant stand-up comedian after her husband leaves her. It won the Emmy for Outstanding Comedy Series.",
    ]),
  ],
  timeline=[('1966', 'Born in Los Angeles, 17 January.'), ('2000', 'Gilmore Girls.'), ('2017', 'The Marvelous Mrs. Maisel.'), ('2018', 'Emmys for writing, directing and best comedy.')],
  tidbits=["She was the first woman to win Emmys for both writing and directing a comedy series in the same year."],
  read=[('Wikipedia', W('Amy_Sherman-Palladino'))],
),

'Ann Druyan': dict(
  sections=[
    ('Cosmos, twice', [
      "Ann Druyan was born in New York in 1949. She was creative director of NASA’s Voyager Golden Record, the gold-plated disc of Earth’s sounds and music sent into interstellar space in 1977, and while working on it fell in love with Carl Sagan. She co-wrote the original Cosmos (1980) with him, and they married in 1981.",
      "After Sagan’s death she spent years bringing Cosmos back. Cosmos: A Spacetime Odyssey (2014), presented by Neil deGrasse Tyson and produced with Seth MacFarlane and Brannon Braga, won a Peabody Award. A third series, Possible Worlds, followed in 2020.",
    ]),
  ],
  timeline=[('1949', 'Born in New York, 13 June.'), ('1977', 'Voyager Golden Record.'), ('1980', 'Co-writes Cosmos.'), ('2014', 'Cosmos: A Spacetime Odyssey.'), ('2020', 'Cosmos: Possible Worlds.')],
  tidbits=["Recordings of her brainwaves, made while she thought about love and life, are on the Golden Record."],
  read=[('Wikipedia', W('Ann_Druyan'))],
),

'Brannon Braga': dict(
  sections=[
    ('From Star Trek to the stars', [
      "Brannon Braga was born in Bozeman, Montana, in 1965 and joined Star Trek: The Next Generation as an intern, rising to write many of its best-known episodes and the film Star Trek: First Contact. He co-created Star Trek: Enterprise.",
      "He directed and executive-produced Cosmos: A Spacetime Odyssey (2014) with Ann Druyan and Seth MacFarlane, and later created The Orville with MacFarlane.",
    ]),
  ],
  timeline=[('1965', 'Born in Bozeman, 14 August.'), ('1996', 'Star Trek: First Contact.'), ('2014', 'Cosmos: A Spacetime Odyssey.')],
  tidbits=["He co-wrote ‘All Good Things…’, the finale of The Next Generation, which won a Hugo Award."],
  read=[('Wikipedia', W('Brannon_Braga'))],
),

'Seth MacFarlane': dict(
  sections=[
    ('The unlikely science patron', [
      "Seth MacFarlane was born in Kent, Connecticut, in 1973, created the animated comedy Family Guy at 25, and voices many of its characters. He is also a big-band singer and a lifelong science and Star Trek fan.",
      "He met Ann Druyan at a science event and put his money and network influence behind bringing Cosmos back: he was executive producer of Cosmos: A Spacetime Odyssey (2014) on Fox. He also paid for the Library of Congress to acquire Carl Sagan’s papers.",
    ]),
  ],
  timeline=[('1973', 'Born in Kent, Connecticut, 26 October.'), ('1999', 'Family Guy.'), ('2014', 'Cosmos: A Spacetime Odyssey.'), ('2017', 'The Orville.')],
  tidbits=["He was booked on one of the flights hijacked on 11 September 2001 and missed it by minutes."],
  read=[('Wikipedia', W('Seth_MacFarlane'))],
),

'Brad Wright': dict(
  sections=[
    ('Through the gate', [
      "Brad Wright, born in Toronto in 1961, is a Canadian writer-producer. With Jonathan Glassner he developed Stargate SG-1 (1997–2007) from the 1994 film: a US Air Force team, led by Richard Dean Anderson’s Jack O’Neill, travels through an alien ring to other planets. It ran ten seasons, then a record for an American science-fiction series. Wright went on to co-create Stargate Atlantis, Stargate Universe and Travelers.",
    ]),
  ],
  timeline=[('1961', 'Born in Toronto.'), ('1997', 'Stargate SG-1 begins.'), ('2004', 'Stargate Atlantis.'), ('2016', 'Travelers.')],
  tidbits=["SG-1 was filmed in Vancouver, and its alien worlds were mostly British Columbia forests."],
  read=[('Wikipedia', W('Brad_Wright'))],
),

'Jonathan Glassner': dict(
  sections=[
    ('Stargate', [
      "Jonathan Glassner is an American television writer and producer who worked on 21 Jump Street and The Outer Limits. With Brad Wright he co-created Stargate SG-1 (1997), turning a one-off film into a long-running series about exploring the galaxy through an ancient alien gate.",
    ]),
  ],
  timeline=[('1997', 'Stargate SG-1 begins.')],
  tidbits=["He left the show after its third season."],
  read=[('Wikipedia', W('Stargate_SG-1'))],
),

'Brett Morgen': dict(
  sections=[
    ('Jane', [
      "Brett Morgen, born in Los Angeles in 1968, is a documentary filmmaker known for working almost entirely from archive: The Kid Stays in the Picture, Kurt Cobain: Montage of Heck and Moonage Daydream about David Bowie.",
      "Jane (2017) is built from more than 100 hours of film shot in the 1960s by Hugo van Lawick at Gombe, found in the National Geographic archive, showing a young Jane Goodall among the chimpanzees, with a score by Philip Glass.",
    ]),
  ],
  timeline=[('1968', 'Born in Los Angeles.'), ('2015', 'Montage of Heck.'), ('2017', 'Jane.'), ('2022', 'Moonage Daydream.')],
  tidbits=["Hugo van Lawick, who shot the footage, later married Jane Goodall."],
  read=[('Wikipedia', W('Brett_Morgen'))],
),

'Brit Marling': dict(
  sections=[
    ('The OA', [
      "Brit Marling was born in Chicago in 1982, studied economics, turned down a job at Goldman Sachs and went into film with two friends from Georgetown University, Zal Batmanglij and Mike Cahill. She writes the parts she plays.",
      "The OA (2016–2019), created with Batmanglij, stars her as Prairie, a young blind woman who returns after seven years missing, now able to see, and tells five strangers how she was held captive and learned movements that might open doors between dimensions. Netflix cancelled it after two seasons, to fans’ fury.",
    ]),
  ],
  timeline=[('1982', 'Born in Chicago, 7 August.'), ('2011', 'Another Earth and Sound of My Voice.'), ('2016', 'The OA.'), ('2023', 'A Murder at the End of the World.')],
  tidbits=["The OA’s ‘movements’ were choreographed by Ryan Heffington."],
  read=[('Wikipedia', W('Brit_Marling'))],
),

'Zal Batmanglij': dict(
  sections=[
    ('The OA', [
      "Zal Batmanglij was born in France in 1981 to Iranian parents and grew up in Washington, D.C.; his mother is the cookbook writer Najmieh Batmanglij and his brother is the musician Rostam. He met Brit Marling at Georgetown, and they made Sound of My Voice and The East before creating The OA (2016–2019), which he directed.",
    ]),
  ],
  timeline=[('1981', 'Born in France.'), ('2011', 'Sound of My Voice.'), ('2016', 'The OA.')],
  tidbits=["His brother Rostam was a founder of Vampire Weekend."],
  read=[('Wikipedia', W('Zal_Batmanglij'))],
),

'Bruno Heller': dict(
  sections=[
    ('Rome', [
      "Bruno Heller was born in London in 1960; his father Lukas Heller wrote The Dirty Dozen. He moved to the US and co-created Rome (2005–2007) with John Milius and William J. MacDonald, telling the end of the Roman Republic – Caesar, Antony, Octavian, Cleopatra – through two ordinary soldiers, Lucius Vorenus and Titus Pullo, both named in Caesar’s own war commentaries. He later created The Mentalist.",
    ]),
  ],
  timeline=[('1960', 'Born in London.'), ('2005', 'Rome.'), ('2008', 'The Mentalist.')],
  tidbits=["Rome was filmed on huge sets at Cinecittà studios in Rome, later burned in a fire."],
  read=[('Wikipedia', W('Bruno_Heller'))],
),

'John Milius': dict(
  sections=[
    ('Rome', [
      "John Milius was born in St. Louis in 1944. He wanted to join the Marines but was turned down for asthma, and poured his love of warriors into film. He co-wrote Apocalypse Now and Dirty Harry’s ‘Do you feel lucky?’ speech, directed Conan the Barbarian and Big Wednesday, and co-created Rome with Bruno Heller and William J. MacDonald.",
    ]),
  ],
  timeline=[('1944', 'Born in St. Louis, 11 April.'), ('1979', 'Co-writes Apocalypse Now.'), ('1982', 'Conan the Barbarian.'), ('2005', 'Rome.')],
  tidbits=["He wrote the USS Indianapolis speech in Jaws, uncredited.", "The Coen brothers based Walter in The Big Lebowski partly on him."],
  read=[('Wikipedia', W('John_Milius'))],
),

'William J. MacDonald': dict(
  sections=[
    ('Rome', [
      "William J. MacDonald is an American producer and writer who co-created Rome (2005–2007) for HBO and the BBC with Bruno Heller and John Milius, and served as one of its executive producers. With its huge Cinecittà sets and its view of Rome from the streets as well as the Senate, it helped open the way for later epics like Game of Thrones.",
    ]),
  ],
  timeline=[('2005', 'Rome begins.')],
  tidbits=["Rome was one of the most expensive television series ever made at the time, at around $100 million for the first season."],
  read=[('Wikipedia', W('Rome_(TV_series)'))],
),

'Charlie Brooker': dict(
  sections=[
    ('The black mirror', [
      "Charlie Brooker was born in Reading in 1971 and drew comics, wrote about video games and became a savage television critic and satirist with Screenwipe and Newswipe. In 2011 he created Black Mirror, an anthology of stories about how technology bends human lives, each episode a new world and cast.",
      "It began on Channel 4 and moved to Netflix, where episodes like San Junipero and the interactive Bandersnatch won Emmys.",
    ]),
  ],
  quotes=[
    ("The ‘black mirror’ of the title is the one you’ll find on every wall, on every desk, in the palm of every hand: the cold, shiny screen of a TV, a monitor, a smartphone.", 'The Guardian, 2011, before the first series', 'https://www.theguardian.com/technology/2011/dec/01/charlie-brooker-dark-side-gadget-addiction-black-mirror'),
  ],
  timeline=[('1971', 'Born in Reading, 3 March.'), ('2006', 'Screenwipe.'), ('2011', 'Black Mirror begins.'), ('2016', 'Moves to Netflix; San Junipero.'), ('2018', 'Bandersnatch.')],
  tidbits=["He is married to the TV presenter Konnie Huq.", "The first episode, The National Anthem, remains one of the most talked about."],
  read=[('Wikipedia', W('Charlie_Brooker'))],
),

'Christopher C. Rogers': dict(
  sections=[
    ('Halt and Catch Fire', [
      "Christopher C. Rogers is an American screenwriter who co-created Halt and Catch Fire (2014–2017) with Christopher Cantwell, after both had worked in the film business and wondered why nobody had dramatised the personal computer revolution. Set first in 1980s Texas, the show follows a salesman, an engineer and a young coder building a PC clone, then online communities, games and the early web. It grew into a quiet, much-loved story about friendship and failure.",
    ]),
  ],
  timeline=[('2014', 'Halt and Catch Fire begins on AMC.'), ('2017', 'Final season.')],
  tidbits=["The title is an old joke command said to make a computer stop everything."],
  read=[('Wikipedia', W('Halt_and_Catch_Fire_(TV_series)'))],
),

'Christopher Cantwell': dict(
  sections=[
    ('Halt and Catch Fire', [
      "Christopher Cantwell is an American writer who co-created Halt and Catch Fire (2014–2017) with Christopher C. Rogers. His father had worked in the Texas computer industry, which helped give the show its feel for the people who built the machines. He later wrote comics for Marvel, including Iron Man.",
    ]),
  ],
  timeline=[('2014', 'Halt and Catch Fire begins.'), ('2020', 'Writes Iron Man comics.')],
  tidbits=["Each of the four seasons moves the story forward in time, ending in the 1990s."],
  read=[('Wikipedia', W('Halt_and_Catch_Fire_(TV_series)'))],
),

'Craig Mazin': dict(
  sections=[
    ('Chernobyl', [
      "Craig Mazin was born in New York in 1971, roomed with Ted Cruz at Princeton, and spent years writing broad comedies such as Scary Movie 3 and The Hangover sequels. He became fascinated by Chernobyl, read everything he could, and wrote all five episodes of Chernobyl (2019).",
      "It follows Valery Legasov, Boris Shcherbina and the miners, firefighters and liquidators who contained the 1986 disaster, and asks what lies cost. It won Emmys for writing and best limited series. He then co-created The Last of Us with Neil Druckmann.",
    ]),
  ],
  timeline=[('1971', 'Born in New York, 8 April.'), ('2019', 'Chernobyl.'), ('2023', 'The Last of Us.')],
  tidbits=["He released a companion podcast explaining what was real and what was changed.", "Much of Chernobyl was filmed in Lithuania, at the decommissioned Ignalina plant."],
  read=[('Wikipedia', W('Craig_Mazin'))],
),

'Dan Levy': dict(
  sections=[
    ('Schitt’s Creek', [
      "Dan Levy was born in Toronto in 1983, son of Eugene Levy, and started as an MTV Canada host. Wondering what would happen if a rich family lost everything, he took the idea to his father, and they co-created Schitt’s Creek (2015–2020), about the Rose family stranded in the small town they once bought as a joke.",
      "He played David, wrote and directed many episodes, and made the town a place without homophobia. In 2020 the final season won all seven major comedy Emmys, a record, with Dan winning four himself.",
    ]),
  ],
  timeline=[('1983', 'Born in Toronto, 9 August.'), ('2015', 'Schitt’s Creek begins.'), ('2020', 'Record Emmy sweep.')],
  tidbits=["David’s ‘I like the wine and not the label’ speech became a much-quoted way of talking about pansexuality."],
  read=[('Wikipedia', W('Dan_Levy_(Canadian_actor)'))],
),

'Eugene Levy': dict(
  sections=[
    ('Johnny Rose', [
      "Eugene Levy was born in Hamilton, Ontario, in 1946 and came up through Toronto’s Second City comedy troupe and SCTV with John Candy, Catherine O’Hara and Martin Short. He is known for American Pie and Christopher Guest’s mockumentaries. With his son Dan he co-created Schitt’s Creek and played Johnny Rose, the dignified father, opposite Catherine O’Hara’s unforgettable Moira.",
    ]),
  ],
  timeline=[('1946', 'Born in Hamilton, Ontario, 17 December.'), ('1976', 'SCTV.'), ('1999', 'American Pie.'), ('2015', 'Schitt’s Creek.'), ('2020', 'Emmy for Lead Actor in a Comedy.')],
  tidbits=["He and Catherine O’Hara have worked together since the 1970s."],
  read=[('Wikipedia', W('Eugene_Levy'))],
),

'Daniel Costelle': dict(
  sections=[
    ('Apocalypse', [
      "Daniel Costelle is a French historian and documentary maker who has made films about the world wars since the 1970s. With his partner Isabelle Clarke he made Apocalypse: The Second World War (2009), six episodes built entirely from archive footage, most of it colourised, with many reels never shown before. It was a huge success in France and around the world and led to series on the First World War, Hitler, Stalin and the Cold War.",
    ]),
  ],
  timeline=[('2009', 'Apocalypse: The Second World War.'), ('2014', 'Apocalypse: World War I.')],
  tidbits=["The series was narrated in English by Martin Sheen."],
  read=[('Wikipedia', W('Apocalypse:_The_Second_World_War'))],
),

'Isabelle Clarke': dict(
  sections=[
    ('Apocalypse', [
      "Isabelle Clarke is a French documentary director who co-directs the Apocalypse series with Daniel Costelle. Their method is to find rare amateur and official film, restore and colourise it, and let the images carry the story with a narrator. Apocalypse: The Second World War (2009) was followed by Apocalypse: World War I, Apocalypse: Hitler and others.",
    ]),
  ],
  timeline=[('2009', 'Apocalypse: The Second World War.')],
  tidbits=["Some purists objected to the colourisation; many viewers said it made the war feel real for the first time."],
  read=[('Wikipedia', W('Apocalypse:_The_Second_World_War'))],
),

'David Milch': dict(
  sections=[
    ('Deadwood', [
      "David Milch was born in Buffalo in 1945, studied at Yale under Robert Penn Warren, taught literature there and then talked his way into writing Hill Street Blues. He co-created NYPD Blue.",
      "Deadwood (2004–2006) is set in the lawless South Dakota gold camp of 1876 and its real people – Al Swearengen, Seth Bullock, Wild Bill Hickok, Calamity Jane – who speak in an extraordinary mix of Shakespearean rhythm and profanity. Milch famously rewrote scenes on the day, lying on the floor dictating. HBO ended it after three seasons; a film finished the story in 2019, after Milch had revealed he had Alzheimer’s disease.",
    ]),
  ],
  timeline=[('1945', 'Born in Buffalo, 23 March.'), ('1993', 'NYPD Blue.'), ('2004', 'Deadwood.'), ('2019', 'Deadwood: The Movie.')],
  tidbits=["His memoir, Life’s Work, came out in 2022."],
  read=[('Wikipedia', W('David_Milch'))],
),

'David Olusoga': dict(
  sections=[
    ('History, seen whole', [
      "David Olusoga was born in Lagos in 1970 to a Nigerian father and a British mother and grew up in Gateshead, where his family faced racist attacks. He became a historian and BBC presenter.",
      "He presented episodes of Civilisations (2018), the remake of Kenneth Clark’s classic, alongside Mary Beard and Simon Schama, widening it beyond Europe. His book and series Black and British: A Forgotten History won wide acclaim, and he has written on the British slave trade and on Britain’s first world war soldiers from the empire.",
    ]),
  ],
  timeline=[('1970', 'Born in Lagos, 15 January.'), ('2016', 'Black and British.'), ('2018', 'Civilisations.')],
  tidbits=["He was made an OBE in 2019 for services to history and community integration."],
  read=[('Wikipedia', W('David_Olusoga'))],
),

'Mary Beard': dict(
  sections=[
    ('Rome, close up', [
      "Mary Beard was born in Much Wenlock, Shropshire, in 1955 and is professor of classics at Cambridge. She writes about the Romans as ordinary people – their jokes, graffiti, slaves and bureaucracy – as well as emperors. SPQR (2015) became a bestseller.",
      "Meet the Romans (2012) looked at the people of the city through their tombstones and houses, and she presented episodes of Civilisations (2018). She is also a fierce and funny public voice on women and power.",
    ]),
  ],
  timeline=[('1955', 'Born in Much Wenlock, 1 January.'), ('2012', 'Meet the Romans.'), ('2015', 'SPQR.'), ('2017', 'Women & Power.'), ('2018', 'Civilisations.')],
  tidbits=["She was made a Dame in 2018.", "She cycles around Cambridge and writes a long-running blog, A Don’s Life."],
  read=[('Wikipedia', W('Mary_Beard_(classicist)'))],
),

'Simon Schama': dict(
  sections=[
    ('A History of Britain', [
      "Simon Schama was born in London in 1945, studied history at Cambridge and now teaches at Columbia University in New York. His books range from the Dutch golden age to the French Revolution and Rembrandt.",
      "A History of Britain (2000–2002) was a fifteen-part BBC series that he wrote and presented, telling British history with a storyteller’s passion. He returned with The Power of Art, The Story of the Jews and Civilisations (2018).",
    ]),
  ],
  timeline=[('1945', 'Born in London, 13 February.'), ('1989', 'Citizens.'), ('2000', 'A History of Britain begins.'), ('2006', 'The Power of Art.'), ('2018', 'Civilisations.')],
  tidbits=["He was knighted in 2018."],
  read=[('Wikipedia', W('Simon_Schama'))],
),

'Greg Daniels': dict(
  sections=[
    ('The Office', [
      "Greg Daniels was born in New York in 1963 and wrote for Saturday Night Live and The Simpsons, then co-created King of the Hill. He adapted Ricky Gervais and Stephen Merchant’s British The Office for NBC in 2005. After a shaky first season it found its own warmer voice and ran nine seasons at the Dunder Mifflin paper company in Scranton. He then co-created Parks and Recreation.",
    ]),
  ],
  timeline=[('1963', 'Born in New York, 13 June.'), ('1997', 'King of the Hill.'), ('2005', 'The Office (US).'), ('2009', 'Parks and Recreation.')],
  tidbits=["Steve Carell’s Michael Scott began as an American version of Ricky Gervais’s David Brent."],
  read=[('Wikipedia', W('Greg_Daniels'))],
),

'Henry Louis Gates Jr.': dict(
  sections=[
    ('Africa’s Great Civilizations', [
      "Henry Louis Gates Jr. was born in Keyser, West Virginia, in 1950 and is a literary scholar and historian at Harvard. He is known for recovering African American texts and for the genealogy series Finding Your Roots.",
      "Africa’s Great Civilizations (2017), a six-part PBS series he wrote and presented, tells 200,000 years of African history, from the first humans through Egypt, Aksum, Mali, Great Zimbabwe and the Swahili coast.",
    ]),
  ],
  timeline=[('1950', 'Born in Keyser, West Virginia, 16 September.'), ('1988', 'The Signifying Monkey.'), ('2012', 'Finding Your Roots.'), ('2017', 'Africa’s Great Civilizations.')],
  tidbits=["His 2009 arrest at his own front door led to the White House ‘beer summit’."],
  read=[('Wikipedia', W('Henry_Louis_Gates_Jr.'))],
),

'Justin Marks': dict(
  sections=[
    ('Shōgun', [
      "Justin Marks is an American screenwriter who wrote The Jungle Book (2016) for Disney. With his wife, Rachel Kondo, he created the new Shōgun (2024) for FX, from James Clavell’s 1975 novel about an English pilot shipwrecked in Japan in 1600 and the warlord Toranaga.",
      "Unlike the 1980 version, much of it is in Japanese with subtitles, and Japanese advisers and the actor-producer Hiroyuki Sanada shaped its details. It won 18 Emmys in one season, a record.",
    ]),
  ],
  timeline=[('2016', 'The Jungle Book.'), ('2024', 'Shōgun; a record 18 Emmys.')],
  tidbits=["The story is loosely based on the real English navigator William Adams and Tokugawa Ieyasu."],
  read=[('Wikipedia', W('Shōgun_(2024_TV_series)'))],
),

'Rachel Kondo': dict(
  sections=[
    ('Shōgun', [
      "Rachel Kondo is an American writer from Hawaii of Japanese descent who began as a short-story writer. She co-created Shōgun (2024) with her husband Justin Marks and co-wrote its scripts, paying special attention to the women of the story, especially Lady Mariko, played by Anna Sawai.",
    ]),
  ],
  timeline=[('2024', 'Shōgun.')],
  tidbits=["Anna Sawai won the Emmy for Lead Actress for Mariko."],
  read=[('Wikipedia', W('Shōgun_(2024_TV_series)'))],
),

'Ken Burns': dict(
  sections=[
    ('History by slow pan', [
      "Ken Burns was born in Brooklyn in 1953 and grew up in Ann Arbor. His mother died of cancer when he was eleven, which he has said made him want to bring the past back to life. His slow pans and zooms across still photographs are so recognisable that software calls the effect ‘the Ken Burns effect’.",
      "The Civil War (1990) was watched by 40 million Americans. The Vietnam War (2017), made with Lynn Novick over ten years, runs eighteen hours and interviews Americans and Vietnamese from both sides, with music by Trent Reznor and Atticus Ross.",
    ]),
  ],
  timeline=[('1953', 'Born in Brooklyn, 29 July.'), ('1990', 'The Civil War.'), ('1994', 'Baseball.'), ('2001', 'Jazz.'), ('2017', 'The Vietnam War.')],
  tidbits=["He has worked with PBS for his whole career.", "He makes his films in a small New Hampshire town, Walpole."],
  read=[('Wikipedia', W('Ken_Burns'))],
),

'Lynn Novick': dict(
  sections=[
    ('The Vietnam War', [
      "Lynn Novick, born in 1962, has made documentaries with Ken Burns for decades – Baseball, Jazz, The War, Prohibition, Hemingway – and co-directed The Vietnam War (2017). She led much of its interviewing of former North Vietnamese soldiers and Viet Cong fighters, which set it apart from earlier American histories of the war.",
    ]),
  ],
  timeline=[('1962', 'Born.'), ('1994', 'Baseball.'), ('2017', 'The Vietnam War.'), ('2021', 'Hemingway.')],
  tidbits=["She later directed College Behind Bars on her own."],
  read=[('Wikipedia', W('Lynn_Novick'))],
),

'Kenneth Biller': dict(
  sections=[
    ('Genius', [
      "Kenneth Biller is an American writer and producer who wrote for Star Trek: Voyager and was a producer of Smallville. With Noah Pink he developed Genius (2017–) for National Geographic, an anthology of dramatised lives. The first season, from Walter Isaacson’s biography, followed Albert Einstein, played by Geoffrey Rush and Johnny Flynn; later seasons covered Picasso, Aretha Franklin and Martin Luther King Jr.",
    ]),
  ],
  timeline=[('2017', 'Genius: Einstein.'), ('2018', 'Genius: Picasso.')],
  tidbits=["Ron Howard directed the first episode."],
  read=[('Wikipedia', W('Genius_(American_TV_series)'))],
),

'Noah Pink': dict(
  sections=[
    ('Genius', [
      "Noah Pink is a Canadian screenwriter who co-created Genius (2017–) with Kenneth Biller and wrote its first season on Albert Einstein, from Walter Isaacson’s biography. He later wrote the film Tetris (2023).",
    ]),
  ],
  timeline=[('2017', 'Genius: Einstein.')],
  tidbits=["Geoffrey Rush played the older Einstein and Johnny Flynn the younger."],
  read=[('Wikipedia', W('Genius_(American_TV_series)'))],
),

'Kirk Ellis': dict(
  sections=[
    ('John Adams', [
      "Kirk Ellis is an American screenwriter who adapted David McCullough’s biography John Adams into the seven-part HBO miniseries (2008), with Paul Giamatti as Adams and Laura Linney as his wife and confidante Abigail. It follows Adams from the Boston Massacre trial to the presidency and old age, and won 13 Emmys, a record for a miniseries, including for Ellis’s writing.",
    ]),
  ],
  timeline=[('2008', 'John Adams.')],
  tidbits=["Tom Hanks’s company Playtone produced it."],
  read=[('Wikipedia', W('John_Adams_(miniseries)'))],
),

'Lesley Chilcott': dict(
  sections=[
    ('Jane Goodall: The Hope', [
      "Lesley Chilcott is an American documentary producer and director who produced An Inconvenient Truth (2006) and Waiting for ‘Superman’. She directed Jane Goodall: The Hope (2020) for National Geographic, a portrait of Goodall’s later life as an activist travelling some 300 days a year to talk about conservation.",
    ]),
  ],
  timeline=[('2006', 'Produces An Inconvenient Truth.'), ('2020', 'Jane Goodall: The Hope.')],
  tidbits=["An Inconvenient Truth won the Oscar for Best Documentary."],
  read=[('Wikipedia', W('Lesley_Chilcott'))],
),

'Michael Hirst': dict(
  sections=[
    ('Kings and raiders', [
      "Michael Hirst was born in Bradford in 1952 and wrote the films Elizabeth (1998) and Elizabeth: The Golden Age. He created The Tudors (2007–2010), with Jonathan Rhys Meyers as a lean, lustful young Henry VIII, and then Vikings (2013–2020), following the legendary Ragnar Lothbrok and his sons from raids on Lindisfarne to Paris and beyond.",
    ]),
  ],
  timeline=[('1952', 'Born in Bradford.'), ('1998', 'Elizabeth.'), ('2007', 'The Tudors.'), ('2013', 'Vikings.')],
  tidbits=["He wrote every episode of Vikings himself.", "Vikings was filmed in Ireland."],
  read=[('Wikipedia', W('Michael_Hirst_(writer)'))],
),

'Michael Wood': dict(
  sections=[
    ('In search of', [
      "Michael Wood was born in Manchester in 1948 and studied Anglo-Saxon history at Oxford. Since In Search of the Dark Ages (1979) he has made over a hundred documentaries, walking through history with obvious delight.",
      "The Story of India (2007) followed the subcontinent from the first humans to independence, filmed at festivals, ruins and villages. The Story of China (2016) did the same for China. He teaches public history at Manchester.",
    ]),
  ],
  timeline=[('1948', 'Born in Manchester, 23 July.'), ('1979', 'In Search of the Dark Ages.'), ('1985', 'In Search of the Trojan War.'), ('2007', 'The Story of India.'), ('2016', 'The Story of China.')],
  tidbits=["He walked in the footsteps of Alexander the Great for In the Footsteps of Alexander the Great (1998)."],
  read=[('Wikipedia', W('Michael_Wood_(historian)'))],
),

'Mitchell Hurwitz': dict(
  sections=[
    ('Arrested Development', [
      "Mitchell Hurwitz was born in Anaheim in 1963 and wrote for The Golden Girls before creating Arrested Development (2003–2019), about the rich, dysfunctional Bluth family after the father is arrested, with Jason Bateman as the only sane son and Ron Howard as narrator. Its dense running jokes rewarded rewatching. Fox cancelled it after three seasons; Netflix revived it in 2013.",
    ]),
  ],
  timeline=[('1963', 'Born in Anaheim, 29 May.'), ('2003', 'Arrested Development.'), ('2013', 'Netflix revival.')],
  tidbits=["It won the Emmy for Outstanding Comedy Series in its first season despite low ratings."],
  read=[('Wikipedia', W('Mitchell_Hurwitz'))],
),

'Paul Cooper': dict(
  sections=[
    ('Fall of Civilizations', [
      "Paul Cooper is a British novelist and podcaster who studied English and classics. In 2019 he started Fall of Civilizations, a podcast and YouTube series of long, slow, atmospheric episodes about how societies collapsed – Roman Britain, the Bronze Age, the Maya, Angkor, Easter Island and more – with readings from original sources and music. It found millions of listeners and led to his book Fall of Civilizations (2024).",
    ]),
  ],
  timeline=[('2019', 'Fall of Civilizations begins.'), ('2024', 'Fall of Civilizations, the book.')],
  tidbits=["Episodes often run three or four hours."],
  read=[('Fall of Civilizations', 'https://fallofcivilizationspodcast.com/')],
),

'Peter Morgan': dict(
  sections=[
    ('The Crown', [
      "Peter Morgan was born in London in 1963 to a German-Jewish father and a Polish mother who had fled the Nazis. He wrote The Queen (2006), Frost/Nixon and the play The Audience, about Elizabeth II’s weekly meetings with her prime ministers.",
      "The Crown (2016–2023), for Netflix, followed Elizabeth II’s reign from her wedding to the 2000s over six seasons, recasting the royal family every two seasons as they aged. He wrote almost every episode.",
    ]),
  ],
  timeline=[('1963', 'Born in London, 10 April.'), ('2006', 'The Queen.'), ('2008', 'Frost/Nixon.'), ('2016', 'The Crown begins.'), ('2023', 'Final season.')],
  tidbits=["Claire Foy, Olivia Colman and Imelda Staunton played the Queen in turn."],
  read=[('Wikipedia', W('Peter_Morgan'))],
),

'Peter Straughan': dict(
  sections=[
    ('Wolf Hall', [
      "Peter Straughan was born in Gateshead in 1968, began as a playwright and co-wrote the film Tinker Tailor Soldier Spy. He adapted Hilary Mantel’s novels Wolf Hall and Bring Up the Bodies into the BBC series Wolf Hall (2015), with Mark Rylance as Thomas Cromwell, the blacksmith’s son who rose to run Henry VIII’s England. He returned for The Mirror and the Light (2024), and won an Oscar for writing Conclave (2024).",
    ]),
  ],
  timeline=[('1968', 'Born in Gateshead.'), ('2011', 'Tinker Tailor Soldier Spy.'), ('2015', 'Wolf Hall.'), ('2024', 'The Mirror and the Light; Conclave.')],
  tidbits=["Many scenes in Wolf Hall were lit only by candles, like Barry Lyndon."],
  read=[('Wikipedia', W('Peter_Straughan'))],
),

'Phoebe Waller-Bridge': dict(
  sections=[
    ('Fleabag', [
      "Phoebe Waller-Bridge was born in London in 1985 and trained as an actor at RADA. Fleabag began as a one-woman show at the Edinburgh Fringe in 2013, about a grieving, funny, self-destructive young woman in London who talks straight to the audience.",
      "The television series (2016–2019) ran just twelve episodes. The second season, with Andrew Scott as ‘the hot priest’, won six Emmys including best comedy. She also created Killing Eve.",
    ]),
  ],
  timeline=[('1985', 'Born in London, 14 July.'), ('2013', 'Fleabag at the Edinburgh Fringe.'), ('2016', 'Fleabag on BBC.'), ('2018', 'Killing Eve.'), ('2019', 'Emmys for Fleabag.')],
  tidbits=["She helped rewrite the script of the Bond film No Time to Die."],
  read=[('Wikipedia', W('Phoebe_Waller-Bridge'))],
),

'Raphael Bob-Waksberg': dict(
  sections=[
    ('BoJack Horseman', [
      "Raphael Bob-Waksberg was born in Palo Alto in 1984 and met the illustrator Lisa Hanawalt at school. Their animated BoJack Horseman (2014–2020) is about a washed-up horse who starred in a 1990s sitcom, in a Hollywood full of talking animals. Behind its puns it became one of the most honest shows ever made about depression, addiction and the damage people do to each other.",
    ]),
  ],
  timeline=[('1984', 'Born in Palo Alto, 17 April.'), ('2014', 'BoJack Horseman.'), ('2019', 'Undone.'), ('2020', 'Final season of BoJack.')],
  tidbits=["Lisa Hanawalt designed the characters; they have known each other since high school."],
  read=[('Wikipedia', W('Raphael_Bob-Waksberg'))],
),

'Richard Miles': dict(
  sections=[
    ('Ancient Worlds', [
      "Richard Miles, born in 1969, is a British historian of the ancient Mediterranean, at Cambridge and then the University of Sydney, and an expert on Carthage. Ancient Worlds (2010), which he wrote and presented for the BBC, tells the rise of cities and empires from Uruk and the Bronze Age to Greece, Carthage and Rome, with his book of the same name.",
    ]),
  ],
  timeline=[('1969', 'Born.'), ('2010', 'Ancient Worlds; Carthage Must Be Destroyed.')],
  tidbits=["His Carthage Must Be Destroyed tells Rome’s great rival from the Carthaginian side."],
  read=[('Wikipedia', W('Richard_Miles_(historian)'))],
),

'Shankar Nag': dict(
  sections=[
    ('Malgudi', [
      "Shankar Nag was born in Honnavar, Karnataka, in 1954 and became a star of Kannada cinema and theatre, known for his energy and for dreaming of a metro for Bangalore long before one existed.",
      "Malgudi Days (1987), which he directed for Doordarshan, brought R. K. Narayan’s stories of a small South Indian town to life, with sketches by Narayan’s brother R. K. Laxman, and the famous ‘ta na na’ theme. It was filmed in Agumbe, which became Malgudi. He died in a car accident in 1990, aged 35.",
    ]),
  ],
  timeline=[('1954', 'Born in Honnavar, 9 November.'), ('1978', 'Ondanondu Kaladalli.'), ('1987', 'Malgudi Days.'), ('1990', 'Dies, 30 September.')],
  tidbits=["His brother, the actor Anant Nag, starred in several Malgudi episodes.", "A Bangalore auto-rickshaw tradition puts his picture on the back of their vehicles."],
  read=[('Wikipedia', W('Shankar_Nag'))],
),

'Stephen Butchard': dict(
  sections=[
    ('The Last Kingdom', [
      "Stephen Butchard is an English television writer who adapted Bernard Cornwell’s Saxon Stories as The Last Kingdom (2015–2022). It follows Uhtred, born a Saxon and raised by Danes, torn between two peoples as Alfred the Great fights to hold Wessex against the Viking invasions that would lead to England.",
    ]),
  ],
  timeline=[('2015', 'The Last Kingdom on BBC Two.'), ('2018', 'Moves to Netflix.'), ('2023', 'Seven Kings Must Die.')],
  tidbits=["Its catchphrase is ‘Destiny is all’."],
  read=[('Wikipedia', W('The_Last_Kingdom_(TV_series)'))],
),

'Steven Knight': dict(
  sections=[
    ('Peaky Blinders', [
      "Steven Knight was born in Marlborough in 1959 and grew up in Birmingham; he co-created the game show Who Wants to Be a Millionaire? and wrote the film Dirty Pretty Things. His father had told him stories of his own uncles, ‘Peaky Blinders’ gangsters.",
      "Peaky Blinders (2013–2022) follows Tommy Shelby, played by Cillian Murphy, and his family’s rise in post-First World War Birmingham, with razor-blade caps and an anachronistic soundtrack led by Nick Cave’s Red Right Hand.",
    ]),
  ],
  timeline=[('1959', 'Born in Marlborough, 5 August.'), ('1998', 'Co-creates Who Wants to Be a Millionaire?'), ('2002', 'Dirty Pretty Things.'), ('2013', 'Peaky Blinders.'), ('2013', 'Locke.')],
  tidbits=["Historians doubt the gang really hid razor blades in their caps; the legend is better than the evidence."],
  read=[('Wikipedia', W('Steven_Knight'))],
),

'Terence Winter': dict(
  sections=[
    ('Boardwalk Empire', [
      "Terence Winter was born in Brooklyn in 1960, worked as a lawyer, then became a key writer of The Sopranos. He created Boardwalk Empire (2010–2014) for HBO, set in Atlantic City during Prohibition, with Steve Buscemi as Nucky Thompson, the political boss, and real figures like Al Capone and Lucky Luciano. Martin Scorsese directed the pilot. He also wrote The Wolf of Wall Street.",
    ]),
  ],
  timeline=[('1960', 'Born in Brooklyn, 2 October.'), ('2000s', 'Writer on The Sopranos.'), ('2010', 'Boardwalk Empire.'), ('2013', 'The Wolf of Wall Street.')],
  tidbits=["The pilot cost about $18 million, one of the most expensive ever made."],
  read=[('Wikipedia', W('Terence_Winter'))],
),

'Tim Miller': dict(
  sections=[
    ('Love, Death & Robots', [
      "Tim Miller was born in Fort Washington, Maryland, in 1964 and co-founded the visual effects studio Blur. He directed Deadpool (2016). With David Fincher he revived a long-planned remake of the 1981 animated film Heavy Metal as Love, Death & Robots (2019–), an anthology of short animated films in different styles by studios around the world, many adapted from science-fiction stories.",
    ]),
  ],
  timeline=[('1964', 'Born in Fort Washington, 10 October.'), ('1995', 'Co-founds Blur Studio.'), ('2016', 'Deadpool.'), ('2019', 'Love, Death & Robots.')],
  tidbits=["Episodes range from about six to seventeen minutes."],
  read=[('Wikipedia', W('Tim_Miller_(director)'))],
),

'Tom Hanks': dict(
  sections=[
    ('Band of Brothers and The Pacific', [
      "Tom Hanks was born in Concord, California, in 1956 and became one of the most loved actors in the world, winning back-to-back Oscars for Philadelphia and Forrest Gump. Playing Captain Miller in Saving Private Ryan deepened his interest in the Second World War.",
      "With Steven Spielberg he produced Band of Brothers (2001), from Stephen Ambrose’s book about Easy Company from training to Hitler’s Eagle’s Nest, and The Pacific (2010), about three Marines in the war against Japan. He also produced John Adams. He helped raise money for the National WWII Memorial in Washington.",
    ]),
  ],
  timeline=[('1956', 'Born in Concord, California, 9 July.'), ('1993–94', 'Oscars for Philadelphia and Forrest Gump.'), ('1998', 'Saving Private Ryan.'), ('2001', 'Band of Brothers.'), ('2010', 'The Pacific.')],
  tidbits=["He collects old typewriters, and wrote a story collection, Uncommon Type, about them.", "He directed one episode of Band of Brothers, ‘Crossroads’."],
  read=[('Wikipedia', W('Tom_Hanks'))],
),
}
