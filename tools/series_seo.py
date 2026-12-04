#!/usr/bin/env python3
"""Search titles, keywords (and two repaired descriptions) for the Roman Britannia and biology/science posts.
Only the headline Google shows and the meta keywords change; each post's own heading stays as written.
Idempotent. Usage: tools/series_seo.py"""
import glob, json, os, re

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
B = ' | Kafkaintherun'

SEO = {
# ---------------- Roman Britannia (English) ----------------
'2026/11/story-of-roman-britannia-part-1-work-of-giants': ("Before Rome Conquered Britain: Stonehenge, Caesar and Caligula" + B,
  ["Roman Britain", "Roman Britannia", "before the Roman conquest of Britain", "Julius Caesar invasion of Britain", "Caesar Britain 55 BC", "Caligula seashells", "Stonehenge", "Iron Age Britain", "ancient Britons", "woad"]),
'2026/11/the-story-of-roman-britannia-part-ii': ("Claudius, Boudica and the Roman Conquest of Britain" + B,
  ["Roman conquest of Britain", "Claudius invasion of Britain 43 AD", "Boudica rebellion", "Boudicca", "Londinium", "Roman London", "Roman Britain", "Roman Britannia", "Iceni"]),
'2026/11/story-of-roman-britannia-part-3-hadrians-wall-warlords': ("Hadrian's Wall and the Rebel Generals of Roman Britain" + B,
  ["Hadrian's Wall", "why was Hadrian's Wall built", "Agricola", "Roman Scotland", "Clodius Albinus", "Constantine the Great York", "Roman Britain", "Roman Britannia", "Roman army in Britain"]),
'2026/11/story-of-roman-britannia-part-4-end-of-roman-britain': ("Why Did the Romans Leave Britain? The End of Roman Britain, 410 CE" + B,
  ["why did the Romans leave Britain", "end of Roman Britain", "Rescript of Honorius 410", "Constantine III", "Magnus Maximus", "fall of Roman Britain", "Anglo-Saxons", "The Ruin poem", "Roman Britain", "Roman Britannia"]),
# ---------------- Roman Britannia (Nepali) ----------------
'2026/11/roman-britannia-bhag-1-daityaharuko-kaam': ("रोमन ब्रिटानिया भाग १: रोम आउनुअघिको बेलायत, स्टोनहेन्ज र जुलियस सिजर" + B,
  ["रोमन ब्रिटानिया", "रोमन बेलायत", "बेलायतको इतिहास", "स्टोनहेन्ज", "जुलियस सिजर", "क्यालिगुला", "Roman Britain in Nepali", "Roman Britannia Nepali", "belayat ko itihas"]),
'2026/11/roman-britannia-bhag-2-roman-britanniako-janma': ("रोमन ब्रिटानिया भाग २: क्लडियसको बेलायत विजय र रानी बुडिकाको विद्रोह" + B,
  ["रोमन ब्रिटानिया", "रोमन बेलायत", "क्लडियस", "रानी बुडिका", "बुडिकाको विद्रोह", "लन्डिनियम", "बेलायतको इतिहास", "Roman Britain in Nepali", "Boudica Nepali"]),
'2026/11/roman-britannia-bhag-3-parkhal-ra-yuddhapramukh': ("रोमन ब्रिटानिया भाग ३: हेड्रियनको पर्खाल र विद्रोही सेनापतिहरू" + B,
  ["रोमन ब्रिटानिया", "हेड्रियनको पर्खाल", "Hadrian's Wall Nepali", "एग्रिकोला", "कन्स्टान्टाइन", "रोमन सेना", "बेलायतको इतिहास", "Roman Britain in Nepali"]),
'2026/11/roman-britannia-bhag-4-lamo-bidai': ("रोमन ब्रिटानिया भाग ४: रोमले बेलायत किन छोड्यो? सन् ४१० को अन्त्य" + B,
  ["रोमन ब्रिटानिया", "रोमले बेलायत किन छोड्यो", "रोमन बेलायतको अन्त्य", "होनोरियस", "कन्स्टान्टाइन तृतीय", "एङ्ग्लो-स्याक्सन", "बेलायतको इतिहास", "Roman Britain in Nepali"]),
# ---------------- biology and science (English) ----------------
'2025/12/darkantigens': ("Dark Antigens and Transposons: Hidden Targets for Cancer Immunotherapy" + B,
  ["dark antigens", "transposons", "transposable elements", "jumping genes", "cryptic antigens", "tumor antigens", "cancer immunotherapy", "T cells", "endogenous retroviruses"]),
'2026/01/pancreatic-cancer-breakthrough-spain-cnio-reality-check': ("Pancreatic Cancer Breakthrough in Spain (CNIO): A Reality Check" + B,
  ["pancreatic cancer", "pancreatic cancer cure", "CNIO pancreatic cancer", "Mariano Barbacid", "pancreatic cancer mice", "KRAS", "cancer research news", "cancer breakthrough"]),
'2026/09/how-dna-copies-itself': ("How Does DNA Copy Itself? DNA Replication Explained Simply" + B,
  ["how does DNA copy itself", "DNA replication", "DNA polymerase", "helicase", "proofreading", "semi-conservative replication", "molecular biology", "genetics explained"]),
'2026/09/rosalind-franklin-the-dark-lady-of-dna': ("Rosalind Franklin and Photo 51: The Woman Behind DNA's Structure" + B,
  ["Rosalind Franklin", "Photo 51", "DNA double helix", "Watson and Crick", "who discovered DNA structure", "women in science", "X-ray crystallography", "Maurice Wilkins"]),
'2026/09/we-have-beaten-cancer-in-mice-when-will-it-be-beaten-in-humans': ("Cancer Is Cured in Mice. Why Not in Humans Yet?" + B,
  ["cancer cured in mice", "why cancer cures in mice fail in humans", "mouse models of cancer", "clinical trials", "cancer drug development", "cancer research", "translational research"]),
'2026/10/cousin-marriage-genetic-disease-tutankhamun-habsburgs': ("Cousin Marriage and Genetic Disease: From Tutankhamun to the Habsburgs" + B,
  ["cousin marriage", "consanguinity", "inbreeding genetic disease", "recessive genes", "Habsburg jaw", "Tutankhamun", "Queen Victoria hemophilia", "genetics"]),
'2026/10/covid-19-long-covid-and-the-old-diseases-it-reawakens': ("Long COVID: Why the Body Stays at War After COVID-19" + B,
  ["long COVID", "long COVID causes", "post-COVID syndrome", "viral reactivation", "Epstein-Barr virus reactivation", "immune system after COVID", "COVID-19"]),
'2026/10/elephant-and-cancer': ("Why Don't Elephants Get Cancer? Peto's Paradox Explained" + B,
  ["why don't elephants get cancer", "Peto's paradox", "elephants cancer", "TP53", "cancer and body size", "cancer evolution", "cancer biology"]),
'2026/10/why-does-the-body-treat-a-new-kidney-as-an-enemy': ("Kidney Transplant Rejection: Why the Body Attacks a New Kidney" + B,
  ["kidney transplant rejection", "organ rejection", "immunosuppressants", "HLA matching", "transplant immunology", "kidney transplant", "immune system"]),
'2026/11/how-salamandar-grows-its-limbs-story': ("How Do Salamanders Regrow Their Limbs? Regeneration Explained" + B,
  ["how do salamanders regrow limbs", "limb regeneration", "salamander regeneration", "axolotl", "blastema", "regenerative medicine", "Nepal salamander", "thakthake"],
  "A gecko only regrows a copy of its tail. Nepal's thakthake salamander rebuilds a whole leg, with bone, nerves and toes. How regeneration works, and why we can't."),
'2026/11/lobsters-dont-age-they-die-of-exhaustion-the-trade-off-multicellular-life-makes-with-death': ("Why Don't Lobsters Age? Telomerase and the Price of Living Forever" + B,
  ["do lobsters age", "are lobsters immortal", "lobster telomerase", "lobster telomeres", "telomerase", "telomeres and aging", "negligible senescence", "aging and cancer"]),
'2026/11/the-mysterious-life-of-the-eel-guests-of-the-river-children-of-the-sea': ("Where Do Eels Come From? The Strange Life Cycle of the Eel" + B,
  ["where do eels come from", "eel life cycle", "Sargasso Sea", "eel migration", "how do eels reproduce", "leptocephalus", "glass eels", "the eel question"]),
'2026/11/viruses-that-live-in-us-and-cancer-part-1': ("Which Viruses Cause Cancer? Oncoviruses and the First Human Cancer Virus" + B,
  ["viruses that cause cancer", "oncoviruses", "Epstein-Barr virus", "Rous sarcoma virus", "HPV and cancer", "first human cancer virus", "infection and cancer"]),
'2026/11/viruses-that-live-in-us-and-cancer-part-2': ("Almost Everyone Carries EBV. Why Doesn't Everyone Get Cancer?" + B,
  ["Epstein-Barr virus", "EBV cancer", "why doesn't everyone get cancer", "HPV vaccine", "immune surveillance", "cancer and aging", "oncoviruses"]),
# ---------------- biology and science (Nepali) ----------------
'2026/09/jin-ra-dna-pratilipi': ("डीएनएले आफ्नो प्रतिलिपि कसरी बनाउँछ? सजिलो भाषामा" + B,
  ["डीएनए", "डीएनए प्रतिलिपि", "जिन", "वंशाणु", "DNA replication Nepali", "DNA in Nepali", "जीवविज्ञान"]),
'2026/09/musama-cancer-jitiyo-manisma-kahile': ("मुसामा क्यान्सर निको भयो, मानिसमा किन अझै भएन?" + B,
  ["क्यान्सर", "क्यान्सरको उपचार", "क्यान्सर अनुसन्धान", "मुसामा प्रयोग", "cancer in Nepali", "cancer cure mice Nepali", "क्लिनिकल ट्रायल"]),
'2026/09/rosalind-franklin-nepali': ("रोजालिन्ड फ्रांकलिन र फोटो ५१: डीएनएको संरचनाको कथा" + B,
  ["रोजालिन्ड फ्रांकलिन", "फोटो ५१", "डीएनएको संरचना", "वाट्सन र क्रिक", "महिला वैज्ञानिक", "Rosalind Franklin Nepali"]),
'2026/10/covid-long-covid-purana-rog': ("लङ कोभिड के हो? कोभिडपछि ब्युँतिने पुराना रोग" + B,
  ["लङ कोभिड", "कोभिड-१९", "कोभिडपछिका समस्या", "भाइरस", "रोग प्रतिरोध क्षमता", "long COVID Nepali"]),
'2026/10/hatti-lai-cancer-kina-lagdaina': ("हात्तीलाई क्यान्सर किन कम लाग्छ?" + B,
  ["हात्ती र क्यान्सर", "क्यान्सर", "पेटोको प्याराडक्स", "Peto's paradox Nepali", "elephant cancer Nepali", "जीवविज्ञान"]),
'2026/10/mamachela-phupuchela-bihe-genetic-rog': ("मामाचेला-फुपूचेला बिहे र वंशाणुगत रोग: जोखिम किन बढ्छ?" + B,
  ["मामाचेला फुपूचेला बिहे", "नातामा बिहे", "वंशाणुगत रोग", "जेनेटिक रोग", "cousin marriage Nepali", "consanguinity Nepal"]),
'2026/10/mirgaula-pratyaropan-nepali': ("मिर्गौला प्रत्यारोपण: शरीरले नयाँ मिर्गौलालाई किन अस्वीकार गर्छ?" + B,
  ["मिर्गौला प्रत्यारोपण", "मिर्गौला", "किड्नी ट्रान्सप्लान्ट", "रोग प्रतिरोध क्षमता", "kidney transplant Nepal", "kidney transplant Nepali"]),
'2026/11/bam-machha-rahasyamaya-jiwan': ("बाम माछा कहाँ जन्मन्छ? बाम माछाको रहस्यमय जीवन" + B,
  ["बाम माछा", "बाम माछाको जीवनचक्र", "सार्गासो सागर", "eel Nepali", "bam machha", "माछा"]),
'2026/11/cancer-janya-virus-sabaima-bhag-2': ("क्यान्सर गराउने भाइरस सबैमा हुन्छ, तर सबैलाई क्यान्सर किन लाग्दैन? (भाग २)" + B,
  ["क्यान्सर गराउने भाइरस", "ईबीभी", "एचपीभी", "एचपीभी खोप", "क्यान्सर", "भाइरस र क्यान्सर", "HPV vaccine Nepal"]),
'2026/11/sharirma-dera-jamaune-virus-cancer-bhag-1': ("कुन भाइरसले क्यान्सर गराउँछ? भाइरस र क्यान्सरको कथा (भाग १)" + B,
  ["भाइरसले क्यान्सर", "अन्कोभाइरस", "क्यान्सर", "क्यान्सर के हो", "भाइरस र क्यान्सर", "cancer virus Nepali"]),
'2026/11/lobster-budho-hudaina-telomerase': ("लब्स्टर किन बुढो हुँदैन? टेलोमेरेज र लामो आयुको मूल्य" + B,
  ["लब्स्टर", "टेलोमेरेज", "टेलोमियर", "बुढ्यौली", "lobster Nepali", "telomerase Nepali", "जीवविज्ञान"]),
'2026/11/phatyangra-salah-kasari-banchha': ("फट्याङ्ग्रा कसरी सलह बन्छ? सलहको बथानको रहस्य" + B,
  ["सलह", "फट्याङ्ग्रा", "सलहको आक्रमण", "सेरोटोनिन", "locust Nepali", "salah Nepal"]),
'2026/11/thakthake-salamander-khutta-feri-palauchha': ("थकथकेले काटिएको खुट्टा कसरी फेरि उमार्छ? माईपोखरीको सालामान्डर" + B,
  ["थकथके", "सालामान्डर", "माईपोखरी", "अङ्ग फेरि पलाउने", "salamander Nepal", "Himalayan newt", "जीवविज्ञान"],
  "माईपोखरीको थकथकेले काटिएको खुट्टा हड्डी, नसा र औँलासहित फेरि उमार्छ। यो कसरी हुन्छ, र मानिसको शरीरले किन सक्दैन?"),
}


