"""Features: film directors (batch 4). Quotes are only things they said in interviews and speeches."""
WQ = lambda n: 'https://en.wikiquote.org/wiki/' + n
FEATURES = {

'Alfred Hitchcock': dict(
  sections=[
    ('The master of suspense', [
      "Alfred Hitchcock was born in Leytonstone, London, in 1899, the son of a greengrocer. When he was a boy his father sent him to the local police station with a note, and the officer locked him in a cell for a few minutes as a lesson; he said he was afraid of the police for the rest of his life. He started in silent films designing title cards and made Britain’s first talkie, Blackmail (1929).",
      "In 1939 David O. Selznick brought him to Hollywood. Rebecca won Best Picture, and over the next twenty years he made Rear Window, Vertigo, North by Northwest, Psycho and The Birds, each a lesson in how to make an audience feel fear. He planned every shot in advance and said the filming itself bored him. Despite five nominations he never won the Oscar for Best Director. He died in Los Angeles in 1980.",
    ]),
  ],
  quotes=[
    ("Drama is life with the dull bits cut out.", 'his often-repeated definition', WQ('Alfred_Hitchcock')),
    ("If I made Cinderella, the audience would immediately be looking for a body in the coach.", 'on being typecast, Newsweek, 11 June 1956', WQ('Alfred_Hitchcock')),
  ],
  timeline=[
    ('1899', 'Born in Leytonstone, London, 13 August.'),
    ('1929', 'Blackmail, Britain’s first talkie.'),
    ('1939', 'Moves to Hollywood.'),
    ('1954', 'Rear Window.'),
    ('1958', 'Vertigo.'),
    ('1960', 'Psycho.'),
    ('1980', 'Knighted; dies in Los Angeles, 29 April.'),
  ],
  tidbits=[
    "He made a brief cameo in 39 of his own films.",
    "For Psycho he bought up copies of the novel so fewer people would know the ending.",
    "Vertigo now regularly tops critics’ polls of the greatest films ever made.",
    "His TV show Alfred Hitchcock Presents opened with him stepping into his own line-drawn profile.",
  ],
  read=[('Wikipedia', 'https://en.wikipedia.org/wiki/Alfred_Hitchcock')],
),

'Ang Lee': dict(
  sections=[
    ('From Taiwan to Wyoming', [
      "Ang Lee was born in Pingtung, Taiwan, in 1954. He twice failed the university entrance exam, went to art school instead, then studied film at NYU. For six years afterwards he stayed home as a househusband while his wife, a microbiologist, supported the family, and he wrote scripts.",
      "His ‘Father Knows Best’ trilogy – Pushing Hands, The Wedding Banquet and Eat Drink Man Woman – was followed by Sense and Sensibility, Crouching Tiger, Hidden Dragon and Brokeback Mountain (2005), the love story of two cowboys over twenty years, which won him the Oscar for Best Director. He won again for Life of Pi (2012).",
    ]),
  ],
  timeline=[
    ('1954', 'Born in Pingtung, Taiwan, 23 October.'),
    ('1993', 'The Wedding Banquet.'),
    ('1995', 'Sense and Sensibility.'),
    ('2000', 'Crouching Tiger, Hidden Dragon.'),
    ('2005', 'Brokeback Mountain.'),
    ('2012', 'Life of Pi.'),
  ],
  tidbits=[
    "He was the first Asian director to win the Academy Award for Best Director.",
    "Brokeback Mountain is based on a short story by Annie Proulx.",
    "He won the Golden Lion in Venice twice, for Brokeback Mountain and Lust, Caution.",
  ],
  read=[('Wikipedia', 'https://en.wikipedia.org/wiki/Ang_Lee')],
),

'Brian De Palma': dict(
  sections=[
    ('Split screens and long takes', [
      "Brian De Palma was born in Newark, New Jersey, in 1940, the son of an orthopaedic surgeon; as a boy he watched his father operate. He studied physics at Columbia before falling for film, and came up with the ‘movie brat’ generation of Spielberg, Lucas, Scorsese and Coppola.",
      "He is known for long tracking shots, split screens and open homages to Hitchcock in films like Carrie and Dressed to Kill. Scarface (1983), written by Oliver Stone, moved the 1932 gangster film to Miami and Al Pacino’s Cuban refugee Tony Montana. It was attacked for its violence on release and later became a cult classic. The Untouchables and Mission: Impossible followed.",
    ]),
  ],
  timeline=[
    ('1940', 'Born in Newark, New Jersey, 11 September.'),
    ('1976', 'Carrie.'),
    ('1983', 'Scarface.'),
    ('1987', 'The Untouchables.'),
    ('1996', 'Mission: Impossible.'),
  ],
  tidbits=[
    "Scarface was first rated X for violence before cuts won it an R.",
  ],
  read=[('Wikipedia', 'https://en.wikipedia.org/wiki/Brian_De_Palma')],
),

'Christopher Nolan': dict(
  sections=[
    ('Time, memory, film', [
      "Christopher Nolan was born in London in 1970 to an English father and an American mother, and started making films on his father’s Super 8 camera at seven. He studied English literature at University College London, and made his first feature, Following, for about $6,000, shooting on weekends.",
      "Memento (2000) told a story backwards. His Batman trilogy – Batman Begins, The Dark Knight and The Dark Knight Rises – made superhero films serious; Heath Ledger’s Joker won a posthumous Oscar. Inception (2010) built heists inside dreams. He prefers real effects and film stock to computers, and won Best Director and Best Picture for Oppenheimer (2023).",
    ]),
  ],
  timeline=[
    ('1970', 'Born in London, 30 July.'),
    ('1998', 'Following.'),
    ('2000', 'Memento.'),
    ('2005', 'Batman Begins.'),
    ('2008', 'The Dark Knight.'),
    ('2010', 'Inception.'),
    ('2023', 'Oppenheimer; Oscars for Best Director and Best Picture.'),
  ],
  tidbits=[
    "He co-writes and produces with his wife, Emma Thomas, and his brother Jonathan.",
    "For The Dark Knight they flipped a real 18-wheel truck in downtown Chicago.",
    "He does not use a mobile phone or email.",
  ],
  read=[('Wikipedia', 'https://en.wikipedia.org/wiki/Christopher_Nolan')],
),

'Denis Villeneuve': dict(
  sections=[
    ('From Quebec to Arrakis', [
      "Denis Villeneuve was born in Bécancour, Quebec, in 1967 and grew up dreaming of making Dune. He made short films and Quebec features, and Polytechnique (2009) about the Montreal massacre.",
      "Incendies (2010), from Wajdi Mouawad’s play, follows twins who travel to an unnamed Middle Eastern country to fulfil their dead mother’s will and uncover a terrible secret. It was nominated for the Oscar for foreign-language film and opened Hollywood to him: Prisoners, Sicario, Arrival, Blade Runner 2049 and his two-part Dune followed.",
    ]),
  ],
  timeline=[
    ('1967', 'Born in Bécancour, Quebec, 3 October.'),
    ('2009', 'Polytechnique.'),
    ('2010', 'Incendies.'),
    ('2016', 'Arrival.'),
    ('2017', 'Blade Runner 2049.'),
    ('2021–24', 'Dune, Parts One and Two.'),
  ],
  tidbits=[
    "He first read Dune at about thirteen and drew storyboards for it as a teenager.",
    "Incendies is based on a play by Wajdi Mouawad.",
  ],
  read=[('Wikipedia', 'https://en.wikipedia.org/wiki/Denis_Villeneuve')],
),

'Francis Ford Coppola': dict(
  sections=[
    ('The family business', [
      "Francis Ford Coppola was born in Detroit in 1939 into an Italian-American musical family; his father was a flautist and composer. Polio kept him in bed for a year as a boy, where he staged puppet shows. He studied film at UCLA and learned the trade from Roger Corman.",
      "Paramount hired him for The Godfather (1972) as a cheap, controllable choice; he fought the studio over casting Al Pacino and Marlon Brando and won. It and The Godfather Part II (1974), the first sequel to win Best Picture, are often called the greatest American films. Apocalypse Now (1979) nearly destroyed him: typhoons, Martin Sheen’s heart attack, Brando arriving overweight and unprepared. He later poured his own fortune, much of it from his wineries, into Megalopolis (2024).",
    ]),
  ],
  quotes=[
    ("My movie is not about Vietnam. My movie is Vietnam.", 'Apocalypse Now press conference, Cannes, 1979', WQ('Francis_Ford_Coppola')),
  ],
  timeline=[
    ('1939', 'Born in Detroit, 7 April.'),
    ('1972', 'The Godfather.'),
    ('1974', 'The Godfather Part II; The Conversation.'),
    ('1979', 'Apocalypse Now; Palme d’Or.'),
    ('1990', 'The Godfather Part III.'),
    ('2024', 'Megalopolis.'),
  ],
  tidbits=[
    "His daughter Sofia is the baby in the christening scene of The Godfather and directs films herself.",
    "His nephew is Nicolas Cage, and his sister is Talia Shire, who plays Connie.",
    "The making of Apocalypse Now is the documentary Hearts of Darkness, filmed by his wife Eleanor.",
  ],
  read=[('Wikipedia', 'https://en.wikipedia.org/wiki/Francis_Ford_Coppola')],
),

'George Lucas': dict(
  sections=[
    ('A galaxy far, far away', [
      "George Lucas was born in Modesto, California, in 1944. He wanted to be a racing driver until a car crash at eighteen nearly killed him, then studied film at USC. American Graffiti (1973), about his own cruising teenage years, was a huge hit.",
      "Star Wars (1977) mixed Flash Gordon serials, Kurosawa, westerns and Joseph Campbell’s hero’s journey. The studio expected little and let him keep the merchandising and sequel rights, which made him a billionaire. He founded Industrial Light & Magic and Skywalker Sound, which changed film effects and sound, produced Indiana Jones with Spielberg, and sold Lucasfilm to Disney in 2012.",
    ]),
  ],
  timeline=[
    ('1944', 'Born in Modesto, California, 14 May.'),
    ('1973', 'American Graffiti.'),
    ('1975', 'Founds Industrial Light & Magic.'),
    ('1977', 'Star Wars.'),
    ('1999–2005', 'The prequel trilogy.'),
    ('2012', 'Sells Lucasfilm to Disney.'),
  ],
  tidbits=[
    "Many cast and crew thought Star Wars would flop; he went to Hawaii on opening weekend to avoid the news.",
    "R2-D2 got its name from ‘reel 2, dialogue 2’, a note on American Graffiti.",
    "He gave much of the Disney money to education charities.",
  ],
  read=[('Wikipedia', 'https://en.wikipedia.org/wiki/George_Lucas')],
),

'Giuseppe Tornatore': dict(
  sections=[
    ('Cinema Paradiso', [
      "Giuseppe Tornatore was born in Bagheria, near Palermo, in 1956, and was a photographer and projectionist as a young man. Cinema Paradiso (1988), his second film, is about a boy, Totò, in a Sicilian village and his friendship with Alfredo, the projectionist of the only cinema, where the priest cuts every kiss out of the films.",
      "It flopped in Italy at first, was re-edited, won the Grand Prix at Cannes and the Oscar for Best Foreign Language Film, and became one of the most loved films about loving films. Ennio Morricone wrote the music and scored most of his later films, and Tornatore made a documentary portrait of him, Ennio (2021).",
    ]),
  ],
  timeline=[
    ('1956', 'Born in Bagheria, Sicily, 27 May.'),
    ('1986', 'The Professor, his first feature.'),
    ('1988', 'Cinema Paradiso.'),
    ('1990', 'Oscar for Best Foreign Language Film.'),
    ('1998', 'The Legend of 1900.'),
    ('2021', 'Ennio.'),
  ],
  tidbits=[
    "The ending, a reel of all the censored kisses, is one of cinema’s most famous scenes.",
    "Ennio Morricone’s son Andrea wrote the love theme.",
  ],
  read=[('Wikipedia', 'https://en.wikipedia.org/wiki/Giuseppe_Tornatore')],
),

'Guillermo del Toro': dict(
  sections=[
    ('Monsters', [
      "Guillermo del Toro was born in Guadalajara in 1964 and raised by a strict Catholic grandmother. He loved monsters from childhood, learned make-up effects from Dick Smith of The Exorcist, and ran his own effects company before directing Cronos (1993). In 1997 his father was kidnapped in Mexico and held for 72 days; del Toro paid the ransom and moved his family abroad.",
      "Pan’s Labyrinth (2006) sets a girl’s fairy tale of fauns and tests against the cruelty of a Francoist captain in 1944 Spain. It won three Oscars. The Shape of Water (2017), a love story between a mute cleaner and an amphibian man, won Best Picture and Best Director. He has also made Hellboy and a stop-motion Pinocchio.",
    ]),
  ],
  quotes=[
    ("The greatest thing our art does, and our industry does, is to erase the lines in the sand.", 'accepting the Oscar for Best Director, 4 March 2018', 'https://www.oscars.org/press/90th-oscars-onstage-speech-transcript-directing'),
  ],
  timeline=[
    ('1964', 'Born in Guadalajara, 9 October.'),
    ('1993', 'Cronos.'),
    ('2001', 'The Devil’s Backbone.'),
    ('2006', 'Pan’s Labyrinth.'),
    ('2017', 'The Shape of Water.'),
    ('2022', 'Pinocchio.'),
  ],
  tidbits=[
    "He keeps a house full of monster memorabilia in Los Angeles called Bleak House.",
    "He fills notebooks with drawings and notes for every film.",
    "He and Alfonso Cuarón and Alejandro González Iñárritu are friends known as ‘the Three Amigos’.",
  ],
  read=[('Wikipedia', 'https://en.wikipedia.org/wiki/Guillermo_del_Toro')],
),

'Irvin Kershner': dict(
  sections=[
    ('The darker middle', [
      "Irvin Kershner was born in Philadelphia in 1923, studied music, painting and photography, and taught film at USC, where one of his students was George Lucas. He made documentaries and modest dramas before Lucas asked him to direct The Empire Strikes Back (1980).",
      "He turned the sequel darker and more personal: Luke’s training with Yoda, Han frozen in carbonite, and the reveal of Darth Vader as Luke’s father. He let Harrison Ford change his famous answer to ‘I love you’ to ‘I know’. Many fans count it the best Star Wars film. He later directed the Bond film Never Say Never Again and RoboCop 2, and died in 2010.",
    ]),
  ],
  timeline=[
    ('1923', 'Born in Philadelphia, 29 April.'),
    ('1980', 'The Empire Strikes Back.'),
    ('1983', 'Never Say Never Again.'),
    ('1990', 'RoboCop 2.'),
    ('2010', 'Dies in Los Angeles, 27 November.'),
  ],
  tidbits=[
    "The Vader reveal was kept secret even from most of the cast; the line read on set was ‘Obi-Wan killed your father’.",
    "He taught George Lucas at USC.",
  ],
  read=[('Wikipedia', 'https://en.wikipedia.org/wiki/Irvin_Kershner')],
),

'Jean-Pierre Jeunet': dict(
  sections=[
    ('Montmartre in colour', [
      "Jean-Pierre Jeunet was born in Roanne, France, in 1953 and taught himself film, starting with animation and commercials. With Marc Caro he made the dark comedies Delicatessen and The City of Lost Children, then directed Alien Resurrection in Hollywood.",
      "Amélie (2001) follows a shy waitress in Montmartre who secretly arranges small happinesses for strangers, in saturated greens and reds, with Yann Tiersen’s accordion music. It was one of the biggest French films ever made abroad and got five Oscar nominations.",
    ]),
  ],
  timeline=[
    ('1953', 'Born in Roanne, 3 September.'),
    ('1991', 'Delicatessen.'),
    ('1997', 'Alien Resurrection.'),
    ('2001', 'Amélie.'),
    ('2004', 'A Very Long Engagement.'),
  ],
  tidbits=[
    "He kept a notebook of small pleasures for years, and Amélie’s list comes from it.",
    "The Café des 2 Moulins in Montmartre is still a pilgrimage spot.",
  ],
  read=[('Wikipedia', 'https://en.wikipedia.org/wiki/Jean-Pierre_Jeunet')],
),

'Jonathan Demme': dict(
  sections=[
    ('Faces', [
      "Jonathan Demme was born in Baldwin, New York, in 1944 and started out writing film reviews and then low-budget films for Roger Corman. He made Melvin and Howard, the Talking Heads concert film Stop Making Sense (1984), often called the best concert film ever, and Something Wild.",
      "The Silence of the Lambs (1991) put Jodie Foster’s young FBI trainee face to face with Anthony Hopkins’s Hannibal Lecter, often staring straight into the camera. It swept the five main Oscars, only the third film ever to do so, and Demme won Best Director. Philadelphia (1993) followed. He died in 2017.",
    ]),
  ],
  timeline=[
    ('1944', 'Born in Baldwin, New York, 22 February.'),
    ('1984', 'Stop Making Sense.'),
    ('1991', 'The Silence of the Lambs.'),
    ('1993', 'Philadelphia.'),
    ('2017', 'Dies in New York, 26 April.'),
  ],
  tidbits=[
    "Anthony Hopkins is on screen for only about 16 minutes and won Best Actor.",
    "He also made documentaries about Haiti and about Jimmy Carter.",
  ],
  read=[('Wikipedia', 'https://en.wikipedia.org/wiki/Jonathan_Demme')],
),

'Marc Webb': dict(
  sections=[
    ('From music videos', [
      "Marc Webb was born in Bloomington, Indiana, in 1974 and made his name directing music videos for bands like Green Day, My Chemical Romance and Weezer.",
      "(500) Days of Summer (2009), his first feature, told out of order the 500 days of Tom’s relationship with Summer, who told him from the start she didn’t want anything serious. ‘This is not a love story,’ the narrator warns. He went on to direct The Amazing Spider-Man films and Gifted.",
    ]),
  ],
  timeline=[
    ('1974', 'Born in Bloomington, Indiana, 31 August.'),
    ('2009', '(500) Days of Summer.'),
    ('2012', 'The Amazing Spider-Man.'),
    ('2017', 'Gifted.'),
  ],
  tidbits=[
    "The film’s IKEA ‘house’ scene was shot in a real IKEA store.",
    "Its structure jumps between the days, shown by a counter on screen.",
  ],
  read=[('Wikipedia', 'https://en.wikipedia.org/wiki/Marc_Webb')],
),

'Martin Brest': dict(
  sections=[
    ('Few films, big ones', [
      "Martin Brest was born in the Bronx in 1951 and studied film at NYU and the American Film Institute. He directed Beverly Hills Cop (1984) and Midnight Run (1988).",
      "Scent of a Woman (1992) pairs a prep-school boy with a blind, furious retired army officer, played by Al Pacino, on a weekend in New York, with a tango in the Waldorf ballroom. It won Pacino his only Oscar. After Gigli (2003) flopped, Brest left filmmaking.",
    ]),
  ],
  timeline=[
    ('1951', 'Born in the Bronx, 8 August.'),
    ('1984', 'Beverly Hills Cop.'),
    ('1988', 'Midnight Run.'),
    ('1992', 'Scent of a Woman.'),
    ('1998', 'Meet Joe Black.'),
  ],
  tidbits=[
    "Scent of a Woman is a remake of the 1974 Italian film Profumo di donna.",
    "Al Pacino’s ‘Hoo-ah!’ became a catchphrase.",
  ],
  read=[('Wikipedia', 'https://en.wikipedia.org/wiki/Martin_Brest')],
),

'Michael Curtiz': dict(
  sections=[
    ('From Budapest to Casablanca', [
      "Mihály Kertész was born in Budapest in 1886 and directed dozens of silent films in Hungary and Austria before Warner Bros. brought him to Hollywood in 1926. He became Michael Curtiz, the studio’s most reliable director, making well over a hundred films in every genre, from The Adventures of Robin Hood to Mildred Pierce and White Christmas.",
      "Casablanca (1942) was made in a hurry, with the script being rewritten during shooting and nobody sure how it would end. It became one of the best-loved films ever made and won Curtiz the Oscar for Best Director. He died in 1962.",
    ]),
  ],
  timeline=[
    ('1886', 'Born in Budapest, 24 December.'),
    ('1926', 'Joins Warner Bros.'),
    ('1938', 'The Adventures of Robin Hood.'),
    ('1942', 'Casablanca.'),
    ('1954', 'White Christmas.'),
    ('1962', 'Dies in Los Angeles, 10 April.'),
  ],
  tidbits=[
    "His mangled English became legendary on set; ‘Bring on the empty horses!’ is attributed to him.",
    "Ingrid Bergman said she didn’t know which man she would end up with while filming.",
  ],
  read=[('Wikipedia', 'https://en.wikipedia.org/wiki/Michael_Curtiz')],
),

'Michael Mann': dict(
  sections=[
    ('Cities at night', [
      "Michael Mann was born in Chicago in 1943, studied at the London Film School, and made his name in television with Miami Vice. His films – Thief, Manhunter, The Last of the Mohicans, The Insider, Collateral – are about professionals, obsession and cities lit at night.",
      "Heat (1995), which he based on a real Chicago detective’s pursuit of a robber, sets Al Pacino’s cop against Robert De Niro’s thief in Los Angeles. It has the first screen scene the two legends shared, over coffee, and a downtown street shootout so realistic it is studied by the military and police.",
    ]),
  ],
  timeline=[
    ('1943', 'Born in Chicago, 5 February.'),
    ('1984', 'Miami Vice, as executive producer.'),
    ('1992', 'The Last of the Mohicans.'),
    ('1995', 'Heat.'),
    ('1999', 'The Insider.'),
    ('2004', 'Collateral.'),
  ],
  tidbits=[
    "Heat is a remake of his own 1989 TV film L.A. Takedown.",
    "In 2022 he published a novel, Heat 2, a prequel and sequel.",
    "The actors trained with live ammunition for the bank-robbery scene.",
  ],
  read=[('Wikipedia', 'https://en.wikipedia.org/wiki/Michael_Mann')],
),

'Michel Gondry': dict(
  sections=[
    ('Handmade dreams', [
      "Michel Gondry was born in Versailles in 1963 and drummed in a band whose videos he animated himself. Björk saw them and hired him, and he went on to make dozens of inventive music videos, for The White Stripes, Daft Punk and The Chemical Brothers among others.",
      "Eternal Sunshine of the Spotless Mind (2004), written by Charlie Kaufman, follows Joel, played by Jim Carrey, as a company erases his memories of his ex-girlfriend Clementine – and as he tries to hide her inside his mind to save her. Gondry built most of the effects in the camera rather than on a computer. The screenplay won the Oscar.",
    ]),
  ],
  timeline=[
    ('1963', 'Born in Versailles, 8 May.'),
    ('1993', 'First video for Björk, Human Behaviour.'),
    ('2002', 'Fell in Love with a Girl, The White Stripes, made in Lego.'),
    ('2004', 'Eternal Sunshine of the Spotless Mind.'),
    ('2006', 'The Science of Sleep.'),
  ],
  tidbits=[
    "The title comes from Alexander Pope’s poem Eloisa to Abelard (1717).",
    "The idea came from his friend, the artist Pierre Bismuth.",
  ],
  read=[('Wikipedia', 'https://en.wikipedia.org/wiki/Michel_Gondry')],
),

'Mike Newell': dict(
  sections=[
    ('Weddings and wiseguys', [
      "Mike Newell was born in St Albans in 1942, trained at Granada Television, and directed television plays for years before films. Four Weddings and a Funeral (1994) made him famous.",
      "Donnie Brasco (1997) tells the true story of FBI agent Joseph Pistone, who spent six years undercover in the New York Mafia, and of the small-time gangster Lefty, played by Al Pacino, who vouched for him and paid for it. Johnny Depp plays the agent caught between two loyalties. Newell later directed Harry Potter and the Goblet of Fire.",
    ]),
  ],
  timeline=[
    ('1942', 'Born in St Albans, 28 March.'),
    ('1994', 'Four Weddings and a Funeral.'),
    ('1997', 'Donnie Brasco.'),
    ('2005', 'Harry Potter and the Goblet of Fire.'),
  ],
  tidbits=[
    "Joseph Pistone’s undercover work led to more than 200 indictments.",
    "‘Fuhgeddaboudit’ gets a whole explanation scene in Donnie Brasco.",
  ],
  read=[('Wikipedia', 'https://en.wikipedia.org/wiki/Mike_Newell_(director)')],
),

'Peter Jackson': dict(
  sections=[
    ('Splatter to Middle-earth', [
      "Peter Jackson was born in Wellington, New Zealand, in 1961. He started making films on a Super 8 camera as a boy and made his first feature, the gory comedy Bad Taste, over four years of weekends. Heavenly Creatures (1994), with Kate Winslet, showed another side.",
      "He persuaded New Line to let him film all of The Lord of the Rings at once: three films, 274 days of shooting across New Zealand, thousands of handmade props, and his Weta Workshop’s effects, including Andy Serkis’s motion-captured Gollum. The Return of the King (2003) won all eleven Oscars it was nominated for, tying the record. He later made The Hobbit trilogy and the Beatles documentary Get Back.",
    ]),
  ],
  timeline=[
    ('1961', 'Born in Pukerua Bay, near Wellington, 31 October.'),
    ('1987', 'Bad Taste.'),
    ('1994', 'Heavenly Creatures.'),
    ('2001–03', 'The Lord of the Rings trilogy.'),
    ('2004', 'Eleven Oscars for The Return of the King.'),
    ('2021', 'The Beatles: Get Back.'),
  ],
  tidbits=[
    "Viggo Mortensen broke two toes kicking an orc helmet in The Two Towers, and the take was kept.",
    "Christopher Lee, who played Saruman, was the only cast member who had met Tolkien.",
    "New Zealand’s tourism still advertises itself as ‘Home of Middle-earth’.",
  ],
  read=[('Wikipedia', 'https://en.wikipedia.org/wiki/Peter_Jackson')],
),

'Richard Linklater': dict(
  sections=[
    ('Time itself', [
      "Richard Linklater was born in Houston in 1960, worked on an offshore oil rig, and taught himself film in Austin, where he founded the Austin Film Society. Slacker (1990) and Dazed and Confused followed people just talking and drifting.",
      "Before Sunrise (1995) is one night in Vienna between an American, Jesse (Ethan Hawke), and a French student, Céline (Julie Delpy), who meet on a train. He returned to them every nine years: Before Sunset in Paris, Before Midnight in Greece, written together with the two actors. He also filmed Boyhood over twelve years with the same boy.",
    ]),
  ],
  timeline=[
    ('1960', 'Born in Houston, 30 July.'),
    ('1990', 'Slacker.'),
    ('1995', 'Before Sunrise.'),
    ('2004', 'Before Sunset.'),
    ('2013', 'Before Midnight.'),
    ('2014', 'Boyhood.'),
  ],
  tidbits=[
    "Before Sunrise grew out of a real night he spent walking and talking with a woman in Philadelphia.",
    "Before Sunset plays out in real time, about 80 minutes.",
  ],
  read=[('Wikipedia', 'https://en.wikipedia.org/wiki/Richard_Linklater')],
),

'Richard Marquand': dict(
  sections=[
    ('The last Jedi of the trilogy', [
      "Richard Marquand was born in Cardiff in 1937, son of a Welsh Labour politician. He made documentaries for the BBC and then features, including the thriller Eye of the Needle (1981), before George Lucas chose him for Return of the Jedi (1983).",
      "It closed the original trilogy: Jabba’s palace, the Ewoks, the speeder bikes on Endor, Luke facing the Emperor and Vader’s redemption. Lucas was closely involved in the shoot. Marquand made Jagged Edge afterwards, and died of a stroke in 1987, aged 49.",
    ]),
  ],
  timeline=[
    ('1937', 'Born in Cardiff, 22 September.'),
    ('1981', 'Eye of the Needle.'),
    ('1983', 'Return of the Jedi.'),
    ('1985', 'Jagged Edge.'),
    ('1987', 'Dies in Kent, 4 September.'),
  ],
  tidbits=[
    "The film was shot under the fake title ‘Blue Harvest’ to keep it secret.",
  ],
  read=[('Wikipedia', 'https://en.wikipedia.org/wiki/Richard_Marquand')],
),

'Richard Schenkman': dict(
  sections=[
    ('The Man from Earth', [
      "Richard Schenkman is an American director and writer who has worked mostly on independent films and television.",
      "The Man from Earth (2007) was written by Jerome Bixby, a science-fiction writer for Star Trek and The Twilight Zone, who finished it on his deathbed in 1998. Almost all of it happens in one room: a professor tells his colleagues at his farewell party that he is a Cro-Magnon man who has lived for 14,000 years. Made for very little money, it spread online through file-sharing – and the producer publicly thanked the pirates.",
    ]),
  ],
  timeline=[
    ('2007', 'The Man from Earth.'),
    ('2017', 'The Man from Earth: Holocene, a sequel.'),
  ],
  tidbits=[
    "Jerome Bixby also wrote the Star Trek episode ‘Mirror, Mirror’.",
    "It was later adapted for the stage.",
  ],
  read=[('Wikipedia', 'https://en.wikipedia.org/wiki/The_Man_from_Earth')],
),

'Sergio Leone': dict(
  sections=[
    ('Spaghetti westerns', [
      "Sergio Leone was born in Rome in 1929, the son of a silent-film director and an actress. He worked as an assistant on Italian and American productions in Rome, including Ben-Hur, before directing.",
      "A Fistful of Dollars (1964), a western remake of Kurosawa’s Yojimbo shot in Spain with a little-known TV actor, Clint Eastwood, invented the ‘spaghetti western’. For a Few Dollars More, The Good, the Bad and the Ugly and Once Upon a Time in the West followed: huge close-ups of eyes, long silences, and Ennio Morricone’s whistles, choirs and electric guitars. He finished with Once Upon a Time in America (1984) and died in 1989.",
    ]),
  ],
  timeline=[
    ('1929', 'Born in Rome, 3 January.'),
    ('1964', 'A Fistful of Dollars.'),
    ('1966', 'The Good, the Bad and the Ugly.'),
    ('1968', 'Once Upon a Time in the West.'),
    ('1984', 'Once Upon a Time in America.'),
    ('1989', 'Dies in Rome, 30 April.'),
  ],
  tidbits=[
    "Kurosawa successfully sued over A Fistful of Dollars.",
    "Morricone wrote some scores before shooting, so Leone could play the music on set.",
    "He and Morricone had been classmates as boys.",
  ],
  read=[('Wikipedia', 'https://en.wikipedia.org/wiki/Sergio_Leone')],
),

'Sidney Lumet': dict(
  sections=[
    ('New York', [
      "Sidney Lumet was born in Philadelphia in 1924 and grew up in New York, a child actor in Yiddish theatre and on Broadway. He directed hundreds of live television dramas before his first film, 12 Angry Men (1957).",
      "He made more than forty films, most of them in New York, about conscience and corrupt institutions. Serpico (1973) is the true story of a cop who refused bribes and was shot after testifying. Dog Day Afternoon (1975), also true, follows a bank robbery in Brooklyn that turns into a media circus. Network followed. He received an honorary Oscar in 2005 and died in 2011.",
    ]),
  ],
  timeline=[
    ('1924', 'Born in Philadelphia, 25 June.'),
    ('1957', '12 Angry Men.'),
    ('1973', 'Serpico.'),
    ('1975', 'Dog Day Afternoon.'),
    ('1976', 'Network.'),
    ('2011', 'Dies in New York, 9 April.'),
  ],
  tidbits=[
    "He wrote Making Movies (1995), one of the best books on directing.",
    "Al Pacino starred in both Serpico and Dog Day Afternoon.",
    "‘Attica! Attica!’ in Dog Day Afternoon was improvised.",
  ],
  read=[('Wikipedia', 'https://en.wikipedia.org/wiki/Sidney_Lumet')],
),

'Steven Spielberg': dict(
  sections=[
    ('The boy with the camera', [
      "Steven Spielberg was born in Cincinnati in 1946 and grew up making films with his father’s 8mm camera. Turned down by film schools, he sneaked onto the Universal lot as a young man and talked his way into directing television.",
      "Jaws (1975), shot at sea with a mechanical shark that kept breaking, became the first summer blockbuster. Close Encounters, Raiders of the Lost Ark, E.T. and Jurassic Park made him the most commercially successful director in history. Schindler’s List (1993) won him Best Picture and Best Director, and Saving Private Ryan another directing Oscar. With Tom Hanks he produced Band of Brothers and The Pacific.",
    ]),
  ],
  quotes=[
    ("I dream for a living.", 'Time magazine cover story, 15 July 1985', 'https://content.time.com/time/subscriber/article/0,33009,959634-3,00.html'),
  ],
  timeline=[
    ('1946', 'Born in Cincinnati, 18 December.'),
    ('1975', 'Jaws.'),
    ('1982', 'E.T. the Extra-Terrestrial.'),
    ('1993', 'Jurassic Park and Schindler’s List.'),
    ('1998', 'Saving Private Ryan.'),
    ('2001', 'Band of Brothers, with Tom Hanks.'),
    ('2022', 'The Fabelmans, about his own childhood.'),
  ],
  tidbits=[
    "He took no salary for Schindler’s List, calling any money from it ‘blood money’, and founded the Shoah Foundation.",
    "The shark in Jaws was nicknamed Bruce, after his lawyer.",
    "He finally finished his college degree in 2002.",
  ],
  read=[('Wikipedia', 'https://en.wikipedia.org/wiki/Steven_Spielberg')],
),
}
