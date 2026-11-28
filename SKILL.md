---
name: live-clips
description: Cut a long live-stream recording or VOD (screen plus webcam, Bangla and English or any mixed-language talk, possibly with background music) into horizontal long-form videos and vertical shorts with the mockingbird MCP. Use when the user asks to cut clips, highlights, videos or shorts from a live stream, a stream recording, a VOD or a long screen recording with a webcam, or says "clip my stream".
---

# live-clips

Turn one long stream recording into finished videos that sound like the streamer telling a story, not like a clip farm. Every rule here came from a real editing session where the streamer rejected the opposite. When a rule seems too strict, read "What users hate" at the end before bending it.

Status of each part:
- **Long-form: proven.** The one video the streamer liked was made this way, then tuned with the feedback in "What the streamer liked".
- **Shorts: provisional.** The layout fixed the framing complaint, but no short has been approved yet. Offer shorts, don't assume them.

Needs: the mockingbird MCP, ffmpeg, and for Bangla or music the two one-time setups below. Paths below use `<source>` for the recording, `<work>` for a working folder and `<out>` for the delivery folder.

## 1. Brief: understand before cutting

Do this before choosing a single moment.

1. Transcribe the whole recording in the language it's spoken in (step 2). Never edit from a translation: it hides the meaning, the emotion and the real sentence ends.
2. Read the whole transcript. For each stretch write down three things: the **message** (what are they telling the viewer), the **emotion** (joking, angry, embarrassed, proud, tired) and where the thought **starts and finishes**.
3. List the topics the streamer covered. Each long video is one topic. If two topics sit next to each other, make two videos; don't end one on the first half of the next.
4. Ask the streamer which topics they want if they haven't said. If they named them, keep any moment they asked for by name.

If you can't say in one sentence what a video tells the viewer, you aren't ready to cut it.

## 2. Bangla transcription

Stock Whisper (large-v3 included) garbles Bangla, and `language: auto` silently translates it to English. Use a Bangla fine-tune.

One-time setup (about 1.5 GB, ask before downloading):

```bash
python3.12 -m venv ~/.local/share/demucs-venv   # shared with the music step
~/.local/share/demucs-venv/bin/pip install transformers huggingface_hub torch
mkdir -p ~/.local/share/bangla-whisper && cd ~/.local/share/bangla-whisper
~/.local/share/demucs-venv/bin/python -c "from huggingface_hub import snapshot_download; snapshot_download('bengaliAI/tugstugi_bengaliai-asr_whisper-medium', local_dir='hf-model')"
git clone --depth 1 https://github.com/openai/whisper.git openai-whisper
git clone --depth 1 https://github.com/ggml-org/whisper.cpp.git whisper-cpp
mkdir -p out && ~/.local/share/demucs-venv/bin/python whisper-cpp/models/convert-h5-to-ggml.py hf-model openai-whisper out
mv out/ggml-model.bin ~/.mockingbird/models/ggml-bn-tugstugi-medium.bin
```

Then call mockingbird `transcribe` with `language: "bn"` and `model: "ggml-bn-tugstugi-medium.bin"`.

- **Chunk long files.** A full hour times out. Transcribe in chunks of about 10 minutes and add each chunk's offset.
- English words come out in Bangla script ("লেটস পুল আপ দ্য ডেটা"). That's readable; leave it.
- Word times from long windows drift by up to 10 s. Use them to find a passage, never to place a cut (step 5).
- For another language, the same shape applies: find a fine-tune for it, convert to ggml, set `language`.

## 3. Music

Streams often have music playing. It ends up louder than the voice and it fills the pauses, which breaks pause detection.

1. Run mockingbird `audio_stats` on the source, and on any stretch where a scene or overlay changes.
2. Where there's music, separate it with Demucs (`htdemucs`, `--two-stems=vocals`) in a venv:
   ```bash
   ~/.local/share/demucs-venv/bin/pip install demucs soundfile
   scripts/demucs_mix.sh <render>.mp4 <out>.mp4
   ```
   The script mixes the music back about 24 dB under the voice (volume 0.063) and loudnorms to -14 LUFS, true peak -1.5. Removing the music completely sounds dead; keep it low.
