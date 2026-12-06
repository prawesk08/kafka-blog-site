#!/usr/bin/env python3
"""
Nepali Speech Preprocessor for kafka.blog (Kafkaintherun)
Cleans punctuation, symbols, English parentheticals, numbers, and years
so Nepali TTS / voice-cloning models (Chatterbox-Nepali, Piper, etc.)
read literary Nepali essays and poetry naturally.
"""

import re
import unicodedata

# Devanagari <-> ASCII digit maps
DEV_TO_ASCII = str.maketrans("०१२३४५६७८९", "0123456789")

# Exact Nepali cardinal words 0..100
NEPALI_0_100 = {
    0: "शून्य", 1: "एक", 2: "दुई", 3: "तीन", 4: "चार", 5: "पाँच",
    6: "छ", 7: "सात", 8: "आठ", 9: "नौ", 10: "दश",
    11: "एघार", 12: "बाह्र", 13: "तेह्र", 14: "चौध", 15: "पन्ध्र",
    16: "सोह्र", 17: "सत्र", 18: "अठार", 19: "उन्नाइस", 20: "बीस",
    21: "एक्काइस", 22: "बाइस", 23: "तेइस", 24: "चौबीस", 25: "पच्चीस",
    26: "छब्बीस", 27: "सत्ताइस", 28: "अट्ठाइस", 29: "उनन्तीस", 30: "तीस",
    31: "एकतीस", 32: "बत्तीस", 33: "तेत्तीस", 34: "चौँतीस", 35: "पैंतीस",
    36: "छत्तीस", 37: "सैँतीस", 38: "अठतीस", 39: "उनन्चालीस", 40: "चालीस",
    41: "एकचालीस", 42: "बयालीस", 43: "त्रिचालीस", 44: "चवालीस", 45: "पैंतालीस",
    46: "छयालीस", 47: "सतचालीस", 48: "अठचालीस", 49: "उनन्चास", 50: "पचास",
    51: "एकाउन्न", 52: "बाउन्न", 53: "त्रिपन्न", 54: "चौवन्न", 55: "पचपन्न",
    56: "छपन्न", 57: "सन्ताउन्न", 58: "अन्ठाउन्न", 59: "उनन्साठी", 60: "साठी",
    61: "एकसट्ठी", 62: "बयसट्ठी", 63: "त्रिसट्ठी", 64: "चौंसट्ठी", 65: "पैंसट्ठी",
    66: "छयसट्ठी", 67: "सतसट्ठी", 68: "अठसट्ठी", 69: "उनन्सत्तरी", 70: "सत्तरी",
    71: "एकहत्तर", 72: "बहत्तर", 73: "त्रिहत्तर", 74: "चौहत्तर", 75: "पचहत्तर",
    76: "छयहत्तर", 77: "सतहत्तर", 78: "अठहत्तर", 79: "उनासी", 80: "असी",
    81: "एकासी", 82: "बयासी", 83: "त्रियासी", 84: "चौरासी", 85: "पचासी",
    86: "छयासी", 87: "सतासी", 88: "अठासी", 89: "उनान्नब्बे", 90: "नब्बे",
    91: "एकानब्बे", 92: "बयानब्बे", 93: "त्रियानब्बे", 94: "चौरानब्बे", 95: "पन्चानब्बे",
    96: "छयानब्बे", 97: "सन्तानब्बे", 98: "अन्ठानब्बे", 99: "उनान्सय", 100: "सय",
}


