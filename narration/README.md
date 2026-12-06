# Automatic narration

After every publish, the **Narration** GitHub job (`.github/workflows/narrate.yml`, script `scripts/narrate.mjs`)
records a female and a male reading of each new post and puts them on audio.kafka.blog:

| Post | Engine | Voices (female / male) |
|---|---|---|
| English essays and articles | Microsoft Azure Speech | Ava / Andrew |
| Nepali articles, poems in both languages, English letters and stories | Google Gemini (`gemini-3.8-flash-tts`) | Aoede / Orus |

Voices, the start date and the rules are in `narration/config.mjs`.

- Only posts dated on or after `since` are recorded by themselves. Hand-made narrations are never replaced.
- A post recorded by the job is recorded again when its text changes.
- The admin's post settings (Listen and watch) have a **Record narration** button for one post.
- Every recording gets a new file name, so old copies in browser caches never play by mistake.
- The previous `manifest.json` is kept in the bucket under `manifest-backups/` before the first change of each run.

## One-time setup (secrets live only in GitHub, never in files)

GitHub > repository Settings > Secrets and variables > Actions > New repository secret:

1. `AZURE_SPEECH_KEY` and `AZURE_SPEECH_REGION`: Azure portal > Create a resource > **Speech** (Azure AI services) >
   Keys and Endpoint: Key 1, and the Location/Region (e.g. `eastus`).
2. `GEMINI_API_KEY`: aistudio.google.com > Get API key. Turn on billing for the project: on the free tier Google may use the text.
3. `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`: Cloudflare > R2 > Manage API tokens > Create token,
   permission **Object Read & Write**, limited to the `kafka-audio` bucket. The account id is on the R2 overview page.
4. `DEPLOY_HOOK_URL`: the same Deploy Hook address the Worker uses (Workers > kafka-blog-site > Settings > Builds).

Try it first with Actions > Narration > Run workflow, a post path, and "Only list what would be recorded" ticked.
