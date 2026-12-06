"""What gets read aloud, and how numbers and dates are spoken. बासभ's rules (2026-12-01):

- Every narration opens with one line: this is Kafkaintherun by बासभ, and it can be read at kafka.blog.
- Read the title, the synopsis (the line under the title) and the piece itself, plus (बासभ, later the same day) the
  place and date a piece is signed with, "first published…" lines, "coming next" and the related posts at the end.
  Never the table of contents, In short, FAQ, references, series labels, photo credits or share/listen buttons.
- A year is read as a year ("nineteen ninety-one"), a date as a date ("November thirtieth"), and a plain number
  as a number ("twelve thousand"), in English and in Nepali.
"""
import re

INTRO = {
    'en': 'This is Kafka in the Run, by Baasub. You can read it at kafka dot blog.',  # 'Baasub' is how the English voice says बासभ (baa-sa-bh) correctly
    'ne': 'यो काफ्का इन द रन हो, लेखक बासभ। यसलाई काफ्का डट ब्लगमा पढ्न सकिन्छ।',
}

# Section headings whose whole section is left out (narrate.py also stops for good at References / Read also).
SKIP_HEADING = re.compile(r'^(faqs?|frequently asked|questions people ask|contents?|table of contents|in this (article|essay|piece|story)|in (short|brief)|at a glance|key (points|takeaways)|summary'
                          r'|धेरैले सोध्ने|प्रायः सोधिने|विषयसूची|विषय सूची|छोटकरीमा|संक्षेपमा|मुख्य बुँदा)', re.I)

DROP = [
    re.compile(r'^[^.!?।]{2,60}\s[·•|]\s*(part|भाग)\s*[\d०-९ivx]+\.?$', re.I),                      # "Birth of Civilization · Part 2"
    re.compile(r'^(photos?|images?|pictures?|illustrations?|credits?|source|sources|तस्बिर|तस्वीर|फोटो|चित्र|स्रोत)\s*[:：]', re.I),
    re.compile(r'^\((original text|source|sources|स्रोत|मूल पाठ)\b.*\)\.?$', re.I | re.S),
    re.compile(r'^(read this in (nepali|english)|यो (लेख|कविता|कथा) (अङ्ग्रेजी|अंग्रेजी|नेपाली)मा पढ्नुहोस्)', re.I),            # language switch link
    re.compile(r'^(share this|listen|सुन्नुहोस्|शेयर गर्नुहोस्)\s*$', re.I),
]


# Sections that are left out wherever they are (the piece carries on after them).
SKIP_HEADING_ALSO = re.compile(r'^(references?|sources|bibliography|notes|further reading|सन्दर्भ|स्रोत|थप पढ्नुहोस्)', re.I)


def keep(par):
    p = re.sub(r'\s+', ' ', par).strip()
    return bool(p) and not any(r.search(p) for r in DROP)


TAIL = re.compile(r'\s*[·|,]?\s*(सबै (कविता|लेख|कथा)|all (poems|essays|stories|posts))\s*[›»>]*\s*$', re.I)


def filter_paragraphs(paras):
    out = []
    for p in paras:
        if keep(p):
            p = TAIL.sub('', p).replace('›', '').replace('»', '').strip()  # "All poems ›" at the end of a related list
            if p:
                out.append(p)
    return out


# ---------------------------------------------------------------- English numbers and dates
MONTHS = 'January|February|March|April|May|June|July|August|September|October|November|December'
MON_ABBR = {'Jan': 'January', 'Feb': 'February', 'Mar': 'March', 'Apr': 'April', 'Jun': 'June', 'Jul': 'July', 'Aug': 'August', 'Sep': 'September', 'Sept': 'September', 'Oct': 'October', 'Nov': 'November', 'Dec': 'December'}
# after a 4-digit number these mean it is a count, not a year
UNITS = (r'years?|months?|days?|hours?|people|persons?|men|women|children|soldiers|troops|workers|slaves|families|households|houses|homes|villages|cities|'
         r'km|kilomet(?:er|re)s?|miles?|met(?:er|re)s?|feet|foot|yards?|acres?|hectares?|tons?|tonnes?|kg|kilograms?|pounds?|grams?|lit(?:er|re)s?|'
         r'dollars?|rupees?|percent|species|words|lines|pages|tablets|copies|cases|deaths|times|generations|animals|sheep|cattle|goats|ships|bases|genes|cells|base pairs')