def int_to_nepali(n: int) -> str:
    """Convert a non-negative integer into natural spoken Nepali words (South Asian grouping)."""
    if n < 0:
        return "माइनस " + int_to_nepali(-n)
    if n <= 100:
        return NEPALI_0_100[n]
    if n < 1000:
        hundreds, rem = divmod(n, 100)
        head = f"{NEPALI_0_100[hundreds]} सय"
        return head if rem == 0 else f"{head} {int_to_nepali(rem)}"
    if n < 100_000:
        thousands, rem = divmod(n, 1000)
        head = f"{int_to_nepali(thousands)} हजार"
        return head if rem == 0 else f"{head} {int_to_nepali(rem)}"
    if n < 10_000_000:
        lakhs, rem = divmod(n, 100_000)
        head = f"{int_to_nepali(lakhs)} लाख"
        return head if rem == 0 else f"{head} {int_to_nepali(rem)}"
    if n < 1_000_000_000:
        crores, rem = divmod(n, 10_000_000)
        head = f"{int_to_nepali(crores)} करोड"
        return head if rem == 0 else f"{head} {int_to_nepali(rem)}"
    arabs, rem = divmod(n, 1_000_000_000)
    head = f"{int_to_nepali(arabs)} अर्ब"
    return head if rem == 0 else f"{head} {int_to_nepali(rem)}"


def year_to_nepali(year: int) -> str:
    """
    Speak 4-digit years the way Nepali speakers naturally say them:
    - 1100..1999 -> 'उन्नाइस सय एकानब्बे' (e.g. 1991), 'उन्नाइस सय नब्बे' (1990)
    - 2000..2099 -> 'दुई हजार एकासी' (2081), 'दुई हजार छब्बीस' (2026)
    """
    if 1100 <= year <= 1999:
        hi, lo = divmod(year, 100)
        if lo == 0:
            return f"{NEPALI_0_100[hi]} सय"
        return f"{NEPALI_0_100[hi]} सय {NEPALI_0_100[lo]}"
    return int_to_nepali(year)


def _expand_number_token(raw: str, is_year_ctx: bool = False) -> str:
    """Expand a Nepali or ASCII numeric token (with optional commas or decimal)."""
    cleaned = raw.translate(DEV_TO_ASCII).replace(",", "")
    if "." in cleaned:
        parts = cleaned.split(".", 1)
        if parts[0].isdigit() and parts[1].isdigit():
            int_part = int_to_nepali(int(parts[0]))
            dec_part = " ".join(NEPALI_0_100[int(d)] for d in parts[1])
            return f"{int_part} दशमलव {dec_part}"
    if not cleaned.isdigit():
        return raw
    val = int(cleaned)
    if len(cleaned) == 4 and (is_year_ctx or 1500 <= val <= 2099):
        return year_to_nepali(val)
    return int_to_nepali(val)


