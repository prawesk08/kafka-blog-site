"""Features: classic authors (batch 2). Book lines come only from works published before 1931 (public domain in
the US), in public-domain or my own translations. Later writers get spoken words only."""
WQ = lambda n: 'https://en.wikiquote.org/wiki/' + n
FEATURES = {

'Anton Chekhov': dict(
  sections=[
    ('The doctor from Taganrog', [
      "Chekhov was born in 1860 in Taganrog, on the Sea of Azov, the grandson of a serf and the son of a grocer who beat his children. When the shop failed the family fled to Moscow, and Anton, still at school, stayed behind and paid his own way. In Moscow he studied medicine and wrote hundreds of comic sketches for magazines to keep the family fed.",
      "He became a doctor and never really stopped being one. In 1890, already ill with tuberculosis, he crossed Siberia to the prison island of Sakhalin and carried out a census of its convicts. Back home he treated peasants for free during the cholera years.",
    ]),
    ('Stories and plays', [
      "His stories, like The Lady with the Dog (1899), end without endings: people realise something, and life goes on. His four great plays, The Seagull, Uncle Vanya, Three Sisters and The Cherry Orchard, did the same for the theatre. In 1901 he married the actress Olga Knipper. He died in 1904 at a spa in Badenweiler, aged 44, after asking for champagne.",
    ]),
  ],
  quotes=[
    ("Medicine is my lawful wife and literature is my mistress. When I get tired of one I spend the night with the other.", 'letter to Alexei Suvorin, 11 September 1888, tr. Constance Garnett', WQ('Anton_Chekhov')),
    ("One must not put a loaded rifle on the stage if no one is thinking of firing it.", 'letter to Alexander Lazarev, 1 November 1889', WQ('Anton_Chekhov')),
    ("Brevity is the sister of talent.", 'letter to his brother Alexander, 11 April 1889', WQ('Anton_Chekhov')),
    ("I am in mourning for my life. I am unhappy.", 'Masha’s first line in The Seagull (1896)', WQ('Anton_Chekhov')),
  ],
  timeline=[
    ('1860', 'Born in Taganrog, 29 January.'),
    ('1884', 'Qualifies as a doctor in Moscow.'),
    ('1890', 'Travels across Siberia to Sakhalin.'),
    ('1896', 'The Seagull fails in St Petersburg; succeeds in Moscow two years later.'),
    ('1899', 'The Lady with the Dog.'),
    ('1904', 'The Cherry Orchard; dies in Badenweiler, 15 July.'),
  ],
  tidbits=[
    "His body was carried back to Moscow in a railway wagon marked ‘For oysters’.",
    "Tolstoy loved his stories and is said to have told him his plays were even worse than Shakespeare’s.",
    "‘Chekhov’s gun’, the rule about the loaded rifle, comes from his letters.",
    "He wrote more than 500 stories, many of them as ‘Antosha Chekhonte’.",
  ],
  read=[('Wikipedia', 'https://en.wikipedia.org/wiki/Anton_Chekhov'), ('His letters, free (Project Gutenberg)', 'https://www.gutenberg.org/ebooks/6408')],
),

'Leo Tolstoy': dict(
  sections=[
    ('The count of Yasnaya Polyana', [
      "Tolstoy was born in 1828 on his family estate at Yasnaya Polyana, south of Moscow, and lost both parents as a child. He gambled and drank as a young man, then served as an officer in the Caucasus and at the siege of Sevastopol, which he turned into his first famous stories.",
      "In 1862 he married Sophia Behrs, who copied out War and Peace by hand again and again. War and Peace (1869) and Anna Karenina (1878) made him the most famous novelist in the world.",
    ]),
    ('The prophet', [
      "Then he turned against his own success. He went through a spiritual crisis, wrote A Confession, preached non-violence, simple living and a Christianity without a church, gave up meat and tried to give away his copyrights. The Orthodox Church excommunicated him in 1901. His ideas reached a young lawyer in South Africa, Mohandas Gandhi, who wrote to him.",
      "In November 1910, aged 82, he left home secretly at night, fell ill on the train and died at the little station of Astapovo, with reporters camped outside.",
    ]),
  ],
  quotes=[
    ("Happy families are all alike; every unhappy family is unhappy in its own way.", 'Anna Karenina (1878), opening line, tr. Constance Garnett', WQ('Leo_Tolstoy')),
    ("All, everything that I understand, I understand only because I love.", 'War and Peace (1869)', WQ('Leo_Tolstoy')),
    ("It is amazing how complete is the delusion that beauty is goodness.", 'The Kreutzer Sonata (1889)', 'https://www.britannica.com/quotes/Leo-Tolstoy'),
  ],
  said=[
    ("The greatest of all novelists – for what else can we call the author of War and Peace?", 'Virginia Woolf, ‘The Russian Point of View’ (1925)', WQ('Leo_Tolstoy')),
  ],
  timeline=[
    ('1828', 'Born at Yasnaya Polyana, 9 September.'),
    ('1855', 'Sevastopol Sketches.'),
    ('1862', 'Marries Sophia Behrs.'),
    ('1869', 'War and Peace.'),
    ('1878', 'Anna Karenina.'),
    ('1901', 'Excommunicated by the Orthodox Church.'),
    ('1910', 'Leaves home; dies at Astapovo station, 20 November.'),
  ],
  tidbits=[
    "Sophia copied War and Peace out by hand several times as he revised it.",
    "Gandhi named his commune in South Africa ‘Tolstoy Farm’.",
    "He was nominated for the Nobel Prize many times and never won.",
    "Late in life he learned to ride a bicycle, at 67.",
  ],
  read=[('Wikipedia', 'https://en.wikipedia.org/wiki/Leo_Tolstoy')],
),

'Jane Austen': dict(
  sections=[
    ('The rectory at Steventon', [
      "Jane Austen was born in 1775 in Steventon, Hampshire, the seventh of eight children of a clergyman. She had almost no formal schooling but read freely in her father’s library, and as a teenager wrote wild comic sketches to make her family laugh. Her sister Cassandra was her closest friend all her life.",
      "She never married. She accepted one proposal, from a wealthy family friend, and withdrew her acceptance the next morning.",
    ]),
    ('Six novels', [
      "From the cottage at Chawton, writing on a small table and hiding her pages when the door creaked, she published Sense and Sensibility (1811), Pride and Prejudice (1813), Mansfield Park (1814) and Emma (1815), all anonymously, ‘By a Lady’. Northanger Abbey and Persuasion came out after her death in Winchester in 1817, aged 41.",
      "She wrote about a few families in a country village, about money and marriage, with an irony so quiet that readers still argue about how sharp it is.",
    ]),
  ],
  quotes=[
    ("It is a truth universally acknowledged, that a single man in possession of a good fortune, must be in want of a wife.", 'Pride and Prejudice (1813), opening line', WQ('Jane_Austen')),
    ("Emma Woodhouse, handsome, clever, and rich, with a comfortable home and happy disposition, seemed to unite some of the best blessings of existence.", 'Emma (1815), opening', WQ('Jane_Austen')),
    ("The person, be it gentleman or lady, who has not pleasure in a good novel, must be intolerably stupid.", 'Northanger Abbey (1817)', WQ('Jane_Austen')),
    ("What dreadful hot weather we have! It keeps one in a continual state of inelegance.", 'letter to Cassandra, 18 September 1796', WQ('Jane_Austen')),
    ("I am going to take a heroine whom no one but myself will much like.", 'on Emma, as remembered in her nephew’s Memoir of Jane Austen (1870)', WQ('Jane_Austen')),
  ],
  said=[
    ("That young lady had a talent for describing the involvements and feelings and characters of ordinary life which is to me the most wonderful I ever met with.", 'Sir Walter Scott, his journal, 1826', WQ('Jane_Austen')),
  ],
  timeline=[
    ('1775', 'Born in Steventon, Hampshire, 16 December.'),
    ('1809', 'Moves to Chawton.'),
    ('1811', 'Sense and Sensibility.'),
    ('1813', 'Pride and Prejudice.'),
    ('1815', 'Emma, dedicated (by request) to the Prince Regent.'),
    ('1817', 'Dies in Winchester, 18 July.'),
  ],
  tidbits=[
    "None of her novels carried her name while she lived.",
    "Cassandra burned most of her letters after her death.",
    "Emma was dedicated to the Prince Regent, whom she disliked, because his librarian made it clear he expected it.",
    "Her face is on the Bank of England’s £10 note.",
  ],
  read=[('Wikipedia', 'https://en.wikipedia.org/wiki/Jane_Austen'), ('Her letters, free (Project Gutenberg)', 'https://www.gutenberg.org/ebooks/42078')],
),

'Emily Brontë': dict(
  sections=[
    ('The moors', [
      "Emily Brontë was born in 1818 in Thornton, Yorkshire, and grew up in the parsonage at Haworth on the edge of the moors. Her mother and two elder sisters died when she was small. With Charlotte, Anne and their brother Branwell she invented whole imaginary kingdoms, and she kept writing about her own, Gondal, all her life.",
      "She hated being away from home. A spell as a teacher and nine months at a school in Brussels with Charlotte were the longest she ever spent away from the moors.",
    ]),
    ('Ellis Bell', [
      "In 1846 the sisters paid to publish a book of poems as Currer, Ellis and Acton Bell. It sold two copies. A year later, Wuthering Heights came out under the name Ellis Bell, a novel of wild love and revenge that shocked its first reviewers.",
      "In September 1848 she caught a cold at Branwell’s funeral. It became tuberculosis, she refused to see a doctor until the end, and she died on 19 December 1848, aged 30. Her dog Keeper walked behind her coffin.",
    ]),
  ],
  quotes=[
    ("Whatever our souls are made of, his and mine are the same.", 'Catherine, Wuthering Heights (1847)', WQ('Emily_Brontë')),
    ("I cannot live without my life! I cannot live without my soul!", 'Heathcliff, Wuthering Heights (1847)', WQ('Emily_Brontë')),
    ("No coward soul is mine.", 'first line of her last known poem (1846)', WQ('Emily_Brontë')),
  ],
  said=[
    ("Stronger than a man, simpler than a child, her nature stood alone.", 'Charlotte Brontë, Biographical Notice of Ellis and Acton Bell (1850)', WQ('Emily_Brontë')),
    ("Miss Emily was considerably less brilliant than her sister but much more sympathetic.", 'Louise de Bassompierre, her schoolmate in Brussels', WQ('Emily_Brontë')),
  ],
  timeline=[
    ('1818', 'Born in Thornton, Yorkshire, 30 July.'),
    ('1820', 'The family moves to Haworth.'),
    ('1842', 'Studies in Brussels with Charlotte.'),
    ('1846', 'Poems by Currer, Ellis and Acton Bell.'),
    ('1847', 'Wuthering Heights.'),
    ('1848', 'Dies at Haworth, 19 December.'),
  ],
  tidbits=[
    "The sisters’ book of poems sold two copies in its first year.",
    "Reviewers assumed ‘Ellis Bell’ was a man.",
    "She is said to have once punished her dog Keeper with her bare fists, and nursed him afterwards.",
    "Kate Bush wrote Wuthering Heights on her birthday, 30 July.",
  ],
  read=[('Wikipedia', 'https://en.wikipedia.org/wiki/Emily_Brontë')],
),

'Mark Twain': dict(
  sections=[
    ('The river', [
      "Samuel Clemens was born in 1835 in Florida, Missouri, and grew up in Hannibal, on the Mississippi. He left school at eleven, worked as a printer, then trained as a steamboat pilot. His pen name comes from the river: ‘mark twain’ was the leadsman’s call for two fathoms, safe water.",
      "The Civil War closed the river. He went west to Nevada and California, failed at silver mining and became a newspaper humorist. The Celebrated Jumping Frog of Calaveras County (1865) made his name.",
    ]),
    ('Huck', [
      "The Innocents Abroad, Tom Sawyer and Life on the Mississippi followed, then Adventures of Huckleberry Finn (1884), told in a poor boy’s own voice as he floats down the river with Jim, a man escaping slavery. Libraries banned it as coarse; writers have called it the beginning of American literature.",
      "Bad investments bankrupted him in the 1890s and he paid his debts with a lecture tour around the world. He lost his daughter Susy and his wife Livy. He was born in a year of Halley’s Comet, said he expected to go out with it, and died in 1910, the day after it was closest to the Sun.",
    ]),
  ],
  quotes=[
    ("Persons attempting to find a motive in this narrative will be prosecuted; persons attempting to find a moral in it will be banished; persons attempting to find a plot in it will be shot.", 'notice at the front of Huckleberry Finn (1884)', WQ('Mark_Twain')),
    ("All right, then, I’ll go to hell.", 'Huck, deciding not to betray Jim, Huckleberry Finn, chapter 31', WQ('Mark_Twain')),
    ("Be respectful to your superiors, if you have any.", '‘Advice to Youth’, speech in Boston, 1882', 'https://interestingliterature.com/2015/04/29/15-great-sourced-mark-twain-quotes/'),
    ("‘Classic.’ A book which people praise and don’t read.", 'Following the Equator (1897)', 'https://www.britannica.com/quotes/Mark-Twain'),
    ("The report of my death was an exaggeration.", 'to a reporter, New York Journal, 1897', WQ('Mark_Twain')),
  ],
  said=[
    ("All modern American literature comes from one book by Mark Twain called Huckleberry Finn.", 'Ernest Hemingway, Green Hills of Africa (1935)', WQ('Mark_Twain')),
  ],
  timeline=[
    ('1835', 'Born in Florida, Missouri, 30 November.'),
    ('1859', 'Licensed as a Mississippi steamboat pilot.'),
    ('1865', 'The Jumping Frog.'),
    ('1876', 'The Adventures of Tom Sawyer.'),
    ('1884', 'Adventures of Huckleberry Finn (US edition 1885).'),
    ('1895', 'Round-the-world lecture tour to pay his debts.'),
    ('1910', 'Dies in Redding, Connecticut, 21 April.'),
  ],
  tidbits=[
    "The Concord Public Library banned Huckleberry Finn in 1885 as ‘trash’.",
    "He was one of the first writers to hand a publisher a typewritten manuscript.",
    "Most ‘Mark Twain quotes’ online are not his; he said much less than he is credited with.",
    "He and Nikola Tesla were friends.",
  ],
  read=[('Wikipedia', 'https://en.wikipedia.org/wiki/Mark_Twain'), ('Twain Quotes, the sourced database', 'http://www.twainquotes.com/')],
),

'Oscar Wilde': dict(
  sections=[
    ('Dublin, Oxford, London', [
      "Oscar Wilde was born in Dublin in 1854 to a surgeon father and a poet mother who wrote as ‘Speranza’. He won prizes at Trinity College and at Oxford, where he decorated his rooms with blue china and announced himself an aesthete. In 1882 he lectured across America for a year.",
      "He married Constance Lloyd in 1884 and wrote the fairy tales of The Happy Prince (1888) for their two sons. Then came his only novel, The Picture of Dorian Gray (1890), and four society comedies, ending with The Importance of Being Earnest (1895).",
    ]),
    ('Reading Gaol', [
      "In 1895, at the height of his fame, he sued the Marquess of Queensberry, father of his lover Lord Alfred Douglas, for libel. He lost, was prosecuted for ‘gross indecency’ and sentenced to two years’ hard labour. In prison he wrote the long letter De Profundis; after his release he wrote The Ballad of Reading Gaol under his prisoner’s number, C.3.3.",
      "Broken in health and money, he died in a cheap Paris hotel in 1900, aged 46.",
    ]),
  ],
  quotes=[
    ("There is no such thing as a moral or an immoral book. Books are well written, or badly written. That is all.", 'preface to The Picture of Dorian Gray (1891)', WQ('Oscar_Wilde')),
    ("We are all in the gutter, but some of us are looking at the stars.", 'Lady Windermere’s Fan (1892)', WQ('Oscar_Wilde')),
    ("I can resist everything except temptation.", 'Lady Windermere’s Fan (1892)', WQ('Oscar_Wilde')),
    ("The truth is rarely pure and never simple.", 'The Importance of Being Earnest (1895)', WQ('Oscar_Wilde')),
    ("Yet each man kills the thing he loves.", 'The Ballad of Reading Gaol (1898)', WQ('Oscar_Wilde')),
  ],
  timeline=[
    ('1854', 'Born in Dublin, 16 October.'),
    ('1882', 'Lecture tour of America.'),
    ('1888', 'The Happy Prince and Other Tales.'),
    ('1890', 'The Picture of Dorian Gray.'),
    ('1895', 'The Importance of Being Earnest; trials and prison.'),
    ('1898', 'The Ballad of Reading Gaol.'),
    ('1900', 'Dies in Paris, 30 November.'),
  ],
  tidbits=[
    "The first night of Earnest was on Valentine’s Day 1895; three months later he was in prison.",
    "His tomb in Père Lachaise was covered with lipstick kisses until a glass barrier went up in 2011.",
    "He was pardoned posthumously in 2017 under the UK’s ‘Turing law’.",
  ],
  read=[('Wikipedia', 'https://en.wikipedia.org/wiki/Oscar_Wilde')],
),

'Henry David Thoreau': dict(
  sections=[
    ('Concord', [
      "Thoreau was born in Concord, Massachusetts, in 1817, studied at Harvard, and spent much of his life working in the family pencil business, surveying land and walking. Ralph Waldo Emerson was his friend and mentor.",
      "On 4 July 1845 he moved into a small cabin he had built himself beside Walden Pond, on Emerson’s land, and lived there for two years, two months and two days. Walden (1854) is the record: a book about living simply and paying close attention.",
    ]),
    ('One night in jail', [
      "In 1846 he refused to pay a poll tax to a government that supported slavery and the war on Mexico, and spent a night in jail until someone, probably his aunt, paid it. The essay that came out of it, later called Civil Disobedience, was read by Tolstoy, Gandhi and Martin Luther King Jr. He died of tuberculosis in 1862, aged 44.",
    ]),
  ],
  quotes=[
    ("I went to the woods because I wished to live deliberately, to front only the essential facts of life.", 'Walden (1854)', WQ('Henry_David_Thoreau')),
    ("The mass of men lead lives of quiet desperation.", 'Walden (1854)', WQ('Henry_David_Thoreau')),
    ("If a man does not keep pace with his companions, perhaps it is because he hears a different drummer.", 'Walden (1854)', WQ('Henry_David_Thoreau')),
    ("Simplify, simplify.", 'Walden (1854)', WQ('Henry_David_Thoreau')),
    ("I did not know we had ever quarrelled.", 'asked on his deathbed whether he had made his peace with God, as his friends remembered it', WQ('Henry_David_Thoreau')),
  ],
  said=[
    ("The country knows not yet, or in the least part, how great a son it has lost.", 'Ralph Waldo Emerson, eulogy, 1862', WQ('Henry_David_Thoreau')),
  ],
  timeline=[
    ('1817', 'Born in Concord, Massachusetts, 12 July.'),
    ('1837', 'Graduates from Harvard.'),
    ('1845', 'Moves to Walden Pond on Independence Day.'),
    ('1846', 'A night in jail for not paying the poll tax.'),
    ('1849', '‘Resistance to Civil Government’.'),
    ('1854', 'Walden.'),
    ('1862', 'Dies in Concord, 6 May.'),
  ],
  tidbits=[
    "His cabin cost $28.12½ to build, and he listed every item.",
    "He improved the family’s pencils, which were among the best made in America.",
    "Walden sold only about 2,000 copies in his lifetime.",
  ],
  read=[('Wikipedia', 'https://en.wikipedia.org/wiki/Henry_David_Thoreau'), ('Walden, free (Project Gutenberg)', 'https://www.gutenberg.org/ebooks/205')],
),

'John Keats': dict(
  sections=[
    ('From medicine to poetry', [
      "Keats was born in London in 1795, the son of a stable keeper. His father died when he was eight and his mother when he was fourteen. He trained as a surgeon at Guy’s Hospital and qualified, then gave it up for poetry. Reviewers mocked his first books and his class.",
    ]),
    ('One year', [
      "In 1818 he nursed his brother Tom through tuberculosis until Tom died, and fell in love with his neighbour Fanny Brawne. In 1819, in a few months, he wrote the odes – to a Nightingale, on a Grecian Urn, on Melancholy, To Autumn – and The Eve of St Agnes, collected in the 1820 volume on my shelf.",
      "By then he had tuberculosis himself. He sailed to Rome for the warmer air and died there on 23 February 1821, aged 25. He asked that his gravestone carry no name, only ‘Here lies one whose name was writ in water’.",
    ]),
  ],
  quotes=[
    ("Beauty is truth, truth beauty, – that is all / Ye know on earth, and all ye need to know.", 'Ode on a Grecian Urn (1820)', WQ('John_Keats')),
    ("I am certain of nothing but of the holiness of the Heart’s affections and the truth of Imagination.", 'letter to Benjamin Bailey, 22 November 1817', WQ('John_Keats')),
    ("If Poetry comes not as naturally as the Leaves to a tree it had better not come at all.", 'letter to John Taylor, 27 February 1818', WQ('John_Keats')),
    ("Negative Capability, that is when man is capable of being in uncertainties, Mysteries, doubts, without any irritable reaching after fact & reason.", 'letter to his brothers, December 1817', WQ('John_Keats')),
    ("Season of mists and mellow fruitfulness.", 'To Autumn (1820), first line', WQ('John_Keats')),
  ],
  said=[
    ("He has outsoared the shadow of our night.", 'Percy Bysshe Shelley, Adonais, his elegy for Keats (1821)', WQ('John_Keats')),
  ],
  timeline=[
    ('1795', 'Born in London, 31 October.'),
    ('1816', 'Qualifies as an apothecary-surgeon; turns to poetry.'),
    ('1818', 'Endymion; his brother Tom dies.'),
    ('1819', 'The great odes.'),
    ('1820', 'Lamia, Isabella, The Eve of St. Agnes, and Other Poems.'),
    ('1821', 'Dies in Rome, 23 February.'),
  ],
  tidbits=[
    "He wrote Ode to a Nightingale in a single morning under a plum tree in Hampstead.",
    "The house where he died, by the Spanish Steps in Rome, is now a museum.",
    "His letters are read almost as much as his poems.",
  ],
  read=[('Wikipedia', 'https://en.wikipedia.org/wiki/John_Keats')],
),

'John Milton': dict(
  sections=[
    ('Poet and pamphleteer', [
      "Milton was born in London in 1608 and studied at Cambridge, where fellow students called him ‘the Lady of Christ’s’. For twenty years he put poetry aside for politics, writing pamphlets for divorce, for a free press in Areopagitica (1644), and for the execution of Charles I. He served Cromwell’s government as its secretary for foreign tongues.",
    ]),
    ('Blind', [
      "By 1652 he was completely blind. After the monarchy returned in 1660 he was briefly jailed and lucky to escape execution. In disgrace and darkness he dictated Paradise Lost, line by line, to whoever would write it down. It came out in 1667, the war in heaven and the fall of Adam and Eve in blank verse, with a Satan so magnificent that readers have argued about him ever since. He died in 1674.",
    ]),
  ],
  quotes=[
    ("The mind is its own place, and in it self / Can make a Heav’n of Hell, a Hell of Heav’n.", 'Satan, Paradise Lost, Book I (1667)', WQ('John_Milton')),
    ("Better to reign in Hell, than serve in Heav’n.", 'Satan, Paradise Lost, Book I (1667)', WQ('John_Milton')),
    ("Give me the liberty to know, to utter, and to argue freely according to conscience, above all liberties.", 'Areopagitica (1644)', WQ('John_Milton')),
    ("They also serve who only stand and wait.", 'sonnet on his blindness (c. 1655)', WQ('John_Milton')),
  ],
  said=[
    ("The reason Milton wrote in fetters when he wrote of Angels & God, and at liberty when of Devils & Hell, is because he was a true Poet and of the Devil’s party without knowing it.", 'William Blake, The Marriage of Heaven and Hell (1790)', WQ('John_Milton')),
  ],
  timeline=[
    ('1608', 'Born in London, 9 December.'),
    ('1644', 'Areopagitica.'),
    ('1649', 'Secretary for foreign tongues to the Council of State.'),
    ('1652', 'Totally blind.'),
    ('1667', 'Paradise Lost, in ten books.'),
    ('1674', 'Second edition in twelve books; dies in London, 8 November.'),
  ],
  tidbits=[
    "He was paid £5 for Paradise Lost, and another £5 later.",
    "Andrew Marvell helped save him from the scaffold after 1660.",
    "Philip Pullman took the title His Dark Materials from Book II.",
  ],
  read=[('Wikipedia', 'https://en.wikipedia.org/wiki/John_Milton'), ('Paradise Lost, free (Project Gutenberg)', 'https://www.gutenberg.org/ebooks/26')],
),

'Friedrich Nietzsche': dict(
  sections=[
    ('The young professor', [
      "Nietzsche was born in 1844 in Röcken, Saxony, the son of a Lutheran pastor who died when he was four. He was so brilliant at classical philology that Basel made him a professor at 24, before he had finished his doctorate. He became close to Richard Wagner, then broke with him bitterly.",
    ]),
    ('The wanderer', [
      "Headaches, eye trouble and stomach illness forced him to retire at 34. For ten years he moved between boarding houses in Sils Maria, Nice, Genoa and Turin, writing book after book that almost nobody bought: The Gay Science, Thus Spoke Zarathustra, Beyond Good and Evil, Twilight of the Idols.",
      "In January 1889 he collapsed in Turin – the story goes that he threw his arms round a horse being beaten in the street – and never recovered his mind. He spent eleven years in the care of his mother and his sister Elisabeth, who later bent his work towards German nationalism. He died in Weimar in 1900.",
    ]),
  ],
  quotes=[
    ("Man is a rope stretched between the animal and the Superman – a rope over an abyss.", 'Thus Spoke Zarathustra (1883), tr. Thomas Common', WQ('Friedrich_Nietzsche')),
    ("One must still have chaos in oneself to be able to give birth to a dancing star.", 'Thus Spoke Zarathustra (1883), tr. Thomas Common', WQ('Friedrich_Nietzsche')),
    ("What does not destroy me, makes me stronger.", 'Twilight of the Idols (1889)', WQ('Friedrich_Nietzsche')),
    ("Without music, life would be a mistake.", 'Twilight of the Idols (1889)', WQ('Friedrich_Nietzsche')),
    ("God is dead.", 'The Gay Science (1882)', WQ('Friedrich_Nietzsche')),
  ],
  timeline=[
    ('1844', 'Born in Röcken, 15 October.'),
    ('1869', 'Professor at Basel, aged 24.'),
    ('1879', 'Retires through ill health.'),
    ('1883–85', 'Thus Spoke Zarathustra.'),
    ('1889', 'Collapses in Turin.'),
    ('1900', 'Dies in Weimar, 25 August.'),
  ],
  tidbits=[
    "He paid to print the fourth part of Zarathustra himself, in 40 copies.",
    "He composed music, and sent his pieces to Wagner and others.",
    "He tried an early typewriter, a ‘writing ball’, when his eyes failed.",
  ],
  read=[('Wikipedia', 'https://en.wikipedia.org/wiki/Friedrich_Nietzsche'), ('Zarathustra, free (Project Gutenberg)', 'https://www.gutenberg.org/ebooks/1998')],
),

'Immanuel Kant': dict(
  sections=[
    ('Königsberg', [
      "Kant was born in Königsberg, East Prussia, in 1724, the son of a harness maker, and hardly ever travelled more than a few miles from it. He taught at the university for decades, lecturing on everything from logic to geography and fireworks, and was a famously good dinner host.",
      "After eleven years of near silence he published the Critique of Pure Reason in 1781, at 57. It asked what we can know at all, and answered that the mind does not just receive the world but shapes how it appears to us. He followed it with books on morality and on judgement, and with a short essay telling readers to dare to think for themselves. He died in 1804.",
    ]),
  ],
  quotes=[
    ("Thoughts without content are empty, intuitions without concepts are blind.", 'Critique of Pure Reason (1781)', WQ('Immanuel_Kant')),
    ("Two things fill the mind with ever new and increasing admiration and awe … the starry heavens above and the moral law within.", 'Critique of Practical Reason (1788)', WQ('Immanuel_Kant')),
    ("Sapere aude! Have courage to use your own understanding!", '‘What is Enlightenment?’ (1784)', WQ('Immanuel_Kant')),
    ("Act only according to that maxim whereby you can at the same time will that it should become a universal law.", 'Groundwork of the Metaphysics of Morals (1785)', WQ('Immanuel_Kant')),
  ],
  timeline=[
    ('1724', 'Born in Königsberg, 22 April.'),
    ('1770', 'Professor of logic and metaphysics.'),
    ('1781', 'Critique of Pure Reason.'),
    ('1784', '‘What is Enlightenment?’'),
    ('1788', 'Critique of Practical Reason.'),
    ('1804', 'Dies in Königsberg, 12 February.'),
  ],
  tidbits=[
    "Neighbours were said to set their clocks by his afternoon walk.",
    "The starry-heavens line is carved on a plaque near his tomb, now in Kaliningrad, Russia.",
    "He also proposed that the solar system formed from a spinning cloud of gas.",
  ],
  read=[('Wikipedia', 'https://en.wikipedia.org/wiki/Immanuel_Kant'), ('Critique of Pure Reason, free (Project Gutenberg)', 'https://www.gutenberg.org/ebooks/4280')],
),

'Rabindranath Tagore': dict(
  sections=[
    ('Jorasanko', [
      "Tagore was born in 1861 in the family mansion at Jorasanko, Calcutta, the youngest of thirteen children of the religious reformer Debendranath Tagore. He hated school, was taught at home, and was writing published poems in Bengali as a teenager.",
    ]),
    ('Gitanjali', [
      "Gitanjali came out in Bengali in 1910. Two years later he made his own English prose versions, Song Offerings, and W. B. Yeats wrote the introduction. In 1913 Tagore became the first non-European to win the Nobel Prize in Literature.",
      "He founded a school and later a university, Visva-Bharati, at Santiniketan. He wrote some two thousand songs, novels, plays and stories, began painting in his sixties, and wrote the national anthems of both India and Bangladesh. He gave back his British knighthood after the Jallianwala Bagh massacre in 1919. He died in Calcutta in 1941.",
    ]),
  ],
  quotes=[
    ("Where the mind is without fear and the head is held high; Where knowledge is free.", 'Gitanjali 35, tr. by the author (1912)', WQ('Rabindranath_Tagore')),
    ("Thou hast made me endless, such is thy pleasure.", 'Gitanjali 1, tr. by the author (1912)', WQ('Rabindranath_Tagore')),
    ("The same stream of life that runs through my veins night and day runs through the world and dances in rhythmic measures.", 'Gitanjali 69, tr. by the author (1912)', WQ('Rabindranath_Tagore')),
    ("Let life be beautiful like summer flowers and death like autumn leaves.", 'Stray Birds (1916)', WQ('Rabindranath_Tagore')),
  ],
  said=[
    ("These lyrics … display in their thought a world I have dreamed of all my life long.", 'W. B. Yeats, introduction to Gitanjali (1912)', WQ('Rabindranath_Tagore')),
  ],
  timeline=[
    ('1861', 'Born in Calcutta, 7 May.'),
    ('1901', 'Founds his school at Santiniketan.'),
    ('1910', 'Gitanjali in Bengali.'),
    ('1912', 'Song Offerings in English.'),
    ('1913', 'Nobel Prize in Literature.'),
    ('1919', 'Renounces his knighthood after Jallianwala Bagh.'),
    ('1941', 'Dies in Calcutta, 7 August.'),
  ],
  tidbits=[
    "He wrote the national anthems of India and Bangladesh, and inspired Sri Lanka’s.",
    "He produced some 2,000 paintings after taking up painting at about 60.",
    "He met Einstein several times; their 1930 conversation on truth was published.",
    "His Nobel medal was stolen from Visva-Bharati in 2004.",
  ],
  read=[('Wikipedia', 'https://en.wikipedia.org/wiki/Rabindranath_Tagore'), ('Gitanjali, free (Project Gutenberg)', 'https://www.gutenberg.org/ebooks/7164')],
),

'H. G. Wells': dict(
  sections=[
    ('From the drapery counter', [
      "Herbert George Wells was born in Bromley, Kent, in 1866, to a failed shopkeeper and a lady’s maid. He was apprenticed to a draper and hated it, won a scholarship to study science under T. H. Huxley, and turned to writing. In five years he invented half of science fiction: The Time Machine (1895), The Island of Doctor Moreau, The Invisible Man and The War of the Worlds (1898).",
      "Then he wrote comic novels about little men like the one he might have been. The History of Mr Polly (1910) follows a shopkeeper who burns down his own shop and walks away into a better life. Later came The Outline of History and many arguments for a world state. He died in London in 1946.",
    ]),
  ],
  quotes=[
    ("If the world does not please you, you can change it.", 'The History of Mr Polly (1910)', WQ('H._G._Wells')),
    ("Human history becomes more and more a race between education and catastrophe.", 'The Outline of History (1920)', WQ('H._G._Wells')),
  ],
  timeline=[
    ('1866', 'Born in Bromley, 21 September.'),
    ('1895', 'The Time Machine.'),
    ('1898', 'The War of the Worlds.'),
    ('1910', 'The History of Mr Polly.'),
    ('1920', 'The Outline of History.'),
    ('1946', 'Dies in London, 13 August.'),
  ],
  tidbits=[
    "Mr Polly’s draper’s apprenticeship is taken straight from his own.",
    "Orson Welles’s 1938 radio War of the Worlds caused a famous scare.",
    "He wrote about tanks, aerial bombing and the atomic bomb before they existed.",
  ],
  read=[('Wikipedia', 'https://en.wikipedia.org/wiki/H._G._Wells'), ('Mr Polly, free (Project Gutenberg)', 'https://www.gutenberg.org/ebooks/7308')],
),

'Kenneth Grahame': dict(
  sections=[
    ('The bank and the river', [
      "Kenneth Grahame was born in Edinburgh in 1859. After his mother died he was sent to his grandmother’s house at Cookham Dean, by the Thames, which he loved. He wanted to go to Oxford but his family would not pay, so he joined the Bank of England in 1879 and rose to become its Secretary.",
      "He told bedtime stories about a mole, a water rat, a badger and a boastful toad to his son Alastair, and sent more in letters. They became The Wind in the Willows (1908). Publishers and critics were puzzled; children were not. He retired from the bank that year and died in 1932.",
    ]),
  ],
  quotes=[
    ("There is nothing – absolutely nothing – half so much worth doing as simply messing about in boats.", 'Ratty, The Wind in the Willows (1908)', WQ('Kenneth_Grahame')),
  ],
  timeline=[
    ('1859', 'Born in Edinburgh, 8 March.'),
    ('1879', 'Joins the Bank of England.'),
    ('1898', 'Secretary of the Bank.'),
    ('1908', 'The Wind in the Willows.'),
    ('1932', 'Dies in Pangbourne, 6 July.'),
  ],
  tidbits=[
    "Pink Floyd’s first album takes its name from the chapter ‘The Piper at the Gates of Dawn’.",
    "In 1903 a man fired a revolver at him inside the Bank of England; he was unhurt.",
    "A. A. Milne turned it into the play Toad of Toad Hall.",
    "President Theodore Roosevelt wrote to him to say how much his family loved it.",
  ],
  read=[('Wikipedia', 'https://en.wikipedia.org/wiki/Kenneth_Grahame'), ('The Wind in the Willows, free (Project Gutenberg)', 'https://www.gutenberg.org/ebooks/289')],
),

'Louisa May Alcott': dict(
  sections=[
    ('Concord', [
      "Louisa May Alcott was born in 1832 and grew up mostly in Concord, Massachusetts, where Emerson and Thoreau were family friends. Her father, Bronson Alcott, was a visionary teacher who could not earn a living, so from her teens Louisa worked as a seamstress, governess and writer of lurid thrillers under false names.",
      "In the Civil War she nursed soldiers in Washington until typhoid nearly killed her, and her Hospital Sketches (1863) made her name. Her publisher asked for a book for girls. She based it on her own three sisters and wrote Little Women (1868) in about ten weeks. It made the family secure at last. She never married, and died in 1888, two days after her father.",
    ]),
  ],
  quotes=[
    ("Christmas won’t be Christmas without any presents.", 'Jo March, first line of Little Women (1868)', WQ('Louisa_May_Alcott')),
    ("I’m not afraid of storms, for I’m learning how to sail my ship.", 'Amy, Little Women (1868)', WQ('Louisa_May_Alcott')),
  ],
  timeline=[
    ('1832', 'Born in Germantown, Pennsylvania, 29 November.'),
    ('1862', 'Army nurse in Washington.'),
    ('1863', 'Hospital Sketches.'),
    ('1868', 'Little Women.'),
    ('1888', 'Dies in Boston, 6 March.'),
  ],
  tidbits=[
    "Jo March is Louisa; Beth is based on her sister Lizzie, who died young.",
    "She wrote sensational thrillers as ‘A. M. Barnard’.",
    "She was the first woman to register to vote in Concord, in 1879.",
  ],
  read=[('Wikipedia', 'https://en.wikipedia.org/wiki/Louisa_May_Alcott'), ('Little Women, free (Project Gutenberg)', 'https://www.gutenberg.org/ebooks/514')],
),

'Mary Shelley': dict(
  sections=[
    ('A daughter of two radicals', [
      "Mary Wollstonecraft Godwin was born in London in 1797. Her mother, the feminist Mary Wollstonecraft, died eleven days later; her father was the philosopher William Godwin. At sixteen she ran away to Europe with the poet Percy Bysshe Shelley, who was married.",
    ]),
    ('The summer without a summer', [
      "In June 1816, a cold, stormy summer after a volcanic eruption, she, Percy, Lord Byron and Dr Polidori were stuck indoors at Villa Diodati on Lake Geneva. Byron proposed that each write a ghost story. Mary, eighteen, began Frankenstein, published anonymously in 1818.",
      "Three of her four children died young, and Percy drowned in 1822. She lived on by her pen, wrote The Last Man, edited Percy’s poems and raised their one surviving son. She died in London in 1851.",
    ]),
  ],
  quotes=[
    ("It was on a dreary night of November that I beheld the accomplishment of my toils.", 'Frankenstein (1818)', WQ('Mary_Shelley')),
    ("I was benevolent and good; misery made me a fiend.", 'the creature, Frankenstein (1818)', WQ('Mary_Shelley')),
    ("Beware; for I am fearless, and therefore powerful.", 'the creature, Frankenstein (1818)', WQ('Mary_Shelley')),
    ("And now, once again, I bid my hideous progeny go forth and prosper.", 'her introduction to the 1831 edition', WQ('Mary_Shelley')),
  ],
  timeline=[
    ('1797', 'Born in London, 30 August.'),
    ('1814', 'Elopes with Percy Shelley.'),
    ('1816', 'Begins Frankenstein at Villa Diodati.'),
    ('1818', 'Frankenstein, anonymously.'),
    ('1822', 'Percy drowns off Italy.'),
    ('1826', 'The Last Man.'),
    ('1851', 'Dies in London, 1 February.'),
  ],
  tidbits=[
    "That same rainy contest also produced Polidori’s The Vampyre.",
    "She is said to have kept Percy’s heart, wrapped in a page of his poetry, in her desk.",
    "Many readers assumed Percy had written Frankenstein.",
  ],
  read=[('Wikipedia', 'https://en.wikipedia.org/wiki/Mary_Shelley'), ('Frankenstein, free (Project Gutenberg)', 'https://www.gutenberg.org/ebooks/84')],
),

'Edith Wharton': dict(
  sections=[
    ('Old New York', [
      "Edith Newbold Jones was born in New York in 1862 into one of the city’s old, rich families. She was taught at home, wrote secretly, and was expected only to marry well. She married Teddy Wharton, an unhappy match that ended in divorce.",
      "The House of Mirth (1905) and Ethan Frome (1911) made her one of America’s great novelists. She moved to France, ran relief work for refugees in the First World War, and from there looked back on the New York of her childhood in The Age of Innocence (1920), which won the Pulitzer Prize. She died in France in 1937.",
    ]),
  ],
  quotes=[
    ("Each time you happen to me all over again.", 'Newland Archer to Ellen Olenska, The Age of Innocence (1920)', WQ('Edith_Wharton')),
    ("There are two ways of spreading light: to be the candle or the mirror that reflects it.", '‘Vesalius in Zante’ (1902)', WQ('Edith_Wharton')),
  ],
  timeline=[
    ('1862', 'Born in New York, 24 January.'),
    ('1905', 'The House of Mirth.'),
    ('1911', 'Ethan Frome.'),
    ('1916', 'Legion of Honour for her war work.'),
    ('1920', 'The Age of Innocence.'),
    ('1921', 'First woman to win the Pulitzer Prize for fiction.'),
    ('1937', 'Dies in France, 11 August.'),
  ],
  tidbits=[
    "‘Keeping up with the Joneses’ is sometimes said to refer to her father’s family.",
    "She was close friends with Henry James.",
    "She designed her own house and gardens, The Mount, in Massachusetts.",
  ],
  read=[('Wikipedia', 'https://en.wikipedia.org/wiki/Edith_Wharton'), ('The Age of Innocence, free (Project Gutenberg)', 'https://www.gutenberg.org/ebooks/541')],
),

'James Joyce': dict(
  sections=[
    ('Dublin', [
      "James Joyce was born in Dublin in 1882, the eldest of ten surviving children of a charming father who drank the family into poverty. He was educated by Jesuits and at University College Dublin. On 16 June 1904 he went for his first walk with Nora Barnacle, a hotel chambermaid from Galway; that October they left Ireland together and he hardly came back.",
    ]),
    ('Exile', [
      "In Trieste, Zurich and Paris he taught English, borrowed money and wrote only about Dublin. Dubliners (1914) and A Portrait of the Artist as a Young Man (1916) were followed by Ulysses (1922), a single Dublin day, 16 June 1904, told in every style English allows. It was banned in the United States until 1933. Half blind after many eye operations, he spent seventeen years on Finnegans Wake (1939) and died in Zurich in 1941.",
    ]),
  ],
  quotes=[
    ("Once upon a time and a very good time it was there was a moocow coming down along the road.", 'A Portrait of the Artist as a Young Man (1916), opening line', WQ('James_Joyce')),
    ("Welcome, O life! I go to encounter for the millionth time the reality of experience and to forge in the smithy of my soul the uncreated conscience of my race.", 'A Portrait of the Artist (1916)', WQ('James_Joyce')),
    ("I will not serve that in which I no longer believe whether it call itself my home, my fatherland or my church.", 'Stephen Dedalus, A Portrait of the Artist (1916)', WQ('James_Joyce')),
    ("History, Stephen said, is a nightmare from which I am trying to awake.", 'Ulysses (1922)', WQ('James_Joyce')),
  ],
  timeline=[
    ('1882', 'Born in Dublin, 2 February.'),
    ('1904', 'Meets Nora Barnacle; leaves Ireland.'),
    ('1914', 'Dubliners.'),
    ('1916', 'A Portrait of the Artist as a Young Man.'),
    ('1922', 'Ulysses, published in Paris by Sylvia Beach.'),
    ('1939', 'Finnegans Wake.'),
    ('1941', 'Dies in Zurich, 13 January.'),
  ],
  tidbits=[
    "16 June is celebrated every year as Bloomsday.",
    "Finnegans Wake gave physics the word ‘quark’.",
    "He and Nora married only in 1931, 27 years after they met.",
  ],
  read=[('Wikipedia', 'https://en.wikipedia.org/wiki/James_Joyce'), ('Portrait, free (Project Gutenberg)', 'https://www.gutenberg.org/ebooks/4217')],
),

'Rainer Maria Rilke': dict(
  sections=[
    ('Prague, Russia, Paris', [
      "René Maria Rilke was born in Prague in 1875; his mother dressed him as a girl in his early years, and his father sent him to military school, which he hated. Lou Andreas-Salomé, who had refused Nietzsche, became his lover and teacher, took him to Russia and persuaded him to change René to Rainer.",
      "In Paris he worked for a while as Rodin’s secretary and learned from him to look at things until they gave something back. From 1903 to 1908 he answered the letters of a young officer cadet, Franz Xaver Kappus, who wanted to be a poet. Kappus published the ten letters in 1929.",
    ]),
    ('Duino and Muzot', [
      "He began the Duino Elegies at a castle on the Adriatic in 1912, then went silent for ten years. In February 1922, in a small tower at Muzot in Switzerland, he finished them in a few weeks and wrote the Sonnets to Orpheus as well. He died of leukaemia in 1926.",
    ]),
  ],
  quotes=[
    ("Go into yourself.", 'Letters to a Young Poet, first letter, 17 February 1903; my translation from the German', WQ('Rainer_Maria_Rilke')),
    ("No one can advise you or help you, no one.", 'Letters to a Young Poet, first letter; my translation', WQ('Rainer_Maria_Rilke')),
    ("Be patient towards everything that is unsolved in your heart, and try to love the questions themselves.", 'Letters to a Young Poet, fourth letter, 16 July 1903; my translation', WQ('Rainer_Maria_Rilke')),
  ],
  timeline=[
    ('1875', 'Born in Prague, 4 December.'),
    ('1897', 'Meets Lou Andreas-Salomé.'),
    ('1902', 'Paris; works for Rodin.'),
    ('1903–08', 'Letters to Franz Xaver Kappus.'),
    ('1912', 'Begins the Duino Elegies.'),
    ('1922', 'Finishes the Elegies and writes the Sonnets to Orpheus.'),
    ('1926', 'Dies at Valmont, Switzerland, 29 December.'),
  ],
  tidbits=[
    "A legend says his fatal illness began with a prick from a rose thorn.",
    "He wrote his own epitaph, about the rose: ‘pure contradiction’.",
    "He wrote some 400 poems in French late in life.",
  ],
  read=[('Wikipedia', 'https://en.wikipedia.org/wiki/Rainer_Maria_Rilke')],
),

'Virginia Woolf': dict(
  sections=[
    ('Bloomsbury', [
      "Adeline Virginia Stephen was born in London in 1882, daughter of the critic Leslie Stephen. She was educated at home in his library while her brothers went to Cambridge, a difference she never forgave. After his death she and her siblings moved to Bloomsbury, where their Thursday evenings became the Bloomsbury Group.",
      "She married Leonard Woolf in 1912, and in 1917 they started the Hogarth Press on a hand press in their dining room.",
    ]),
    ('A day in June', [
      "Mrs Dalloway (1925) follows one June day in London, moving in and out of minds – a society hostess giving a party, a shell-shocked soldier – with the clock of Big Ben striking through it. To the Lighthouse, Orlando, A Room of One’s Own and The Waves followed. She lived with severe depression for much of her life and died in March 1941.",
    ]),
  ],
  quotes=[
    ("Mrs. Dalloway said she would buy the flowers herself.", 'Mrs Dalloway (1925), opening line', WQ('Virginia_Woolf')),
    ("She felt very young; at the same time unspeakably aged.", 'Mrs Dalloway (1925)', WQ('Virginia_Woolf')),
    ("Life is not a series of gig lamps symmetrically arranged; life is a luminous halo.", '‘Modern Fiction’ (1925)', WQ('Virginia_Woolf')),
    ("A woman must have money and a room of her own if she is to write fiction.", 'A Room of One’s Own (1929)', WQ('Virginia_Woolf')),
    ("I would venture to guess that Anon, who wrote so many poems without signing them, was often a woman.", 'A Room of One’s Own (1929)', WQ('Virginia_Woolf')),
  ],
  timeline=[
    ('1882', 'Born in London, 25 January.'),
    ('1912', 'Marries Leonard Woolf.'),
    ('1917', 'Founds the Hogarth Press.'),
    ('1925', 'Mrs Dalloway.'),
    ('1927', 'To the Lighthouse.'),
    ('1929', 'A Room of One’s Own.'),
    ('1941', 'Dies in Sussex, 28 March.'),
  ],
  tidbits=[
    "The Hogarth Press published the first British edition of T. S. Eliot’s The Waste Land.",
    "Her working title for Mrs Dalloway was ‘The Hours’.",
    "In 1910 she took part in the Dreadnought hoax, disguised as an Abyssinian prince.",
  ],
  read=[('Wikipedia', 'https://en.wikipedia.org/wiki/Virginia_Woolf'), ('Mrs Dalloway (Project Gutenberg)', 'https://www.gutenberg.org/ebooks/63107')],
),

'Dylan Thomas': dict(
  sections=[
    ('Swansea', [
      "Dylan Thomas was born in Swansea in 1914, the son of an English teacher at the local grammar school. He left school at sixteen to work as a junior reporter and published his first book, 18 Poems, at twenty.",
      "His poems are thick with sound and wordplay, and his voice made him a star of BBC radio. Under Milk Wood, his ‘play for voices’ about a day in a Welsh seaside town, was finished just before his death. On his fourth reading tour of America he fell ill in New York and died there on 9 November 1953, aged 39.",
    ]),
  ],
  quotes=[
    ("I wanted to write poetry in the beginning because I had fallen in love with words.", '‘Notes on the Art of Poetry’ (1951)', WQ('Dylan_Thomas')),
  ],
  timeline=[
    ('1914', 'Born in Swansea, 27 October.'),
    ('1934', '18 Poems.'),
    ('1950', 'First American reading tour.'),
    ('1952', 'Collected Poems 1934–1952.'),
    ('1953', 'Dies in New York, 9 November.'),
    ('1954', 'Under Milk Wood is broadcast by the BBC.'),
  ],
  tidbits=[
    "His Collected Poems won the Foyle poetry prize.",
    "Bob Dylan has said he only partly took his name from him.",
    "His writing shed at Laugharne, overlooking the estuary, is open to visitors.",
  ],
  read=[('Wikipedia', 'https://en.wikipedia.org/wiki/Dylan_Thomas')],
),

'Hermann Hesse': dict(
  sections=[
    ('The runaway', [
      "Hermann Hesse was born in 1877 in Calw, in the Black Forest, into a family of Pietist missionaries who had worked in India. At fourteen he ran away from the seminary at Maulbronn and later tried to end his life; his parents put him in an institution. He became a bookshop apprentice in Tübingen and taught himself.",
      "In 1911 he travelled to Sri Lanka and Southeast Asia. During the First World War he opposed German nationalism and was called a traitor. He moved to Switzerland, went into analysis with a student of Jung, and wrote Demian (1919), then Siddhartha (1922), the story of a young man in the Buddha’s time who leaves every teacher to find his own way, and Steppenwolf (1927).",
      "The Glass Bead Game won him the Nobel Prize in 1946. He died in Montagnola, Switzerland, in 1962. A few years later, American students made him the novelist of the counterculture.",
    ]),
  ],
  quotes=[
    ("I can think. I can wait. I can fast.", 'Siddhartha (1922); my translation from the German', WQ('Hermann_Hesse')),
    ("Knowledge can be passed on, but wisdom cannot.", 'Siddhartha (1922); my translation', WQ('Hermann_Hesse')),
  ],
  timeline=[
    ('1877', 'Born in Calw, 2 July.'),
    ('1904', 'Peter Camenzind.'),
    ('1919', 'Demian, under a pseudonym.'),
    ('1922', 'Siddhartha.'),
    ('1927', 'Steppenwolf.'),
    ('1946', 'Nobel Prize in Literature.'),
    ('1962', 'Dies in Montagnola, 9 August.'),
  ],
  tidbits=[
    "The rock band Steppenwolf named itself after his novel.",
    "He painted some 3,000 watercolours.",
    "He published Demian as ‘Emil Sinclair’, the name of its narrator.",
  ],
  read=[('Wikipedia', 'https://en.wikipedia.org/wiki/Hermann_Hesse')],
),

'George Orwell': dict(
  sections=[
    ('Eric Blair', [
      "Eric Arthur Blair was born in 1903 in Motihari, Bihar, in British India, where his father worked for the opium department. He went to Eton on a scholarship, then joined the Imperial Police in Burma, which left him ashamed of empire. He came back to England, lived rough among tramps and dishwashers, and became George Orwell.",
    ]),
    ('Spain, the farm and 1984', [
      "He fought for the republic in the Spanish Civil War, was shot through the throat, and watched communists turn on their allies. From then on he wrote against tyranny of every colour. Animal Farm (1945) tells the Russian Revolution as a fable of farm animals; Nineteen Eighty-Four (1949), written on the remote island of Jura while he was dying of tuberculosis, gave the world Big Brother, doublethink and the Thought Police. He died in London in January 1950, aged 46.",
    ]),
  ],
  timeline=[
    ('1903', 'Born in Motihari, India, 25 June.'),
    ('1922–27', 'Imperial Police in Burma.'),
    ('1933', 'Down and Out in Paris and London, first as George Orwell.'),
    ('1937', 'Wounded in Spain.'),
    ('1945', 'Animal Farm.'),
    ('1949', 'Nineteen Eighty-Four.'),
    ('1950', 'Dies in London, 21 January.'),
  ],
  tidbits=[
    "Several publishers turned down Animal Farm, including T. S. Eliot at Faber.",
    "The house where he was born in Motihari is now a museum.",
    "He took ‘Orwell’ from the river Orwell in Suffolk.",
    "Room 101 is named after a meeting room at the BBC where he worked during the war.",
  ],
  read=[('Wikipedia', 'https://en.wikipedia.org/wiki/George_Orwell'), ('The Orwell Foundation', 'https://www.orwellfoundation.com/')],
),

'Ernest Hemingway': dict(
  sections=[
    ('Oak Park to Paris', [
      "Hemingway was born in Oak Park, Illinois, in 1899. He learned to write short, plain sentences as a cub reporter at the Kansas City Star. In 1918 he drove ambulances in Italy and was badly wounded. In the 1920s he lived in Paris among Gertrude Stein, Ezra Pound and Scott Fitzgerald, and in The Sun Also Rises (1926) followed a group of damaged expatriates to the bullfights at Pamplona.",
    ]),
    ('The old man', [
      "A Farewell to Arms, Spain’s civil war in For Whom the Bell Tolls, Cuba and the Gulf Stream followed. The Old Man and the Sea (1952), about a Cuban fisherman and a great marlin, won the Pulitzer, and in 1954 he won the Nobel Prize. Two plane crashes in Africa that year left him in pain for the rest of his life. He died at his home in Ketchum, Idaho, in July 1961.",
    ]),
  ],
  quotes=[
    ("You can’t get away from yourself by moving from one place to another.", 'The Sun Also Rises (1926)', WQ('Ernest_Hemingway')),
    ("Isn’t it pretty to think so?", 'the last line of The Sun Also Rises (1926)', WQ('Ernest_Hemingway')),
    ("Writing, at its best, is a lonely life.", 'Nobel acceptance speech, read for him in Stockholm, 1954', 'https://www.nobelprize.org/prizes/literature/1954/hemingway/speech/'),
  ],
  timeline=[
    ('1899', 'Born in Oak Park, Illinois, 21 July.'),
    ('1918', 'Wounded in Italy.'),
    ('1926', 'The Sun Also Rises.'),
    ('1929', 'A Farewell to Arms.'),
    ('1940', 'For Whom the Bell Tolls.'),
    ('1952', 'The Old Man and the Sea.'),
    ('1954', 'Nobel Prize in Literature.'),
    ('1961', 'Dies in Ketchum, Idaho, 2 July.'),
  ],
  tidbits=[
    "The Old Man and the Sea first appeared complete in a single issue of Life magazine, which sold five million copies in two days.",
    "He liked to write standing up.",
    "Hadley Richardson lost a suitcase with almost all his early manuscripts at the Gare de Lyon in 1922.",
  ],
  read=[('Wikipedia', 'https://en.wikipedia.org/wiki/Ernest_Hemingway')],
),

'Albert Camus': dict(
  sections=[
    ('Algiers', [
      "Camus was born in 1913 in Mondovi, French Algeria. His father was killed in the First World War when Albert was a baby, and he grew up poor in Algiers with a mother who was almost deaf and could not read. A teacher, Louis Germain, got him a scholarship. He played in goal for the university team until tuberculosis stopped him at seventeen.",
    ]),
    ('The stranger and the rock', [
      "In 1942, under German occupation, he published The Stranger, the flat-voiced story of Meursault, who kills a man on a beach, and The Myth of Sisyphus, which asks whether life is worth living in a world without meaning and answers yes. He edited the Resistance paper Combat, wrote The Plague (1947) and The Rebel, and broke with Sartre over communism.",
      "He won the Nobel Prize in 1957 at 44 and dedicated his speech to Louis Germain. On 4 January 1960 he was killed in a car crash; an unused train ticket was found in his pocket.",
    ]),
  ],
  quotes=[
    ("By definition he cannot put himself today in the service of those who make history; he is at the service of those who suffer it.", 'on the writer’s role, Nobel banquet speech, 10 December 1957', 'https://www.nobelprize.org/prizes/literature/1957/camus/speech/'),
    ("What I know most surely about morality and the duty of man I owe to football.", 'as it is usually quoted, from a 1957 piece for his old university sports club', WQ('Albert_Camus')),
  ],
  timeline=[
    ('1913', 'Born in Mondovi, Algeria, 7 November.'),
    ('1930', 'Tuberculosis ends his football.'),
    ('1942', 'The Stranger and The Myth of Sisyphus.'),
    ('1943–47', 'Edits Combat.'),
    ('1947', 'The Plague.'),
    ('1957', 'Nobel Prize in Literature.'),
    ('1960', 'Dies in a car crash, 4 January.'),
  ],
  tidbits=[
    "After the Nobel he wrote to thank his primary school teacher; the letter is famous.",
    "The manuscript of his unfinished novel, The First Man, was found in the wrecked car.",
    "He was the second-youngest winner of the Nobel Prize in Literature.",
  ],
  read=[('Wikipedia', 'https://en.wikipedia.org/wiki/Albert_Camus')],
),
}
