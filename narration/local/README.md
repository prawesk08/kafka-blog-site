# Local narration (no API)

Runs on your own computer. No keys, no accounts, no cost per recording.

- English: Kokoro, voices `af_heart` (female) and `am_michael` (male)
- Nepali: Piper, `ne_NP-google` speaker 16 (female) and `ne_NP-chitwan` (male)

## Use
1. First time: double-click `start.command` (it downloads the voices, about 500 MB, then opens the page).
2. On the page: paste a text or a kafka.blog post address, choose Essay / Story / Poem and the voice, press **Narrate**.
3. The MP3s land in `out/`.

From Terminal:

    ./.venv/bin/python narrate.py post https://www.kafka.blog/2026/11/birth-of-civilization-1-first-farmers.html
    ./.venv/bin/python narrate.py text poem.txt --kind poem --title "Blue hour"

## Reading styles
Set in `STYLES` at the top of `narrate.py`: speed, pause after each paragraph and line, and the music level.
Poems are read slower, with a pause after every line and a longer one between verses, over soft music.

## Music
Put your own track in `music/` (mp3, wav, m4a) and it is used under poems, looped and faded.
With the folder empty the program makes its own quiet pad, so there is never a licence question.