def normalize_nepali_for_speech(
    text: str,
    drop_english_parens: bool = True,
    keep_verse_pauses: bool = False,
) -> str:
    """
    Normalize Nepali prose or poetry for natural TTS playback.
    Fixes: years, numbers, percentages, em/en-dashes, hyphens, asterisks,
    slashes, plus/minus signs, URLs, and optional English parentheticals.
    """
    if not text:
        return ""

    # Normalize Unicode composition cleanly (NFC keeps Devanagari intact)
    s = unicodedata.normalize("NFC", text)

    # 1. Remove URLs and markdown image/link syntax
    s = re.sub(r"https?://\S+", "", s)
    s = re.sub(r"!\[[^\]]*\]\([^\)]*\)", "", s)
    s = re.sub(r"\[([^\]]+)\]\([^\)]+\)", r"\1", s)

    # 2. Remove markdown headings (#), decorative dividers (* * *, ---, ===)
    s = re.sub(r"(?m)^\s*#{1,6}\s*", "", s)
    s = re.sub(r"(?m)^\s*[\*\-\–\—_=~•·]{2,}\s*$", "", s)
    # Remove decorative asterisks / bold / italic markers
    s = re.sub(r"\*+", "", s)
    s = re.sub(r"[_~`^|]", " ", s)

    # 3. Optional: strip pure-English parenthetical glosses like (melanoma), (T cell), (CTA)
    if drop_english_parens:
        s = re.sub(r"\s*\([A-Za-z0-9\s\-\.,/\'\"+]+\)", "", s)

    # 4. Handle year ranges before single numbers: e.g. १९९०–१९९५ or 1990-1995
    num_pat = r"[०-९0-9]+"
    def _range_repl(m):
        a = _expand_number_token(m.group(1), is_year_ctx=True)
        b = _expand_number_token(m.group(2), is_year_ctx=True)
        return f"{a} देखि {b}"

    s = re.sub(rf"({num_pat})\s*[\-–—]\s*({num_pat})", _range_repl, s)

    # 5. Handle explicit signed numbers only (e.g. -5, +10, -५°C) — never normal hyphens
    s = re.sub(
        rf"(?<!\w)-({num_pat}(?:\.{num_pat})?)",
        lambda m: "माइनस " + _expand_number_token(m.group(1)),
        s,
    )
    s = re.sub(
        rf"(?<!\w)\+({num_pat}(?:\.{num_pat})?)",
        lambda m: "प्लस " + _expand_number_token(m.group(1)),
        s,
    )
    # Standalone plus/minus signs between words
    s = re.sub(r"\s*\+\s*", " र ", s)

    # 6. Percentages & temperature degrees: ५०% -> पचास प्रतिशत, °C -> डिग्री सेल्सियस
    s = re.sub(
        rf"({num_pat}(?:\.{num_pat})?)\s*%",
        lambda m: _expand_number_token(m.group(1)) + " प्रतिशत",
        s,
    )
    s = re.sub(r"°\s*[Cc]\b", " डिग्री सेल्सियस", s)
    s = re.sub(r"°\s*[Ff]\b", " डिग्री फरेनहाइट", s)
    s = s.replace("°", " डिग्री")

    # 7. Slashes: word/word -> word वा word (e.g. दिन/रात -> दिन वा रात)
    s = re.sub(r"([\u0900-\u097F\w]+)\s*/\s*([\u0900-\u097F\w]+)", r"\1 वा \2", s)
    s = s.replace("/", " ")

    # 8. Em-dashes & en-dashes:
    #    - Em-dash directly before a Nepali postposition (e.g. मेलानोमा—का) -> attach smoothly
    s = re.sub(r"\s*[—–]\s*(का|को|की|ले|मा|बाट|लाई|सँग|सम्म|द्वारा|हरु|हरू)(?=[\s।?!,]|$)", r"\1", s)
    #    - Tight compound hyphen/en-dash inside Devanagari words (टी–सेल, रक्त–अण्डकोष, कुनै-कुनै) -> join smoothly with space
    s = re.sub(r"([\u0900-\u097F])[–\-]([\u0900-\u097F])", r"\1 \2", s)
    #    - Em-dash (—) or spaced en-dash/hyphen -> natural spoken pause (comma)
    s = re.sub(r"\s*[—–]\s*", ", ", s)
    s = re.sub(r"\s+-\s+", ", ", s)
    # Remove any leftover stray hyphens not between ASCII letters
    s = re.sub(r"(?<![A-Za-z])-(?![A-Za-z])", " ", s)

    # 9. Expand years with explicit prefixes (सन्, वि.सं., ई.सं.)
    s = re.sub(
        rf"(वि\.?\s*सं\.?)\s*({num_pat})",
        lambda m: f"विक्रम संवत् {_expand_number_token(m.group(2), is_year_ctx=True)}",
        s,
    )
    s = re.sub(
        rf"(ई\.?\s*सं\.?)\s*({num_pat})",
        lambda m: f"ईस्वी संवत् {_expand_number_token(m.group(2), is_year_ctx=True)}",
        s,
    )
    s = re.sub(
        rf"(सन्)\s*({num_pat})",
        lambda m: f"सन् {_expand_number_token(m.group(2), is_year_ctx=True)}",
        s,
    )

    # 10. Expand remaining Devanagari/ASCII numbers (with optional commas/decimals)
    s = re.sub(
        r"[०-९0-9]+(?:,[०-९0-9]+)*(?:\.[०-९0-9]+)?",
        lambda m: _expand_number_token(m.group(0)),
        s,
    )

    # 11. Clean quotes, brackets, ellipses, colons, bullets
    s = s.replace("…", ", ").replace("...", ", ")
    s = re.sub(r"[‘’“”\"'«»\[\]{}()]", "", s)
    s = re.sub(r"[•·▪◦‣]", " ", s)
    s = re.sub(r"\s*:\s*", ", ", s)
    s = re.sub(r"\s*;\s*", ", ", s)

    # 12. Collapse duplicate punctuation and whitespace
    s = re.sub(r"(\s*,\s*){2,}", ", ", s)
    s = re.sub(r"\s+([।?!,])", r"\1", s)
    s = re.sub(r",\s*([।?!])", r"\1", s)

    if keep_verse_pauses:
        lines = [re.sub(r"[ \t]+", " ", ln).strip() for ln in s.splitlines()]
        return "\n".join(lines).strip()

    # Preserve paragraph breaks, normalize within paragraphs
    paras = []
    for p in re.split(r"\n\s*\n", s):
        cleaned_p = re.sub(r"\s+", " ", p).strip()
        if cleaned_p:
            if not re.search(r"[।?!.]$", cleaned_p):
                cleaned_p += "।"
            paras.append(cleaned_p)
    return "\n\n".join(paras)


