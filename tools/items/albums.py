def S(*paras, h='How the record was made'):
    return [(h, list(paras))]

ITEMS = {

'album-a-saucerful-of-secrets': dict(story=S(
  "Pink Floyd made it between late 1967 and spring 1968 while their leader Syd Barrett was falling apart. David Gilmour, an old friend from Cambridge, joined in January 1968 to cover for him; for a few weeks they were a five-piece, and by April Barrett was gone.",
  "Without his songs, the band turned to long, slow pieces built on mood and sound, like 'Set the Controls for the Heart of the Sun' and the title track. It was also the first album cover by Hipgnosis, the design team that went on to make all their famous sleeves.")),

'album-abbey-road': dict(story=S(
  "After the bitter Get Back sessions early in 1969, the Beatles asked George Martin to produce one more album 'the way we used to'. They recorded through the summer at EMI's studios on Abbey Road, and the album is named after the street outside; at one point it was going to be called Everest.",
  "Side one has 'Come Together', and George Harrison's 'Something' and 'Here Comes the Sun'. Side two runs into a long medley of song fragments that ends with Ringo's only drum solo and 'The End'. On 20 August 1969 all four were in the studio together for the last time.")),

'album-aladdin-sane': dict(story=S(
  "Bowie wrote most of it on the road during his first American tour as Ziggy Stardust in late 1972, and he called it 'Ziggy goes to America'. The original label even listed a city next to each song, where he wrote it.",
  "The sound is harder and stranger than Ziggy: 'The Jean Genie', the doo-wop 'Drive-In Saturday', a fast cover of the Rolling Stones' 'Let's Spend the Night Together', and Mike Garson's wild piano running through it all.")),

'album-all-things-must-pass': dict(story=S(
  "In the Beatles, George Harrison usually got two songs per album, so he had a pile of unused ones. When the band split in 1970 he recorded them all, with Phil Spector co-producing in his huge 'wall of sound' style and friends including Eric Clapton, Ringo Starr, Billy Preston and Badfinger.",
  "The result was the first triple album by a solo rock artist and a huge hit. The cover shows Harrison sitting among garden gnomes at Friar Park, his new home. 'My Sweet Lord' later cost him a plagiarism case, when a court ruled he had unconsciously copied 'He's So Fine'.")),

'album-another-side-of-bob-dylan': dict(story=S(
  "Dylan wrote most of these songs on a trip to Europe in the spring of 1964 and recorded all eleven in one night in New York, with a bottle of wine and a few friends in the studio. You can hear him laughing and fluffing lines.",
  "The protest songs are gone. Instead there are love songs, jokes and 'My Back Pages', in which he says he was older when he was preaching and younger now. Folk fans who wanted a spokesman felt betrayed.")),

'album-are-you-experienced': dict(story=S(
  "In 1966 Chas Chandler, the bassist of the Animals, found Jimi Hendrix playing in a Greenwich Village club and brought him to London. He put him in a trio with bassist Noel Redding and drummer Mitch Mitchell, and they recorded this debut in odd hours between gigs in late 1966 and early 1967.",
  "Released in the UK in May 1967, it got to number two, kept off the top only by Sgt. Pepper. A month later Hendrix set his guitar on fire at the Monterey Pop Festival and became famous in America too.")),

'album-blackstar': dict(story=S(
  "Bowie made Blackstar in New York in 2015 in complete secrecy, with his long-time producer Tony Visconti and a young jazz band led by saxophonist Donny McCaslin. He knew he had cancer; almost no one else did.",
  "It is full of death and goodbyes: in the video for 'Lazarus' he sings from a hospital bed. He died two days after it came out, and only then did people understand what they had been listening to."),
  said=[("His death was no different from his life – a work of Art. He made Blackstar for us, his parting gift.", "Tony Visconti, producer, January 2016", None)]),

'album-blonde-on-blonde': dict(story=S(
  "Sessions in New York with the Hawks were not working, so in February 1966 the producer Bob Johnston took Dylan to Nashville, where some of the best session players in the country waited for him, sometimes for hours, while he finished writing lyrics in the studio.",
  "They caught what Dylan called 'that thin, that wild mercury sound': 'Visions of Johanna', 'Just Like a Woman', 'I Want You', and 'Sad-Eyed Lady of the Lowlands', recorded in the early hours of the morning, which takes up a whole side.")),

'album-blood-on-the-tracks': dict(story=S(
  "Dylan recorded it in New York in September 1974, while his marriage to Sara was coming apart. Just before release he decided some songs sounded too bare and re-recorded five of them in Minneapolis in December with local musicians his brother found.",
  "It is often called his great break-up album, though he has always denied it is about his own life. 'Tangled Up in Blue', 'Simple Twist of Fate', 'Idiot Wind' and 'Shelter from the Storm' are all here."),
  said=[("A lot of people tell me they enjoyed that album. It's hard for me to relate to that. I mean, people enjoying that type of pain.", "Bob Dylan, radio interview with Mary Travers, 1975", None)]),

'album-blue': dict(story=S(
  "Joni Mitchell wrote these songs after leaving Graham Nash and travelling around Europe, including weeks living in the caves of Matala on Crete, which turns up in 'Carey'. Back in Los Angeles she recorded them with a few friends, among them James Taylor on guitar.",
  "It is almost painfully open: songs about love, freedom, loneliness and a daughter she had given up for adoption years before. 'A Case of You' and 'River' are here."),
  said=[("The Blue album, there's hardly a dishonest note in the vocals. At that period of my life, I had no personal defenses.", "Joni Mitchell, interview with Cameron Crowe, Rolling Stone, 1979", None)]),

'album-bringing-it-all-back-home': dict(story=S(
  "Recorded in three days in January 1965, it is the album where Dylan plugged in. Side one has a rock band behind him, and songs like 'Subterranean Homesick Blues' and 'Maggie's Farm' that sound like a chain of jokes and images. Side two is acoustic and even stranger: 'Mr. Tambourine Man', 'It's Alright, Ma (I'm Only Bleeding)' and 'It's All Over Now, Baby Blue'.",
  "That summer he played electric at the Newport Folk Festival, and the folk world split over him.")),

'album-coda': dict(story=S(
  "After John Bonham died in September 1980, the other three ended Led Zeppelin. They still owed Atlantic Records one album, so Jimmy Page went through the tapes and put together eight tracks from 1970 to 1978.",
  "It includes a live 'We're Gonna Groove' from the Royal Albert Hall, the drum showcase 'Bonzo's Montreux', and 'Wearing and Tearing', a fast punk-style song from the In Through the Out Door sessions. It came out in November 1982.")),

'album-diamond-dogs': dict(story=S(
  "Bowie wanted to stage George Orwell's Nineteen Eighty-Four as a musical, but Orwell's widow refused permission. He turned the songs into an album about a ruined future city instead, keeping '1984' and 'Big Brother'.",
  "With Mick Ronson gone, Bowie played much of the guitar himself. The cover by Guy Peellaert shows him as half man, half dog.")),

'album-heroes': dict(story=S(
  "Recorded in the summer of 1977 at Hansa studio in West Berlin, a few hundred metres from the Wall, with Brian Eno and Tony Visconti. It is the only album of Bowie's 'Berlin trilogy' made entirely in that city.",
  "The title song is about two lovers meeting by the Wall; Bowie later said he was inspired partly by seeing Visconti with a girlfriend there. In 1987 he sang it at a concert in West Berlin and fans in the East gathered on the other side of the Wall to listen. When he died, the German government thanked him for helping bring the Wall down.")),

'album-highway-61-revisited': dict(story=S(
  "Dylan recorded it in New York in the summer of 1965, mostly with a full rock band, right around his famous electric set at the Newport Folk Festival. It is named after the highway that runs from his home state of Minnesota down to New Orleans, the road of the blues.",
  "'Like a Rolling Stone' opens it; 'Ballad of a Thin Man' mocks a reporter who does not understand what is happening; and it ends with the eleven-minute 'Desolation Row', the one acoustic song.")),

'album-houses-of-the-holy': dict(story=S(
  "Zeppelin's fifth album was the first with a real title, and the band were in a playful mood: funk in 'The Crunge', reggae in 'D'yer Mak'er', and the gentle 'The Rain Song'. The title song itself was left off and turned up two years later on Physical Graffiti.",
  "Hipgnosis photographed the cover at the Giant's Causeway in Northern Ireland, with naked children climbing the stones, coloured afterwards.")),

'album-hunky-dory': dict(story=S(
  "Bowie wrote most of it on piano at home in Beckenham, just before he became famous. It moves from music-hall pop to cabaret and rock, with Mick Ronson's string arrangements and Rick Wakeman's piano.",
  "It includes tributes to three heroes, Bob Dylan, Andy Warhol and Lou Reed, and 'Kooks', written for his newborn son. It sold slowly at first and only took off after Ziggy Stardust made him a star.")),

'album-in-through-the-out-door': dict(story=S(
  "Recorded in late 1978 at ABBA's Polar Studios in Stockholm. Jimmy Page and John Bonham were struggling, so John Paul Jones and Robert Plant wrote much of it, and Jones's keyboards lead the way.",
  "'All My Love' is Plant's song for his son Karac, who died in 1977. The album came in a plain brown paper bag; inside was one of six different cover photos.")),

'album-kind-of-blue': dict(story=S(
  "Miles Davis brought the band into Columbia's studio in New York for two sessions in March and April 1959 with only sketches: scales and simple outlines instead of chord changes. Most of what you hear is first takes.",
  "The band was John Coltrane, Cannonball Adderley, Bill Evans (Wynton Kelly on one track), Paul Chambers and Jimmy Cobb. This 'modal' approach gave the soloists space, and it is the best-selling jazz album ever made."),
  said=[("There is a Japanese visual art in which the artist is forced to be spontaneous.", "Bill Evans, liner notes to Kind of Blue, 1959", None)]),

'album-led-zeppelin-ii': dict(story=S(
  "Most of it was recorded in snatches during the band's non-stop American tours of 1969, in studios in London, New York, Los Angeles and Vancouver, sometimes in a single afternoon off. Eddie Kramer mixed it in two days.",
  "It knocked the Beatles' Abbey Road off the top of the US chart. Several songs borrowed heavily from old blues records; the band later settled a case with Willie Dixon over 'Whole Lotta Love'.")),

'album-led-zeppelin-iii': dict(story=S(
  "After two years of touring, Robert Plant and Jimmy Page went to Bron-Yr-Aur, a cottage in the Welsh hills without electricity, and wrote acoustic songs by the fire. Fans expecting thunder got folk on half the record.",
  "The other half still roars: 'Immigrant Song' and the slow blues 'Since I've Been Loving You'. The original cover had a cardboard wheel you could turn to change the pictures in the holes.")),

'album-led-zeppelin-iv': dict(story=S(
  "Recorded largely at Headley Grange, an old poorhouse in Hampshire, using the Rolling Stones' mobile studio parked outside. The band could play anywhere in the building; John Bonham's drums for 'When the Levee Breaks' were recorded in the stairwell.",
  "It has 'Black Dog', 'Rock and Roll', 'Going to California' and 'Stairway to Heaven', and Sandy Denny duets with Plant on 'The Battle of Evermore', the only guest singer on any Zeppelin album. It is one of the best-selling albums ever.")),

'album-led-zeppelin': dict(story=S(
  "Jimmy Page and his new band recorded it in about 36 hours at Olympic Studios in London in October 1968, just weeks after they first played together, and paid for it themselves. That gave them the power to sign a big deal with Atlantic on their own terms.",
  "It mixes heavy blues, folk and psychedelia: 'Good Times Bad Times', 'Dazed and Confused', 'Babe I'm Gonna Leave You', 'Communication Breakdown'. A descendant of Count Zeppelin threatened to sue over the name.")),

'album-low': dict(story=S(
  "Bowie left Los Angeles in 1976 to get away from cocaine and recorded most of Low at the Château d'Hérouville near Paris, finishing it in Berlin. Side one is short, broken pop songs like 'Sound and Vision'; side two is long, slow instrumentals with Brian Eno, such as 'Warszawa'.",
  "His record company hated it. It became one of the most influential records of the next decade, and Philip Glass later turned it into a symphony.")),

'album-meddle': dict(story=S(
  "Pink Floyd started 1971 with no songs. They spent weeks recording random sounds and fragments, which they called 'Nothings', and slowly stitched the best into a single 23-minute piece, 'Echoes'.",
  "Side one has the bass-heavy 'One of These Days' and 'Seamus', with a howling dog. Later that year they played 'Echoes' in the empty Roman amphitheatre at Pompeii for the film Live at Pompeii.")),

'album-pet-sounds': dict(story=S(
  "After a breakdown in 1964, Brian Wilson stopped touring with the Beach Boys and stayed in Los Angeles to write. Inspired by the Beatles' Rubber Soul, he set out to make an album with no filler, recording the backing tracks with top session players while the band toured Japan.",
  "He used bicycle bells, French horn, theremin and barking dogs, and wrote with Tony Asher about growing up and losing innocence. Capitol were unsure about it and rushed out a greatest-hits album soon after.")),

'album-physical-graffiti': dict(story=S(
  "The band recorded eight new songs at Headley Grange in 1974, found they had too much for one record, and filled out a double album with unreleased tracks going back to 1970. It was their first release on their own label, Swan Song.",
  "'Kashmir' was written after Plant drove through the desert in southern Morocco. The sleeve shows two tenement buildings on St Marks Place in New York's East Village, with cut-out windows.")),

'album-presence': dict(story=S(
  "In August 1975 Robert Plant was badly hurt in a car crash on the Greek island of Rhodes. The tour was cancelled, and the band recorded Presence in about eighteen days at Musicland Studios in Munich, with Plant singing from a wheelchair.",
  "It is their hardest, most guitar-heavy record, with no keyboards and no acoustic songs. The Hipgnosis cover shows people around a mysterious black object.")),

'album-purple-rain': dict(story=S(
  "Prince recorded it with his band, the Revolution, as the soundtrack to his first film. Three songs, including the title track, were recorded live at a benefit show at First Avenue, a club in Minneapolis, in August 1983, and polished later.",
  "It spent 24 weeks at number one in the US and won an Oscar for Best Original Song Score. 'Darling Nikki' upset Tipper Gore so much that she started the campaign that led to 'Parental Advisory' stickers.")),

'album-revolver': dict(story=S(
  "Recorded in the spring of 1966, just before the Beatles' last tour, Revolver is where the studio became their instrument. Strings on 'Eleanor Rigby', Indian music on 'Love You To', a brass band on 'Got to Get You into My Life', and on 'Tomorrow Never Knows', John Lennon asked for his voice to sound like the Dalai Lama chanting from a mountaintop.",
  "In 2022 it was remixed using new software, developed for Peter Jackson's Get Back, that could pull apart instruments recorded on the same track.")),

'album-rubber-soul': dict(story=S(
  "Made in about four weeks in October and November 1965 to be in shops for Christmas, it is the album where the Beatles started to sound like grown-ups: 'Norwegian Wood' with George Harrison's sitar, 'In My Life', 'Nowhere Man', 'Michelle', 'Girl'.",
  "The title is a joke on 'plastic soul', a phrase McCartney said he had heard used about white singers copying Black music. The stretched cover photo happened by accident when a slide was projected at an angle.")),

'album-rumours': dict(story=S(
  "Fleetwood Mac recorded it in 1976, mostly in Sausalito, California, while John and Christine McVie were divorcing, Lindsey Buckingham and Stevie Nicks were breaking up, and Mick Fleetwood's marriage was ending too. They wrote songs about each other and sang them together.",
  "'The Chain' is the only song credited to all five. It has sold more than 40 million copies.")),

'album-scary-monsters-and-super-creeps': dict(story=S(
  "Recorded in New York and London in 1980 with Tony Visconti, at the end of Bowie's experimental years. It mixes the art-rock of Berlin with sharp pop.",
  "'Ashes to Ashes' brings back Major Tom from 'Space Oddity', now a junkie, and its video, starring the Blitz Kids of London's New Romantic clubs, was one of the most expensive ever made at the time. It was his last album for RCA.")),

'album-sgt-peppers-lonely-hearts-club-band': dict(story=S(
  "After they stopped touring in 1966, the Beatles spent about five months in the studio, from November 1966 to April 1967. McCartney had the idea of pretending to be another band, so they could try anything. The first songs recorded, 'Strawberry Fields Forever' and 'Penny Lane', were released as a single instead.",
  "'A Day in the Life' ends with a forty-piece orchestra climbing from its lowest to its highest note, then a single piano chord that rings for about forty seconds. It was one of the first rock albums with the lyrics printed on the sleeve, and won the Grammy for Album of the Year.")),

'album-space-oddity': dict(story=S(
  "Bowie's second album was first called simply David Bowie, like his first. The title song, about an astronaut drifting away from Earth, came out as a single days before Apollo 11, and the BBC played it during its coverage of the landing.",
  "Tony Visconti produced the album, but turned down the single, thinking it a cheap gimmick; Gus Dudgeon produced it, with Rick Wakeman on Mellotron.")),

'album-station-to-station': dict(story=S(
  "Recorded in Los Angeles in late 1975, when Bowie was living on cocaine, milk and peppers and was so far gone that he later said he could hardly remember making it. He invented a new character, the cold, elegant Thin White Duke.",
  "The ten-minute title track starts with the sound of a train and turns from German electronic music to funk. It pointed the way to his Berlin albums.")),

'album-the-dark-side-of-the-moon': dict(story=S(
  "Pink Floyd played the whole suite live for a year before recording it at Abbey Road between June 1972 and January 1973. Roger Waters wrote about the things that drive people mad: time, money, war, travel and death, with their lost friend Syd Barrett in the background.",
  "The spoken voices were people around the studio, answering questions Waters wrote on cards. Clare Torry improvised the wordless singing on 'The Great Gig in the Sky' in a few takes. It stayed on the US album chart for more than 900 weeks.")),

'album-the-doors': dict(story=S(
  "The Doors recorded their first album in about a week in August 1966 at Sunset Sound in Los Angeles, with producer Paul Rothchild. With no bass player, Ray Manzarek played the bass lines with his left hand on a keyboard bass.",
  "Elektra advertised it on a billboard on Sunset Strip, probably the first time a rock band got one. 'Light My Fire', mostly written by guitarist Robby Krieger, was cut down for radio and went to number one.")),

'album-the-freewheelin-bob-dylan': dict(story=S(
  "Recorded over a year from April 1962 to April 1963, when Dylan was just 21. His first album was mostly covers; this one is mostly his own songs, and some of the most famous he ever wrote: 'Blowin' in the Wind', 'Masters of War', 'A Hard Rain's A-Gonna Fall', 'Don't Think Twice, It's All Right'.",
  "The cover photo shows him walking down a snowy Greenwich Village street with his girlfriend Suze Rotolo on his arm.")),

'album-the-piper-at-the-gates-of-dawn': dict(story=S(
  "Pink Floyd recorded their first album at Abbey Road in early 1967, at the same time as the Beatles were making Sgt. Pepper down the corridor. Syd Barrett wrote almost all of it: fairy-tale songs about gnomes, bikes and cats, next to long space-rock jams like 'Interstellar Overdrive' and 'Astronomy Domine'.",
  "It is the only album fully led by Barrett before drugs and illness took him away.")),

'album-the-times-they-are-a-changin': dict(story=S(
  "Recorded in the autumn of 1963 and released in January 1964, this is Dylan's most serious protest album. Every song is his own: about racism, poverty, war and the generation gap.",
  "That August he had sung 'Only a Pawn in Their Game', about the murder of Medgar Evers, at the March on Washington, where Martin Luther King gave his 'I Have a Dream' speech.")),

'album-the-wall': dict(story=S(
  "On the 1977 tour, playing to huge, rowdy stadium crowds, Roger Waters spat at a fan in Montreal and was shocked at himself. He imagined building a wall between the band and the audience, and turned that into a rock opera about a star called Pink who walls himself off from the world.",
  "During the tense sessions keyboard player Rick Wright was pushed out of the band. 'Another Brick in the Wall, Part 2' used a choir of children from Islington Green School in London. In 1990 Waters staged The Wall in Berlin, where the real Wall had just fallen.")),

'album-ummagumma': dict(story=S(
  "A double album: one disc of the band live in 1969, and one studio disc on which each of the four members got half a side to make whatever he liked, from Rick Wright's piano pieces to Roger Waters's 'Several Species of Small Furry Animals Gathered Together in a Cave and Grooving with a Pict'.",
  "The cover by Hipgnosis has a picture within a picture within a picture. The band themselves later said they did not think much of the studio half.")),

'album-young-americans': dict(story=S(
  "In August 1974 Bowie went to Sigma Sound in Philadelphia, home of Philly soul, to make a soul record with a young guitarist, Carlos Alomar, and backing singers including Luther Vandross. He called the result 'plastic soul'.",
  "In January 1975 he recorded two more songs in New York with John Lennon, including 'Fame', his first US number one. Later that year he became one of the first white artists to appear on the TV show Soul Train.")),

'album-ziggy-stardust': dict(story=S(
  "Recorded at Trident Studios in London in late 1971 and early 1972 with the Spiders from Mars: Mick Ronson, Trevor Bolder and Woody Woodmansey. It tells, loosely, of Ziggy, an alien rock star who comes to Earth five years before it ends, and is destroyed by fame.",
  "The cover was shot at night on Heddon Street, off Regent Street; there is a plaque there now. A year later, on stage at the Hammersmith Odeon in July 1973, Bowie announced that this was the last show, and Ziggy was gone.")),
}
