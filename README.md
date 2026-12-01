<p align="center">
  <img src="assets/logo.svg" alt="live-clips: your live stream, cut into videos that tell a story" width="760">
</p>

# live-clips

A Claude Code skill that cuts a long live-stream recording (screen plus webcam, Bangla and English, sometimes with music under the voice) into horizontal long-form videos, using the [mockingbird](https://github.com/NirjharBhattacharjee/mockingbird) MCP.

It makes plain clips that tell a story: whole sentences, normal speed, no zooms, cards or captions.

## Install

```bash
git clone https://github.com/NirjharBhattacharjee/live-clips ~/.claude/skills/live-clips
```

Then ask Claude Code to "cut clips from my stream" or run `/live-clips`.

The thumbnail skill lives in the same repo. Link it so Claude Code finds it:

```bash
ln -s ~/.claude/skills/live-clips/thumbnails ~/.claude/skills/stream-thumbnails
```

Then ask for "thumbnails for these videos" or run `/stream-thumbnails`.

Needs ffmpeg and the mockingbird MCP. Bangla transcription and music separation each need a one-time setup, described in [SKILL.md](SKILL.md).

## What's in it

- [SKILL.md](SKILL.md): the workflow. Brief → transcription → music → story arc → cut rules → style → packaging → review, the one approved edit as a reference, and a table of every approach that was rejected.
- `scripts/silences.sh`: list the pauses in a recording.
- `scripts/snap.py`: snap rough clip ranges onto sentence pauses, trim dead air, write mockingbird projects. `snap.py --test` checks it.
- `scripts/stack_short.sh`: parked. A 9:16 stack with the full screen on top and the webcam below, kept for when shorts are covered.
- `scripts/demucs_mix.sh`: pull stream music down under the voice and set -14 LUFS.
- [thumbnails/](thumbnails/SKILL.md): the `stream-thumbnails` skill. One thumbnail pattern (real face, the real thing the video is about, a white English setup and a Bangla punch word in a cyan box), with a kit that renders it: `setup.sh`, `tools/face.sh`, `kit/`.
- [SUMMARY.md](SUMMARY.md): the editing session the skill came from.

## How it was learned

The first version of this edit was what an AI editor does by default: tight pause cuts, punch-in zooms, meme cards, a 1.15× speed-up and a best-of montage. The streamer rejected every one of those, one message at a time. The cuts chopped sentences because the transcript was an English translation of Bangla speech, and the montage had no story because nobody had read what was being said.

The fixes became the rules: transcribe in the language spoken, read it all and write down the message and emotion first, plan each video as problem → buildup → conclusion → resolution, cut only between sentences, and leave the footage alone.

Only one of the first six long videos was approved, so the skill is long-form only and that video is its reference edit. It gets updated as the editing continues.

## Status

Work in progress. Long-form is tested on one stream. Shorts are not yet covered.
