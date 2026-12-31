# Arabic pronunciation review for Cboard

[Open the listening page](https://cboard-org.github.io/arabic-pronunciation/)

Help check how [Cboard](https://github.com/cboard-org/cboard) speaks Modern Standard Arabic. This is a volunteer review tool. The test readings are drafts, and some intentionally demonstrate problems. Nothing on this page updates Cboard or Crowdin.

## Listen and choose

1. Tap **Play both**. You’ll hear the original, then the version with Arabic vowel marks. Tap either Arabic reading to replay it. When a word has more than one meaning, look for a short hint under the English name.
2. Choose the clearer reading for the picture. If both sound good, choose **marked**. If neither works, the right arrow skips without saving a vote. **Undo** reverses the last choice. With the comparison focused, use **1** for original or **2** for marked after hearing both. The speaker menu can turn on automatic playback for the next pair.
3. Tap **Export** to download your JSON file and send it to the Cboard team. You can stop at any point. After the first 50, **Keep going** opens another set. The set menu shows how many pairs remain in each set and lets you jump to any of them.

The first 50 include 40 individual readings and 10 phrases. They cover changes in meaning, everyday requests, pain and personal care, first-person verbs and words spoken together. All 3,148 other pairs are available in subsequent sets of up to 50. Comparisons whose audio differed on Majed for Mac come first. Other voices may behave differently. This is a targeted check, so a good result on the first 50 cannot establish accuracy across the catalog.

The original is the baseline for each comparison. It can be the selected text, a Phase 1 suggestion, an earlier alternative or an unsubmitted draft.

## Speech and privacy

Use the speaker in the header to adjust the Arabic voice, speed or automatic playback. If Android offers a voice test, confirm only if you hear Arabic clearly. Online voices can send text to a speech service. The page contains no audio recordings or analytics.

Reviews stay in this browser on this device, separately for each voice and speed. Export before clearing browser data. The file includes saved decisions across all voices and speeds. Each symbol has a Cboard translation key. Phrase decisions list their component keys and apply to the whole phrase. Nothing is submitted automatically.

## Files

Serve this directory with a static HTTP server. No build step is required. The catalog stores the text, audio comparison result and image references. The image scripts contain WebP thumbnails. The catalog revision identifies compatible saved reviews.

## Credits

The symbols were rendered at thumbnail size from the [Cboard collection](https://github.com/cboard-org/cboard/tree/9855c6322ea4dea189c563289e741e45fc6a7878/public/symbols). The [artwork list](artwork.csv) maps each image to its source and collection.

- [Mulberry Symbols](https://mulberrysymbols.org/) by Steve Lee, originally Paxtoncrafts Charitable Trust. Thumbnails retain [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
- [ARASAAC pictograms](https://arasaac.org/terms-of-use) by Sergio Palao, owned by the Government of Aragón. Thumbnails retain [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/).
- Cboard artwork and language resources come from the [Cboard project](https://github.com/cboard-org/cboard) and its contributors. Third-party names and marks belong to their respective owners.