def chunk_nepali_text(normalized_text: str, max_chars: int = 220) -> list[dict]:
    """
    Split normalized Nepali text into optimal chunks (~120-220 chars) for
    Chatterbox-Nepali inference, preserving paragraph pause markers.
    """
    chunks = []
    paragraphs = [p.strip() for p in normalized_text.split("\n\n") if p.strip()]
    for p_idx, para in enumerate(paragraphs):
        # Split on Devanagari danda (।), ?, !
        sentences = re.findall(r"[^।?!]+[।?!]*", para)
        cur = ""
        for sent in sentences:
            sent = sent.strip()
            if not sent:
                continue
            if cur and len(cur) + len(sent) + 1 > max_chars:
                chunks.append({"text": cur.strip(), "pause_ms": 350})
                cur = sent
            else:
                cur = (cur + " " + sent).strip() if cur else sent
        if cur:
            # Longer pause at end of paragraph
            pause = 700 if p_idx < len(paragraphs) - 1 else 300
            chunks.append({"text": cur.strip(), "pause_ms": pause})
    return chunks


if __name__ == "__main__":
    sample = """# भाग ३– क्यान्सरले आफ्नै निधारमा टाँस्ने तारो र एक्स क्रोमोजोमको ताला

सन् १९९१ तिर बेल्जियमको एउटा प्रयोगशालामा वैज्ञानिकहरू छालाको खतरनाक क्यान्सर—मेलानोमा (melanoma)—का कोषहरू नियालिरहेका थिए । उनीहरू एउटा सरल तर जटिल प्रश्नको उत्तर खोज्दै थिए: हाम्रो शरीरका प्रतिरक्षा कोषहरूले क्यान्सरलाई साँच्चै चिन्छन् कि चिन्दैनन् ?

* * *

खोज्दै जाँदा उनीहरूले एउटा अनौठो प्रोटिन फेला पारे, जसलाई शरीरका पहरेदार टी–सेल (T cell)ले बाहिरी शत्रु ठानेर सिधै आक्रमण गर्थे । हाम्रा सामान्य कोषमा ४६ वटा क्रोमोजोम हुन्छन् भने शुक्रकीटमा त्यसको आधा, अर्थात् २३ वटा मात्रै ।

सन् १९९०–१९९५ बीचमा ५०% भन्दा बढी परीक्षण (+2 र -5°C मा) दिन/रात चलिरहे — वि.सं. २०८१ सम्म आइपुग्दा यो कथा अझै रोचक बनेको छ ।"""

    out = normalize_nepali_for_speech(sample, drop_english_parens=True)
    print("=== NORMALIZED NEPALI ===")
    print(out)
    print("\n=== CHUNKS ===")
    for i, c in enumerate(chunk_nepali_text(out), 1):
        print(f"[{i}] ({len(c['text'])} chars, pause {c['pause_ms']}ms): {c['text']}")