3. For pause detection inside a music stretch, run `scripts/silences.sh` on the Demucs `vocals.wav` of that stretch, with the stretch's start time as the offset.

A plain filter chain (EQ, gate, denoise) only gets about 5 dB of separation. Don't bother.

## 4. Story arc

Every video, long or short, is planned as four steps before any cutting:

**PROBLEM → BUILDUP → CONCLUSION → RESOLUTION**

- **Problem:** the tension or question, in the streamer's words. This is the opening.
- **Buildup:** the story, the demo, the evidence.
- **Conclusion:** the point it was all heading to.
- **Resolution:** what they do about it, or what's next. The video ends on a finished thought.

Write the plan to `<work>/arcs.md`: for each step, the source range and **the line that opens it**, quoted in the original language. Show it to the streamer if they're around. Then cut.

Rules for the plan:
- One topic per video, built from one or two continuous stretches where possible. Many small pieces feel like a collage.
- Steps may come from different parts of the stream, but each step must make sense after the one before it. Read the joins aloud in your head: a clip that opens with "that's why…" needs its "that".
- Don't open on backstory. The streamer asked for the backstory to move to the end when it opened a video. Open on the thing itself.
- A video that needs the previous video to make sense has the wrong opening line.

## 5. Cut rules

```bash
scripts/silences.sh <source> > <work>/silences.txt
scripts/snap.py <work>/silences.txt <work>/plans.json <source> > <work>/projects.json
```

`plans.json` holds rough ranges per video from your arc plan. `snap.py` applies the rules and writes one mockingbird project per video; save each as `project.json` and render it.

- **Cut only at sentence pauses of 0.9 s or more.** Keep 0.25 s of the pause on each side of the cut.
- **Never cut mid-sentence or mid-thought.** Every clip starts on a sentence start and ends after a finished sentence. No dangling "but that…", no stray "so" at the end.
- **Trim only dead air of 2 s or more** inside a clip (down to 0.6 s). Shorter pauses are how the person talks; leave them.
- **Some silences are the content** (a silent panic, a beat before a punchline). Mark those ranges `"keep"`.
- **An edge with no real pause near it is a wrong edge.** `snap.py` reports it; pick a different sentence.
- **Slice-test every edge.** Transcribe 4–6 s on each side of every cut and every join, and read it. This is the only check that catches a clipped first word.
- **Whisper puts words up to 0.9 s early after a pause.** The first word after a silence is the one that gets clipped. When a slice and the loudness disagree, trust the loudness (the first rise after the pause is the word).

## 6. Style

Plain clips. Normal speed. That's the whole style.

- No zooms or punch-ins, no cards, no captions, no text, no motion graphics, no memes, no speed-up, no added music.
- In mockingbird: `"captions": null`, `"look": {"skipped": true}`, empty `texts` and `inserts`.
- Add any of these only when the streamer asks for that thing by name.

## 7. Length

A target such as 3:00 is a guide, not a cap. Content first. To get shorter, drop retakes, rambles and waiting; never drop substance or cut off a thought. If it's still long and still good, let it run and say so in the report.

## 8. Shorts layout (provisional)

Never crop the screen to fill 9:16. The viewer must see the entire screen.

1080×1920, three layers: a blurred, darkened copy of the screen as the background, the full 16:9 screen at the top, the webcam below it.

```bash
scripts/stack_short.sh <render>.mp4 <short>.mp4 [cam_crop]
```

```
[0:v]split=3[a][b][c];
[a]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,boxblur=30:2,eq=brightness=-0.25[bg];
[b]scale=1080:608[scr];
[c]crop=iw*0.29:ih*0.285:iw*0.705:ih*0.715,scale=1080:-2[cam];
[bg][scr]overlay=0:290[t];
[t][cam]overlay=0:918,format=yuv420p[v]
```