YEAR_BEFORE = r'(?:in|by|since|until|till|from|of|during|after|before|around|circa|about|year|late|early|mid|and|to|between|through)'


def _w(n, kind='cardinal'):
    from num2words import num2words
    return num2words(n, to=kind).replace(' and ', ' ').replace(',', '')


def _year(n):
    if 1000 <= n <= 9999 and n % 1000 != 0:
        hi, lo = divmod(n, 100)
        if 2000 <= n <= 2009:
            return _w(n)
        if lo == 0:
            return _w(hi) + ' hundred'
        return _w(hi) + (' oh ' + _w(lo) if lo < 10 else ' ' + _w(lo))
    return _w(n)


def _num(tok):
    t = tok.replace(',', '')
    if '.' in t:
        a, b = t.split('.', 1)
        return _w(int(a or 0)) + ' point ' + ' '.join(_w(int(d)) for d in b)
    return _w(int(t))


def numbers_en(t):
    for a, full in MON_ABBR.items():
        t = re.sub(rf'\b{a}\.?\s+(?=\d)', full + ' ', t)
    # November 30, 2026 / 30 November 2026 / November 30 / November 2026
    t = re.sub(rf'\b({MONTHS})\s+(\d{{1,2}})(?:st|nd|rd|th)?,?\s+(\d{{4}})\b', lambda m: f'{m.group(1)} {_w(int(m.group(2)), "ordinal")}, {_year(int(m.group(3)))}', t)
    t = re.sub(rf'\b(\d{{1,2}})(?:st|nd|rd|th)?\s+({MONTHS}),?\s+(\d{{4}})\b', lambda m: f'the {_w(int(m.group(1)), "ordinal")} of {m.group(2)}, {_year(int(m.group(3)))}', t)
    t = re.sub(rf'\b({MONTHS})\s+(\d{{1,2}})(?:st|nd|rd|th)?\b(?!,?\s*\d{{3}})', lambda m: f'{m.group(1)} {_w(int(m.group(2)), "ordinal")}', t)
    t = re.sub(rf'\b(\d{{1,2}})(?:st|nd|rd|th)?\s+({MONTHS})\b', lambda m: f'the {_w(int(m.group(1)), "ordinal")} of {m.group(2)}', t)
    t = re.sub(rf'\b({MONTHS}),?\s+(\d{{4}})\b', lambda m: f'{m.group(1)} {_year(int(m.group(2)))}', t)
    # eras: 5400 BCE, 10,000 BCE, AD 43
    era = {'BCE': 'B C E', 'BC': 'B C', 'CE': 'C E', 'AD': 'A D'}
    t = re.sub(r'\b(\d{1,3}(?:,\d{3})+|\d+)\s*(BCE|BC|CE|AD)\b', lambda m: (_num(m.group(1)) if ',' in m.group(1) else _year(int(m.group(1)))) + ' ' + era[m.group(2)], t)
    t = re.sub(r'\b(AD|CE)\s+(\d{1,4})\b', lambda m: era[m.group(1)] + ' ' + _year(int(m.group(2))), t)
    # decades and year ranges
    def decade(m):
        y = _year(int(m.group(1)))
        return (y[:-1] + 'ies') if y.endswith('y') else y + 's'
    t = re.sub(r"\b(\d{3}0)['’]?s\b", decade, t)
    t = re.sub(r'\b(1\d{3}|20\d{2})\s*(?:[–—-]|to)\s*(1\d{3}|20\d{2})\b', lambda m: f'{_year(int(m.group(1)))} to {_year(int(m.group(2)))}', t)
    t = re.sub(r'\b(1\d{3}|20\d{2})\s*[–—-]\s*(\d{2})\b', lambda m: f'{_year(int(m.group(1)))} to {_w(int(m.group(2)))}', t)
    # a bare 4-digit number from 1000 to 2099 is a year, unless a unit follows it
    t = re.sub(rf'(?<![\d,.$£€₹])\b(1\d{{3}}|20\d{{2}})\b(?![,.]?\d)(?!\s+(?:{UNITS})\b)', lambda m: _year(int(m.group(1))), t)
    # "in 410", "by 43": a short number after a time word, with no unit after it
    t = re.sub(rf'\b({YEAR_BEFORE})\s+(\d{{3}})\b(?![,.]?\d)(?!\s+(?:{UNITS})\b)', lambda m: f'{m.group(1)} {_year(int(m.group(2)))}', t, flags=re.I)
    # ordinals, money, percent, then every other number as a plain number
    t = re.sub(r'\b(\d+)(?:st|nd|rd|th)\b', lambda m: _w(int(m.group(1)), 'ordinal'), t)
    t = re.sub(r'\$\s*(\d[\d,]*(?:\.\d+)?)', lambda m: _num(m.group(1)) + ' dollars', t)
    t = re.sub(r'(\d[\d,]*(?:\.\d+)?)\s*%', lambda m: _num(m.group(1)) + ' percent', t)
    t = re.sub(r'(?<![\w.])\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+\.\d+|\d+', lambda m: _num(m.group(0)), t)
    return t


