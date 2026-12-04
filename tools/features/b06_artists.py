"""Features: music artists (batch 6). No lyrics anywhere: quotes are only things said in interviews."""
WQ = lambda n: 'https://en.wikiquote.org/wiki/' + n
W = lambda n: 'https://en.wikipedia.org/wiki/' + n
FEATURES = {

'The Beatles': dict(
  sections=[
    ('Liverpool and Hamburg', [
      "John Lennon met Paul McCartney at a church fete in Woolton, Liverpool, on 6 July 1957. Paul brought in George Harrison; drummers came and went. In Hamburg’s red-light clubs they played eight-hour nights, which turned them into a tight live band. Ringo Starr joined in 1962, just before their first single, Love Me Do, with George Martin producing.",
    ]),
    ('Seven years', [
      "Beatlemania took Britain in 1963 and America in February 1964, when 73 million people watched them on The Ed Sullivan Show. They stopped touring in 1966 to work in the studio, and in four years made Revolver, Sgt. Pepper’s Lonely Hearts Club Band, the White Album and Abbey Road, changing what a rock record could be. They split in 1970. Lennon was shot dead in New York in 1980, and George died in 2001.",
    ]),
  ],
  quotes=[
    ("We’re more popular than Jesus now.", 'John Lennon, to Maureen Cleave, London Evening Standard, March 1966 – it caused record burnings in the American South', WQ('John_Lennon')),
    ("The Beatles saved the world from boredom.", 'widely attributed to George Harrison', WQ('George_Harrison')),
  ],
  timeline=[
    ('1957', 'John meets Paul, 6 July.'),
    ('1960–62', 'Hamburg.'),
    ('1962', 'Ringo joins; Love Me Do.'),
    ('1964', 'The Ed Sullivan Show.'),
    ('1966', 'Revolver; last concert, San Francisco.'),
    ('1967', 'Sgt. Pepper’s Lonely Hearts Club Band.'),
    ('1969', 'Abbey Road; rooftop concert.'),
    ('1970', 'The split.'),
  ],
  tidbits=[
    "Their last public performance was on the roof of Apple’s London office, 30 January 1969.",
    "Yesterday came to Paul in a dream; its working title was ‘Scrambled Eggs’.",
    "Now and Then, finished in 2023 with the help of machine learning to separate John’s voice, won a Grammy.",
  ],
  read=[('Wikipedia', W('The_Beatles'))],
),

'George Harrison': dict(
  sections=[
    ('The quiet one', [
      "George Harrison was born in Liverpool in 1943, the son of a bus conductor. He joined the Quarrymen at fifteen and became the Beatles’ lead guitarist. On the set of Help! he picked up a sitar, met Ravi Shankar, and brought Indian music and philosophy into the band, from Norwegian Wood to Within You Without You.",
      "Lennon and McCartney left little room for his songs, so they piled up. All Things Must Pass (1970) was a triple album. In 1971 he organised the Concert for Bangladesh, the first great benefit concert. He financed Monty Python’s Life of Brian when its backers pulled out, formed the Traveling Wilburys with Dylan, Petty, Orbison and Jeff Lynne, survived a knife attack at home in 1999, and died of cancer in 2001.",
    ]),
  ],
  timeline=[
    ('1943', 'Born in Liverpool, 25 February.'),
    ('1965', 'First plays sitar on Norwegian Wood.'),
    ('1969', 'Something and Here Comes the Sun on Abbey Road.'),
    ('1970', 'All Things Must Pass.'),
    ('1971', 'Concert for Bangladesh.'),
    ('1988', 'Traveling Wilburys.'),
    ('2001', 'Dies in Los Angeles, 29 November.'),
  ],
  tidbits=[
    "Frank Sinatra called Something one of the greatest love songs.",
    "He mortgaged his house to fund Life of Brian, calling it the most expensive cinema ticket ever.",
    "His ashes were scattered in the Ganges and Yamuna at Varanasi.",
  ],
  read=[('Wikipedia', W('George_Harrison'))],
),

'Jimi Hendrix': dict(
  sections=[
    ('Four years', [
      "Johnny Allen Hendrix was born in Seattle in 1942 and grew up poor; his first guitar was a one-string ukulele. He served briefly as a paratrooper, then backed the Isley Brothers and Little Richard on the chitlin’ circuit. Chas Chandler of the Animals heard him in Greenwich Village and brought him to London in 1966, where he formed the Experience with Noel Redding and Mitch Mitchell.",
      "Within months Clapton, Townshend and the Beatles came to watch. At Monterey in 1967 he set his guitar on fire. Three albums in two years – Are You Experienced, Axis: Bold as Love, Electric Ladyland – and a Woodstock-closing Star-Spangled Banner remade the electric guitar. He died in London on 18 September 1970, aged 27.",
    ]),
  ],
  timeline=[
    ('1942', 'Born in Seattle, 27 November.'),
    ('1966', 'Moves to London; the Experience forms.'),
    ('1967', 'Are You Experienced; Monterey.'),
    ('1968', 'Electric Ladyland.'),
    ('1969', 'Woodstock.'),
    ('1970', 'Dies in London, 18 September.'),
  ],
  tidbits=[
    "He played a right-handed guitar upside down, left-handed.",
    "He built Electric Lady Studios in New York, still in use.",
    "All Along the Watchtower is a Bob Dylan song; Dylan later played it Hendrix’s way.",
  ],
  read=[('Wikipedia', W('Jimi_Hendrix'))],
),

'Joni Mitchell': dict(
  sections=[
    ('Saskatoon to Laurel Canyon', [
      "Roberta Joan Anderson was born in Fort Macleod, Alberta, in 1943 and grew up in Saskatoon. Polio at nine left her left hand weak, so she invented her own open guitar tunings, around fifty of them. She sang in Toronto coffeehouses, married and divorced Chuck Mitchell, and moved to Laurel Canyon in Los Angeles.",
      "Blue (1971), written in a raw period after leaving Graham Nash, is often named the greatest album by a woman, or by anyone. She then followed her own way into jazz with Court and Spark, Hejira and Mingus. A brain aneurysm in 2015 took away her ability to speak and play; she relearned, and returned to the stage at Newport in 2022.",
    ]),
  ],
  quotes=[
    ("At that period of my life, I had no personal defenses. I felt like a cellophane wrapper on a pack of cigarettes.", 'on making Blue, interview with Cameron Crowe, Rolling Stone, 1979', WQ('Joni_Mitchell')),
  ],
  timeline=[
    ('1943', 'Born in Fort Macleod, Alberta, 7 November.'),
    ('1968', 'Song to a Seagull.'),
    ('1971', 'Blue.'),
    ('1974', 'Court and Spark.'),
    ('1976', 'Hejira.'),
    ('2022', 'Returns at the Newport Folk Festival.'),
  ],
  tidbits=[
    "She painted most of her own album covers.",
    "She wrote Woodstock without going to the festival; she watched it on TV in a hotel room.",
    "She gave up a daughter for adoption in 1965 and found her again in 1997.",
  ],
  read=[('Wikipedia', W('Joni_Mitchell'))],
),

'Joan Baez': dict(
  sections=[
    ('The voice', [
      "Joan Baez was born on Staten Island in 1941 to a Mexican-born physicist father and a Scottish mother, both Quakers. Teased at school for her brown skin, she found her voice young. At the 1959 Newport Folk Festival, aged eighteen, she became a star overnight, singing old ballads in a pure soprano.",
      "She sang We Shall Overcome at the March on Washington in 1963, marched with Martin Luther King, was jailed for blocking a draft office, and invited an unknown Bob Dylan on stage, launching him. She founded an institute for non-violence and sang at Woodstock while pregnant. She retired from touring in 2019.",
    ]),
  ],
  quotes=[
    ("Action is the antidote to despair.", 'her best-known saying, repeated in interviews over the decades', WQ('Joan_Baez')),
  ],
  timeline=[
    ('1941', 'Born on Staten Island, 9 January.'),
    ('1959', 'Newport Folk Festival.'),
    ('1963', 'March on Washington.'),
    ('1967', 'Jailed for draft-board protest.'),
    ('1975', 'Diamonds & Rust.'),
    ('2019', 'Final tour.'),
  ],
  tidbits=[
    "Diamonds & Rust is about her relationship with Dylan.",
    "She was on the cover of Time in 1962.",
    "In later life she paints portraits of people she admires.",
  ],
  read=[('Wikipedia', W('Joan_Baez'))],
),

'David Bowie': dict(
  sections=[
    ('Starman', [
      "David Robert Jones was born in Brixton, London, in 1947. A school fight left one pupil permanently dilated, so his eyes looked different colours. He tried mod bands and mime before Space Oddity (1969) arrived in time for the Moon landing.",
      "In 1972 he became Ziggy Stardust, an alien rock star, and killed him off on stage a year later. He became the Thin White Duke, moved to Berlin and made Low, ‘Heroes’ and Lodger with Brian Eno, then pop hits with Let’s Dance. He kept reinventing until the end: Blackstar came out on his 69th birthday, 8 January 2016, and he died of cancer two days later. Almost nobody had known he was ill.",
    ]),
  ],
  timeline=[
    ('1947', 'Born in Brixton, 8 January.'),
    ('1969', 'Space Oddity.'),
    ('1972', 'Ziggy Stardust.'),
    ('1977', 'Low and ‘Heroes’, in Berlin.'),
    ('1983', 'Let’s Dance.'),
    ('2016', 'Blackstar; dies in New York, 10 January.'),
  ],
  tidbits=[
    "He changed his name because Davy Jones of the Monkees was already famous.",
    "In 1997 he sold ‘Bowie Bonds’ backed by future royalties.",
    "He turned down a knighthood in 2003.",
  ],
  read=[('Wikipedia', W('David_Bowie'))],
),

'Led Zeppelin': dict(
  sections=[
    ('The hammer of the gods', [
      "Jimmy Page, a busy session guitarist, formed Led Zeppelin in 1968 from the ashes of the Yardbirds, with bassist and arranger John Paul Jones, singer Robert Plant and drummer John Bonham. The name came from a joke that they would go down like a lead balloon.",
      "They mixed Chicago blues, English folk and Moroccan modes with huge volume and Bonham’s thunderous drums. Their untitled fourth album (1971) holds Stairway to Heaven, Black Dog and When the Levee Breaks. They refused to release singles in Britain and broke box-office records on American tours. When Bonham died in 1980 they disbanded rather than replace him.",
    ]),
  ],
  timeline=[
    ('1968', 'The band forms in London.'),
    ('1969', 'Led Zeppelin and Led Zeppelin II.'),
    ('1971', 'The fourth album, with Stairway to Heaven.'),
    ('1975', 'Physical Graffiti.'),
    ('1980', 'John Bonham dies; the band ends.'),
    ('2007', 'One-off reunion at the O2 Arena, London.'),
  ],
  tidbits=[
    "Their manager Peter Grant negotiated 90% of the gate for them, unheard of then.",
    "Stairway to Heaven was never released as a single.",
    "Some 20 million people applied for tickets to the 2007 reunion.",
  ],
  read=[('Wikipedia', W('Led_Zeppelin'))],
),

'The Doors': dict(
  sections=[
    ('Venice Beach', [
      "Jim Morrison and Ray Manzarek had studied film at UCLA. In the summer of 1965 they met on Venice Beach, and Morrison sang Manzarek the poems he had been writing. With guitarist Robby Krieger and drummer John Densmore they became the Doors, named after Aldous Huxley’s The Doors of Perception.",
      "They had no bass player; Manzarek played the bass lines on a keyboard with his left hand. Light My Fire, mostly written by Krieger, went to number one in 1967. Morrison’s mix of poetry, theatre and danger got him arrested on stage in New Haven and charged in Miami. He died in Paris in 1971, aged 27, and is buried in Père Lachaise.",
    ]),
  ],
  quotes=[
    ("I’m interested in anything about revolt, disorder, chaos, especially activity that seems to have no meaning.", 'Jim Morrison, in the biography he wrote for Elektra Records, 1967', WQ('Jim_Morrison')),
  ],
  timeline=[
    ('1965', 'Morrison and Manzarek meet on Venice Beach.'),
    ('1967', 'The Doors; Light My Fire.'),
    ('1967', 'Morrison arrested on stage in New Haven.'),
    ('1971', 'L.A. Woman; Morrison dies in Paris, 3 July.'),
  ],
  tidbits=[
    "They were banned from The Ed Sullivan Show after Morrison sang a line he had promised to change.",
    "Oliver Stone’s film The Doors (1991) starred Val Kilmer.",
  ],
  read=[('Wikipedia', W('The_Doors'))],
),

'Bob Marley & the Wailers': dict(
  sections=[
    ('Trenchtown', [
      "Robert Nesta Marley was born in Nine Mile, Jamaica, in 1945, to a Black Jamaican mother and a white father he barely knew. He grew up in Trenchtown, Kingston, and formed the Wailers with Peter Tosh and Bunny Wailer in 1963, singing ska and then rocksteady and reggae.",
      "Chris Blackwell of Island Records signed them in 1972, and Catch a Fire took reggae to the world. Marley became a Rastafarian voice for the poor and for Africa. Gunmen shot him at home in 1976, two days before a peace concert; he played anyway. Exodus (1977) followed. In 1980 he performed at Zimbabwe’s independence. He died of melanoma in 1981, aged 36, and was given a state funeral.",
    ]),
  ],
  timeline=[
    ('1945', 'Born in Nine Mile, Jamaica, 6 February.'),
    ('1963', 'The Wailers form.'),
    ('1973', 'Catch a Fire.'),
    ('1976', 'Survives an assassination attempt.'),
    ('1977', 'Exodus.'),
    ('1978', 'One Love Peace Concert.'),
    ('1981', 'Dies in Miami, 11 May.'),
  ],
  tidbits=[
    "At the 1978 One Love concert he joined the hands of two rival political leaders on stage.",
    "The melanoma was found under a toenail after a football injury.",
    "Legend, his greatest-hits album, has stayed on the US charts for decades.",
  ],
  read=[('Wikipedia', W('Bob_Marley'))],
),

'Metallica': dict(
  sections=[
    ('Thrash', [
      "Drummer Lars Ulrich, a Danish tennis player’s son, put an ad in a Los Angeles paper in 1981; singer-guitarist James Hetfield answered. With Kirk Hammett and bassist Cliff Burton they made Kill ’Em All, Ride the Lightning and Master of Puppets, defining thrash metal.",
      "Burton was killed in 1986 when their tour bus crashed in Sweden. The black, self-titled album of 1991, with Enter Sandman and Nothing Else Matters, sold over 30 million copies. Their documentary Some Kind of Monster (2004) showed the band in group therapy. In 2013 they played a concert in Antarctica.",
    ]),
  ],
  timeline=[
    ('1981', 'The band forms in Los Angeles.'),
    ('1983', 'Kill ’Em All.'),
    ('1986', 'Master of Puppets; Cliff Burton dies.'),
    ('1991', 'Metallica, ‘the Black Album’.'),
    ('2013', 'Plays in Antarctica.'),
  ],
  tidbits=[
    "They are the only band to have played on all seven continents in one year.",
    "Master of Puppets found a new generation through Stranger Things in 2022.",
  ],
  read=[('Wikipedia', W('Metallica'))],
),

'Jefferson Airplane': dict(
  sections=[
    ('San Francisco', [
      "Marty Balin opened a club, the Matrix, in San Francisco in 1965 and built Jefferson Airplane around it with guitarist Paul Kantner, Jorma Kaukonen and Jack Casady. In 1966 Grace Slick joined from the Great Society, bringing two songs: Somebody to Love and White Rabbit, Alice in Wonderland retold as a drug trip.",
      "Surrealistic Pillow (1967) made them the first San Francisco band to break nationally and the sound of the Summer of Love. They played Monterey, Woodstock and Altamont, and later became Jefferson Starship.",
    ]),
  ],
  timeline=[
    ('1965', 'The band forms in San Francisco.'),
    ('1966', 'Grace Slick joins.'),
    ('1967', 'Surrealistic Pillow.'),
    ('1969', 'Woodstock; Volunteers.'),
    ('1974', 'Becomes Jefferson Starship.'),
  ],
  tidbits=[
    "Jerry Garcia of the Grateful Dead played on Surrealistic Pillow and is credited as ‘spiritual adviser’.",
    "They played Woodstock at dawn on the Sunday morning.",
  ],
  read=[('Wikipedia', W('Jefferson_Airplane'))],
),

'The Who': dict(
  sections=[
    ('Maximum R&B', [
      "Pete Townshend, Roger Daltrey and John Entwistle grew up in Shepherd’s Bush, London; Keith Moon joined in 1964. The mods adopted them. One night at the Railway Hotel, Townshend broke his guitar on the low ceiling by accident, then smashed it on purpose, and destruction became part of the act.",
      "Townshend wrote My Generation (1965), then the rock opera Tommy (1969) about a ‘deaf, dumb and blind’ pinball champion, and Who’s Next (1971), where synthesizers drive Baba O’Riley and Won’t Get Fooled Again. Moon died in 1978 and Entwistle in 2002; Townshend and Daltrey played on.",
    ]),
  ],
  timeline=[
    ('1964', 'Keith Moon joins; first guitar-smashing.'),
    ('1965', 'My Generation.'),
    ('1969', 'Tommy; Woodstock.'),
    ('1971', 'Who’s Next.'),
    ('1973', 'Quadrophenia.'),
    ('1978', 'Keith Moon dies.'),
  ],
  tidbits=[
    "At Woodstock Townshend knocked the activist Abbie Hoffman off the stage with his guitar.",
    "They once held the record for the loudest concert in the world.",
    "Townshend’s hearing damage came largely from the stage volume.",
  ],
  read=[('Wikipedia', W('The_Who'))],
),

'Amy Winehouse': dict(
  sections=[
    ('Camden', [
      "Amy Winehouse was born in Southgate, London, in 1983 into a family full of jazz lovers; her father, a taxi driver, sang Sinatra around the house. She went to stage school and signed a record deal as a teenager. Frank (2003), jazz-soaked and sharp-tongued, was nominated for the Mercury Prize.",
      "Back to Black (2006), produced by Mark Ronson and Salaam Remi with the Dap-Kings band, used 1960s girl-group soul for songs about heartbreak and addiction. It won five Grammys. Her struggles with addiction played out in the tabloids. She died at home in Camden in July 2011, aged 27.",
    ]),
  ],
  timeline=[
    ('1983', 'Born in Southgate, London, 14 September.'),
    ('2003', 'Frank.'),
    ('2006', 'Back to Black.'),
    ('2008', 'Five Grammys.'),
    ('2011', 'Dies in Camden, 23 July.'),
  ],
  tidbits=[
    "Her last recording was a duet with Tony Bennett, Body and Soul.",
    "A statue of her stands in Camden Market.",
    "The documentary Amy (2015) won an Oscar.",
  ],
  read=[('Wikipedia', W('Amy_Winehouse'))],
),

'Prateek Kuhad': dict(
  sections=[
    ('Jaipur to the world', [
      "Prateek Kuhad was born in Jaipur and studied economics and maths in New York before returning to India to make music. He writes quiet, intimate songs in Hindi and English with an acoustic guitar.",
      "cold/mess (2018) became an independent hit, and in 2019 Barack Obama put it on his list of favourite songs of the year. He signed to Elektra Records and toured widely.",
    ]),
  ],
  timeline=[
    ('2015', 'In Tokens & Charms.'),
    ('2018', 'cold/mess.'),
    ('2019', 'On Barack Obama’s year-end playlist.'),
    ('2022', 'The Way That Lovers Do.'),
  ],
  tidbits=[
    "He won the grand prize of the International Songwriting Competition in 2016 with Tune Kaha.",
  ],
  read=[('Wikipedia', W('Prateek_Kuhad'))],
),

'Strings': dict(
  sections=[
    ('Karachi', [
      "Strings were formed in Karachi in 1988 by college students, with Bilal Maqsood and Faisal Kapadia at the core. After early hits and a break, they came back in 2000 with Duur, which made them one of the biggest pop-rock bands in South Asia.",
      "Najane Kyun was used on the Hindi soundtrack of Spider-Man 2 (2004). In 2023, after 35 years, Bilal and Faisal announced the end of the band.",
    ]),
  ],
  timeline=[
    ('1988', 'Formed in Karachi.'),
    ('2000', 'Duur.'),
    ('2004', 'Najane Kyun on Spider-Man 2.'),
    ('2023', 'The band ends.'),
  ],
  tidbits=[
    "Bilal Maqsood is the son of the Pakistani writer and humorist Anwar Maqsood.",
  ],
  read=[('Wikipedia', W('Strings_(band)'))],
),

'Khruangbin': dict(
  sections=[
    ('Houston', [
      "Khruangbin is a trio from Houston: Laura Lee on bass, Mark Speer on guitar and Donald ‘DJ’ Johnson on drums. Speer and Johnson played together in a Houston church band, and Speer met Lee through a friend. Their name means ‘airplane’, literally ‘engine fly’, in Thai.",
      "Their mostly instrumental music grew out of Speer and Lee’s love of 1960s and 70s Thai funk cassettes, mixed with dub, soul and surf guitar. Their debut, The Universe Smiles Upon You (2015), was recorded in a barn in Texas.",
    ]),
  ],
  timeline=[
    ('2010', 'The trio forms.'),
    ('2015', 'The Universe Smiles Upon You.'),
    ('2018', 'Con Todo El Mundo.'),
    ('2020', 'Texas Sun, with Leon Bridges.'),
  ],
  tidbits=["Laura Lee and Mark Speer often play wearing wigs."],
  read=[('Wikipedia', W('Khruangbin'))],
),

'Crosby, Stills, Nash & Young': dict(
  sections=[
    ('Four voices', [
      "David Crosby from the Byrds, Stephen Stills from Buffalo Springfield and Graham Nash from the Hollies first sang together in a Laurel Canyon living room in 1968, and found a harmony none had had before. Their first album won the Grammy for best new artist.",
      "Neil Young joined in 1969 for Woodstock – their second gig. Déjà Vu (1970) followed, and after the Kent State shootings Young wrote Ohio, recorded and released within weeks. Their egos made the group famously unstable; they split and reunited for decades.",
    ]),
  ],
  timeline=[
    ('1968', 'Crosby, Stills and Nash first sing together.'),
    ('1969', 'Crosby, Stills & Nash; Neil Young joins; Woodstock.'),
    ('1970', 'Déjà Vu; Ohio.'),
    ('1974', 'Stadium reunion tour.'),
  ],
  tidbits=[
    "The famous first harmony is said to have happened in Joni Mitchell’s or Cass Elliot’s living room; each telling differs.",
    "Teach Your Children was written by Nash.",
  ],
  read=[('Wikipedia', W('Crosby,_Stills,_Nash_&_Young'))],
),

'Rachana Dahal': dict(
  sections=[
    ('Janmadaag', [
      "Rachana Dahal is a Nepali singer-songwriter whose quiet, acoustic songs mix personal grief with questions about faith and society. Her 2021 album Janmadaag includes Hey Bhagawan, a song that asks God why, sung in the voice of someone in the middle of loss. Her work found listeners through streaming and social media rather than the usual Nepali music channels.",
    ]),
  ],
  timeline=[('2021', 'Janmadaag.')],
  tidbits=["Janmadaag means ‘birthmark’ in Nepali."],
  read=[('Spotify', 'https://open.spotify.com/search/Rachana%20Dahal')],
),

'Velvet Revolver': dict(
  sections=[
    ('Contraband', [
      "Velvet Revolver formed in 2002 when three former Guns N’ Roses members – Slash, Duff McKagan and Matt Sorum – joined guitarist Dave Kushner and Stone Temple Pilots singer Scott Weiland. Their first album, Contraband (2004), went straight to number one in the US, and Slither won a Grammy. Weiland left in 2008 and died in 2015.",
    ]),
  ],
  tidbits=["Scott Weiland rejoined Stone Temple Pilots after leaving the band."],
  timeline=[('2002', 'Formed in Los Angeles.'), ('2004', 'Contraband.'), ('2005', 'Grammy for Slither.'), ('2007', 'Libertad.'), ('2008', 'Weiland leaves.')],
  read=[('Wikipedia', W('Velvet_Revolver'))],
),

'The Animals': dict(
  sections=[
    ('Newcastle', [
      "The Animals came from Newcastle upon Tyne, led by Eric Burdon’s deep blues voice and Alan Price’s organ. In 1964 they recorded The House of the Rising Sun, an old American folk song about a house of ill repute in New Orleans, in one take. Four and a half minutes long, it went to number one in Britain and the US.",
      "Their bassist Chas Chandler later discovered Jimi Hendrix in New York and brought him to London.",
    ]),
  ],
  timeline=[('1963', 'The band forms in Newcastle.'), ('1964', 'The House of the Rising Sun.'), ('1965', 'We Gotta Get Out of This Place.'), ('1966', 'Chas Chandler leaves to manage Hendrix.')],
  tidbits=["Bob Dylan, who had recorded the song himself, is said to have gone electric partly after hearing their version."],
  read=[('Wikipedia', W('The_Animals'))],
),

'The Beach Boys': dict(
  sections=[
    ('Hawthorne, California', [
      "Brian, Dennis and Carl Wilson, their cousin Mike Love and friend Al Jardine started in Hawthorne, California, in 1961. Only Dennis actually surfed, but their harmonies made surfing a national dream: Surfin’ U.S.A., I Get Around, California Girls.",
      "Brian stopped touring after a breakdown in 1964 and stayed in the studio. Pet Sounds (1966), with God Only Knows and Wouldn’t It Be Nice, used the studio as an instrument and pushed the Beatles towards Sgt. Pepper. Good Vibrations followed. The unfinished Smile album became rock’s most famous lost record until Brian completed it in 2004.",
    ]),
  ],
  said=[
    ("God Only Knows is one of the few songs that reduces me to tears every time I hear it.", 'Paul McCartney, BBC Radio 1, 2007', W('God_Only_Knows')),
  ],
  timeline=[
    ('1961', 'The band forms in Hawthorne.'),
    ('1964', 'Brian stops touring.'),
    ('1966', 'Pet Sounds; Good Vibrations.'),
    ('1967', 'Smile is shelved.'),
    ('2004', 'Brian Wilson completes Smile.'),
  ],
  tidbits=[
    "Their father, Murry Wilson, managed them and was famously harsh.",
    "Good Vibrations was recorded in pieces across several studios over months.",
  ],
  read=[('Wikipedia', W('The_Beach_Boys'))],
),

'Miles Davis': dict(
  sections=[
    ('Birth of the cool', [
      "Miles Davis was born in Alton, Illinois, in 1926, the son of a prosperous dentist, and got his first trumpet at thirteen. He went to New York to study at Juilliard and instead found Charlie Parker, playing in his quintet at nineteen.",
      "He changed jazz again and again: cool jazz with Birth of the Cool, hard bop, then modal jazz on Kind of Blue (1959), recorded with John Coltrane, Cannonball Adderley and Bill Evans in two sessions with almost no rehearsal. It is the best-selling jazz album ever. Bitches Brew (1970) plugged jazz into rock and funk. He died in 1991.",
    ]),
  ],
  timeline=[
    ('1926', 'Born in Alton, Illinois, 26 May.'),
    ('1944', 'Moves to New York; plays with Charlie Parker.'),
    ('1957', 'Birth of the Cool released as an album.'),
    ('1959', 'Kind of Blue.'),
    ('1970', 'Bitches Brew.'),
    ('1991', 'Dies in Santa Monica, 28 September.'),
  ],
  tidbits=[
    "The musicians on Kind of Blue saw most of the tunes for the first time at the session.",
    "He played with his back to the audience, which some took as rudeness.",
    "He was also a serious painter in his last decade.",
  ],
  read=[('Wikipedia', W('Miles_Davis'))],
),

'Prince': dict(
  sections=[
    ('Minneapolis', [
      "Prince Rogers Nelson was born in Minneapolis in 1958, named after his father’s jazz trio. He taught himself dozens of instruments and signed with Warner Bros. at nineteen on condition he produce himself; he played almost every instrument on his first album.",
      "Purple Rain (1984), the album and the film, made him a superstar. He fought Warner over ownership of his music, wrote ‘slave’ on his cheek and changed his name to an unpronounceable symbol in 1993. He released music constantly, wrote hits for others like Nothing Compares 2 U, and died at his Paisley Park studio in 2016.",
    ]),
  ],
  timeline=[
    ('1958', 'Born in Minneapolis, 7 June.'),
    ('1978', 'For You.'),
    ('1984', 'Purple Rain.'),
    ('1987', 'Sign o’ the Times.'),
    ('1993', 'Changes his name to a symbol.'),
    ('2007', 'Super Bowl halftime show in the rain.'),
    ('2016', 'Dies at Paisley Park, 21 April.'),
  ],
  tidbits=[
    "His Super Bowl show in 2007 ended with Purple Rain in an actual downpour.",
    "His vault at Paisley Park holds thousands of unreleased songs.",
    "He wrote Manic Monday for the Bangles under the name Christopher.",
  ],
  read=[('Wikipedia', W('Prince_(musician)'))],
),

'Fleetwood Mac': dict(
  sections=[
    ('From blues to Rumours', [
      "Fleetwood Mac began in London in 1967 as Peter Green’s blues band, named after drummer Mick Fleetwood and bassist John McVie. Green wrote Albatross and Black Magic Woman, then left as his mental health broke down. Christine McVie joined on keyboards.",
      "In 1974 Fleetwood heard Lindsey Buckingham and Stevie Nicks and hired them both. Rumours (1977) was written while John and Christine McVie divorced and Buckingham and Nicks broke up, so the songs – Go Your Own Way, Dreams, Don’t Stop – are the couples singing to each other. It is one of the bestselling albums ever made.",
    ]),
  ],
  timeline=[
    ('1967', 'Formed by Peter Green in London.'),
    ('1970', 'Peter Green leaves.'),
    ('1975', 'Buckingham and Nicks join; Fleetwood Mac.'),
    ('1977', 'Rumours.'),
    ('1979', 'Tusk.'),
    ('2022', 'Christine McVie dies.'),
  ],
  tidbits=[
    "Dreams returned to the charts in 2020 after a TikTok video of a man skateboarding with cranberry juice.",
    "Rumours won the Grammy for Album of the Year.",
  ],
  read=[('Wikipedia', W('Fleetwood_Mac'))],
),
}
FEATURES = {k: v for k, v in FEATURES.items() if v}