def yaml_str(v):
    return json.dumps(v, ensure_ascii=False)


def apply(path, seo, kws, desc=None):
    f = glob.glob(os.path.join(ROOT, 'content', 'posts', path + '.*'))
    if not f: return f'MISSING {path}'
    s = open(f[0], encoding='utf-8').read()
    head, sep, body = s[4:].partition('\n---')
    lines = [l for l in head.split('\n') if not re.match(r'^(seo_title|keywords):', l)]
    # drop an existing block-style keywords list
    out, skip = [], False
    for l in lines:
        if skip and re.match(r'^\s+-\s', l): continue
        skip = False
        out.append(l)
    lines = out
    if desc:
        lines = [l for l in lines if not l.startswith('description:')]
        lines.append('description: ' + yaml_str(desc))
    lines.append('seo_title: ' + yaml_str(seo))
    lines.append('keywords: ' + yaml_str(kws))
    new = '---\n' + '\n'.join(lines) + '\n---' + body
    if new != s: open(f[0], 'w', encoding='utf-8').write(new); return 'updated'
    return 'unchanged'


if __name__ == '__main__':
    for p, v in SEO.items():
        t, k = v[0], v[1]
        assert len(t) <= 95, (p, len(t))
        print(apply(p, t, k, v[2] if len(v) > 2 else None), p)