# ---------------------------------------------------------------- Nepali numbers and dates
NE_ORD = {1: 'पहिलो', 2: 'दोस्रो', 3: 'तेस्रो', 4: 'चौथो', 5: 'पाँचौँ', 6: 'छैटौँ', 7: 'सातौँ', 8: 'आठौँ', 9: 'नवौँ', 10: 'दशौँ'}
NE_MONTHS = 'वैशाख|बैशाख|जेठ|जेष्ठ|असार|साउन|भदौ|असोज|कात्तिक|कार्तिक|मंसिर|मङ्सिर|पुस|पुष|माघ|फागुन|चैत|चैत्र|जनवरी|फेब्रुअरी|मार्च|अप्रिल|मे|जुन|जुलाई|अगस्ट|सेप्टेम्बर|अक्टोबर|नोभेम्बर|डिसेम्बर'
N = r'[०-९0-9]+'


def numbers_ne(t):
    """Runs before nepali_speech_prep: marks years and dates so they are read as years and dates."""
    from nepali_speech_prep import DEV_TO_ASCII, int_to_nepali, year_to_nepali
    val = lambda s: int(s.translate(DEV_TO_ASCII))
    yr = lambda s: year_to_nepali(val(s))
    # eras before or after the number: स.पू. ५४०० / १७५० स.पू. / ई.पू. ५५
    for pat, word in ((r'(?:स\.?\s?पू\.?|सनपूर्व|सन् पूर्व)', 'सन् पूर्व'), (r'(?:ई\.?\s?पू\.?|इ\.?\s?पू\.?|ईसापूर्व|ईसा पूर्व)', 'ईसा पूर्व')):
        t = re.sub(rf'{pat}\s*({N})', lambda m, w=word: f'{w} {yr(m.group(1))}', t)
        t = re.sub(rf'({N})\s*{pat}', lambda m, w=word: f'{w} {yr(m.group(1))}', t)
    # year before a month, "साल", a decade or a century marker: २०८३ भदौ २२ गते, १९९० को दशक, २०२५ साल
    t = re.sub(rf'({N})(?=\s+(?:{NE_MONTHS})(?![\u0900-\u097F]))', lambda m: yr(m.group(1)) if len(m.group(1)) == 4 else m.group(0), t)
    t = re.sub(rf'({N})(?=\s*(?:साल|को दशक|ताका|तिर(?![\u0900-\u097F])))', lambda m: yr(m.group(1)) if len(m.group(1)) == 4 else m.group(0), t)
    # day of the month: २२ गते, २२ तारिख
    t = re.sub(rf'({N})\s*(गते|तारिख)', lambda m: f'{int_to_nepali(val(m.group(1)))} {m.group(2)}', t)
    # ordinals: ५औँ शताब्दी, २१औं
    t = re.sub(rf'({N})\s*(?:औँ|औं|ौँ|ौं)', lambda m: NE_ORD.get(val(m.group(1)), int_to_nepali(val(m.group(1))) + 'औँ'), t)
    return t


