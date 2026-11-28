# The editing session behind this skill

One stream recording, about an hour, screen plus webcam, spoken in mixed Bangla and English, with music playing under part of it. The brief: five horizontal videos of up to three minutes on named topics, ten vertical shorts, and a thumbnail, title and description for each. Tool: the mockingbird MCP, driven by Claude Code.

## What happened, in order

1. **First cut.** Stock Whisper transcript, tight pause cutting, punch-in zooms on cuts, meme cards, 1.15× speed, moments picked as best bits. Rejected piece by piece: no cards, no zoom, no speed-up, "no story line just random clips".
2. **Framing.** The 9:16 crop cut off the screen and the face. Replaced with a stack: full screen on top, webcam below, over a blurred copy of the screen.
3. **Music.** One long video had stream music louder than the voice. A filter chain got about 5 dB of separation. Demucs (htdemucs, two stems) separated the voice cleanly; the music went back in about 24 dB lower and the mix was set to -14 LUFS.
4. **Chopped sentences.** Loosening the pause rule (cut at ≥0.9 s, trim only ≥2 s dead air) helped, but sentences still got cut. The real cause: stock Whisper garbled the Bangla and auto mode translated it to English, so the editor never saw the true sentence ends.
5. **Bangla model.** Installed a Bangla Whisper fine-tune (tugstugi medium) converted to ggml. A full-hour pass timed out, so transcription runs in chunks. Word times drift on long windows, so every cut edge is checked with a 4–6 s slice.
6. **Understanding first.** The streamer asked for the message and emotion to be understood before cutting. Each video was replanned as one or two continuous stretches in story order.
7. **Topic split.** One video kept ending abruptly because it ran into the next topic. It became two videos.
8. **Story arc.** The streamer asked for problem → buildup → conclusion → resolution. All 16 videos were replanned, with the opening line of every step written down before cutting. Length went past three minutes with the streamer's agreement ("content needs to be good").
9. **Review.** A technical pass (loudness, black and frozen frames) and four reviewer agents checked every edge and join. Nine videos were re-cut for a clipped first word, a dangling last phrase or an opening that needed the previous video.
10. **Verdict.** The streamer liked one long video out of six, and none of the others. On that one they asked for: jump cuts of them doing the work in the terminal, the permission-prompt wait removed, and the backstory moved from the opening to the end. They also asked for the jump cuts to show shell commands, not editor typing, and for a small on-screen correction of a number they misspoke. The skill was narrowed to long-form, with that video as its reference.

## What was delivered

Six long videos (about 1 to 6 minutes), ten shorts (0:30 to 1:40), a thumbnail for each, a titles-and-descriptions file with chapters, and the arc plan. All at about -14 LUFS.

## What it taught

- The editor has to read the speech in its own language. Everything else failed until that was fixed.
- The default "retention editing" toolkit (zooms, cards, speed, tight cuts) was unwanted in full.
- A story arc written before cutting fixes the "random clips" problem; pause rules fix the "let me finish" problem. They are separate problems.
- Checks made from transcripts and loudness are not the same as listening. Say which one was done.
- One approved video out of six means the skill's taste rules are still young. They're in SKILL.md under "What the streamer liked" and "What users hate", and both lists grow with each round.
