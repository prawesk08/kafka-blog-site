// Narration settings. Change voices or rules here; the GitHub job (.github/workflows/narrate.yml) reads this file.
export default {
  // Only posts dated on or after this day are recorded automatically. Older posts keep the narration they have.
  // To record older posts that have none, move this date back (or use "Record" in the admin for one post).
  since: '2026-12-01',

  // English essays and articles: Microsoft Azure Speech. Voice names from Azure's voice gallery.
  azure: {
    f: 'en-US-AvaMultilingualNeural',
    m: 'en-US-AndrewMultilingualNeural',
    rate: '0%', // e.g. '-5%' to read a little slower
  },

  // Nepali articles, and poems in both languages: Google Gemini TTS.
  gemini: {
    model: 'gemini-3.8-flash-tts',
    f: 'Aoede',
    m: 'Orus',
    // How the voice should read. The text follows after a blank line.
    style: {
      prose: { en: 'Read this aloud in a calm, warm storytelling voice, at an unhurried pace:', ne: 'यो लेख शान्त, न्यानो र स्पष्ट स्वरमा, नहतारिई पढ्नुहोस्:' },
      poem: { en: 'Recite this poem slowly and with feeling, pausing at the end of each line and longer between verses:', ne: 'यो कविता बिस्तारै, भावपूर्ण स्वरमा वाचन गर्नुहोस्; हरेक हरफपछि रोकिनुहोस्, श्लोकबीच अलि लामो विश्राम लिनुहोस्:' },
    },
  },

  // Which engine reads what. role is poem | story | letter | editorial.
  // English letters, stories and monologues go to Gemini, as in the earlier hand-made batches. Set to 'azure' to change.
  engineFor(role, lang) {
    if (lang === 'ne') return 'gemini';
    if (role === 'poem') return 'gemini';
    if (role === 'story' || role === 'letter') return 'gemini';
    return 'azure';
  },
};