# ---------------------------------------------------------------- clock times
_DEV = str.maketrans('०१२३४५६७८९', '0123456789')


def times_en(t):
    """3:13 AM -> three thirteen A M; 8:00 -> eight o'clock; 8:05 pm -> eight oh five P M. Never a spoken colon."""
    from num2words import num2words

    def one(m):
        h, mi, ap = int(m.group(1)), int(m.group(2)), (m.group(3) or '').replace('.', '').upper()
        if h > 23 or mi > 59:
            return m.group(0)
        mid = '' if mi == 0 else (' oh ' + num2words(mi) if mi < 10 else ' ' + num2words(mi))
        tail = (' ' + ' '.join(ap)) if ap else (" o'clock" if mi == 0 else '')
        return num2words(h) + mid + tail
    t = re.sub(r'\b(\d{1,2}):(\d{2})(?::\d{2})?(?:\s*([AaPp]\.?[Mm])\b(?:\.(?=\s+[a-z]))?)?(?![\d:])', one, t)
    t = re.sub(r'\b(\d{1,2})\s*([AaPp])\.?([Mm])\b(?:\.(?=\s+[a-z]))?', lambda m: f'{num2words(int(m.group(1)))} {m.group(2).upper()} {m.group(3).upper()}', t)
    t = re.sub(r'\b24/7\b', 'twenty-four seven', t)
    t = re.sub(r'\b(\d{3,5})\s?[-–]\s?(\d{3,5})\s*(BCE|BC|CE|AD)\b', r'\1 \3 to \2 \3', t)   # 5400-5000 BCE
    # fractions and small ranges: 3/4 -> three quarters, 10-12 -> ten to twelve (years are handled by numbers_en)
    frac = {(1, 2): 'a half', (1, 3): 'a third', (2, 3): 'two thirds', (1, 4): 'a quarter', (3, 4): 'three quarters'}
    t = re.sub(r'(?<![\d/])(\d{1,2})/(\d{1,2})(?![\d/])', lambda m: frac.get((int(m.group(1)), int(m.group(2))), f'{num2words(int(m.group(1)))} over {num2words(int(m.group(2)))}'), t)
    return re.sub(r'(?<![\d\-–])(\d{1,3})\s?[-–]\s?(\d{1,3})(?![\d\-–])', lambda m: f'{num2words(int(m.group(1)))} to {num2words(int(m.group(2)))}', t)


def times_ne(t):
    """८:३० बजे -> आठ बजेर तीस मिनेट; ८:०० -> आठ बजे. Never a spoken colon."""
    from nepali_speech_prep import int_to_nepali

    def one(m):
        h, mi = int(m.group(1).translate(_DEV)), int(m.group(2).translate(_DEV))
        if h > 23 or mi > 59:
            return m.group(0)
        return int_to_nepali(h) + (' बजे' if mi == 0 else ' बजेर ' + int_to_nepali(mi) + ' मिनेट')
    t = re.sub(r'(?<![\d०-९:])([\d०-९]{1,2}):([\d०-९]{2})(?![\d०-९:])(\s*बजे)?', one, t)
    n = lambda x: int_to_nepali(int(x.translate(_DEV)))
    t = re.sub(r'(?<![\d०-९/])([\d०-९]{1,2})/([\d०-९]{1,2})(?![\d०-९/])', lambda m: f'{n(m.group(1))} बटा {n(m.group(2))}', t)
    return re.sub(r'(?<![\d०-९\-–])([\d०-९]{1,3})\s?[-–]\s?([\d०-९]{1,3})(?![\d०-९\-–])', lambda m: f'{n(m.group(1))}देखि {n(m.group(2))}', t)