The `crop` on `[c]` is the webcam's box in the source (here bottom-right). Grab a frame with mockingbird `frames`, measure the box, and check a frame of the result: whole face in, nothing of the screen cut off.

A short follows the same arc and cut rules as a long video. It's a complete small story, not a fragment of a long one.

## 9. Packaging

For each video:
- **Thumbnail:** 1280×720. Pick the frame where the emotion peaks, cut the streamer out of it, and put them against the subject of the video. Few words or none. Use the streamer's own photos or frames only.
- **Title:** what happens, in their voice. "Title" means the YouTube title.
- **Description:** two or three short paragraphs in the first person, then chapters. Chapters come from the arc: one per step, with times measured on the finished file.
- Write them to `<out>/titles-descriptions.md`, and copy `arcs.md` next to the videos.

## 10. Review

Before reporting anything as done:
1. Technical pass on every file: loudness (about -14 LUFS), size, black frames, frozen frames. A freeze that is real footage (a still page, a privacy scene) is fine; say so.
2. Run the `mockingbird:reviewer` agent per batch of videos. Give it the file, the source, `arcs.md` and these rules. It checks every edge and join with slice transcripts and loudness, and the arc.
3. Fix everything it flags in one pass, re-render each video once.
4. Report honestly. If nobody listened to the result, say the checks were transcripts and audio levels, and ask the streamer to play the start and end of each video.

## What the streamer liked

Add to this list every time something is approved.

- **Showing the work as jump cuts.** A run of short silent clips of them typing the command, opening the file, starting the tool, then the result. Silent stretches where they are *doing* something on screen are good material.
- **Cutting the waiting.** Permission prompts, installs, loading: remove the whole stretch, even if it also removes a live mishap.
- **Finishing the sentence before a requested cut point.** When they name a time, start at the next sentence boundary after it, not on the exact second.
- **Splitting two topics into two videos** when one video kept ending abruptly.

## What users hate

Each of these was tried and rejected. Don't try them again without being asked.

| Tried | What they said | Do instead |
|---|---|---|
| Meme cards, text overlays, motion graphics | "ew dont put any cards… just clips" | Plain clips |
| Punch-ins and alternating zoom on cuts | "what is this zoom zoom effect" | No zoom, hard cuts at pauses |
| Speech sped up (1.15×) | "dont do 1.5" | Normal speed |
| Tight pause cutting (0.3 s gaps) | "let me finish a sentence properly then cut" | Cut at ≥0.9 s pauses only, trim only ≥2 s dead air |
| Editing from an English translation of Bangla | "are you having trouble understanding bangla?" | Bangla fine-tune, read the original |
| Best-of bits in shuffled order | "no story line just random clips", "random collage of words" | One topic, story arc, continuous stretches |
| Picking moments by keywords or energy | "understand the video, what information I am trying to convey, understand the emotions" | Brief first: message and emotion per stretch |
| Cropping the screen for 9:16 | "i want to see the entire computer screen" | Stacked layout, full screen |
| A crop that cut the face | "bad framing… is cutting" | Check a frame of every layout |
| Music louder than the voice | "background music too loud… make my voice higher" | Demucs, music 24 dB under, -14 LUFS |
| Ending on the start of the next topic | "again abruptly cut in end" | End on the resolution; split topics into separate videos |
| Dropping substance to hit 3:00 | "3 mins is not a hard and fast rule, the content needs to be good" | Length is a guide |
| Opening on backstory | "it is giving the backstory, why dont we take it to the end" | Open on the thing itself |
| Leaving in permission prompts and waiting | "get rid of that part" | Cut waiting; jump-cut the doing |

## Keeping this skill current

When the streamer rejects or approves something new, add a row to the table or a line to "What the streamer liked", change the rule it touches, and commit. Quote their words. No names, paths or per-video timestamps in this file.
