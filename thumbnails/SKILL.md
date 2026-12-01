---
name: stream-thumbnails
description: Make YouTube thumbnails for videos cut from a live stream. The streamer's real face from a reaction clip in the middle, the real thing the video is about round it (Claude prompt cards, a GitHub contribution graph, a rendered 3D scene, receipts, a boarding pass), and one line of text - a white English setup and a Bangla punch word in a cyan box. Use when the user asks for thumbnails, thumbnail text or a thumbnail style for their videos, or once live-clips has cut a batch.
---

# stream-thumbnails

One pattern for every thumbnail, so a channel page reads as one series. The pattern took six rejected rounds to find; "What the streamer rejected" at the end lists them. Read it before trying anything new.

Needs a Mac (the cut-out uses Vision, the English type is Helvetica Neue), ffmpeg, ImageMagick and a headless Chrome (mockingbird's, or Google Chrome). `gh` adds the contribution graph. Node is only needed for a rendered 3D scene.

## The pattern

1. **Stage:** near-black with a dotted grid, a glow at the top in the topic's colour, and a frame from the video shown very faintly.
2. **The real thing:** objects that belong to this video, glowing round the head. One or two are blurred, so the viewer wants to know what they are.
3. **Face:** the streamer, cut out of a real frame, centred, the head about half the height.
4. **Text:** one line along the bottom. The English setup is white, heavy and black-bordered. The Bangla punch is black in a cyan box.

## 1. Read the video first

Before opening the kit, write three things for each video, from its transcript and arc:

- **The real thing.** What is on screen or in the story that a viewer would recognise? Section 3 has the list.
- **The gap.** Which one or two of those are blurred or hidden.
- **The line.** A short English setup and one Bangla punch that pays it off.

Rules for the line:

- One line. The setup is two to four English words. The punch is one Bangla word or a Bangla number: `ভুল!`, `৳১ কোটি`, `৮টা AI`. A number beats an adjective.
- "The main message that attracts, usually 1 word, goes as the Bangla. The rest, filler information, can be English."
- It never repeats the YouTube title. The title says what the video is; the thumbnail asks the question.
- Every word must be true to the video. Find the sentence in the transcript before you use it. Don't add a time, a place or a number nobody said.
- If you invent a document to carry the story (a receipt, a boarding pass), blur every figure the streamer didn't say, and tell them which parts are illustrations.

## 2. The face

Use a **reaction clip**: about a minute on a phone, close to the camera, against a plain wall, pulling faces (shocked, scared, thinking, pointing, thumbs up, deadpan). Ask for one if there isn't one. The webcam box in a stream recording is too small to enlarge.

```bash
tools/face.sh <reaction clip> <seconds> faces/<name>.png
```

It cuts the person out of that frame, cleans the edge, and prints the `me:` line for `thumbs.js` (where the face is, and how tall to draw the cut-out). Adjust the two numbers by eye if the head sits off-centre.

- Sample the clip at two frames a second and look at them. Take the expression that fits the line, with the **eyes open**. Check the neighbours of a good frame; half of them are mid-blink.
- A pose that touches the objects is worth more than a bigger face: a finger pointing up at a card, both hands pointing at two columns of them.
- Never generate the face. "That doesn't look like me."

## 3. The real thing

| The video is about | Put round the head | In `kit.js` |
|---|---|---|
| AI, agents, Claude | Claude prompt cards with the Claude mark, labelled with the real agent or project names | `five`, `columns`, `prompt` |
| Open source, developers, a country | the GitHub mark, a contribution graph, the flag, a blurred profile | `githubCard`, `graphCard`, `flag`, `profile` |
| A place or an event | the place itself, modelled and rendered in 3D behind the person | `plate`, `house.html` |
| Travel, moving abroad | a boarding pass, a year of crossed-out months | `boardingPass`, `lostYear` |
| Money, cost, price | two receipts side by side | `receipt` |

- **Logos:** use a product's real mark when the video is about that product. "When the topic is about AI then use Claude's logo. Bangladesh, and GitHub's logo, contribution asset." They are trademarks, so they only ever point at the product, and `setup.sh` fetches them instead of this repo carrying them.
- **A place is rendered, not drawn.** "The haunted house, an actually rendered haunted house." `kit/house.html` is the worked example: a model with textured walls, lit windows, one light and real cast shadows, rendered once and used as a full background.
- **Nothing generic.** No icon tiles, emojis, stock art or AI-generated props. If a block could sit on any video, it is the wrong block.
- For something the kit doesn't have, add a function to `kit.js` in the work folder. Keep it a real object: a document, a screen, a card from the actual product.

## 4. Build

```bash
thumbnails/setup.sh <work> --3d
```

This copies the kit into `<work>` and fetches the fonts, the two marks and the streamer's own contribution calendar. Leave out `--3d` when no video needs a rendered scene. Then:

1. Cut the faces into `<work>/faces/` (section 2). Put one frame of each video in `<work>/shots/`.
2. Edit `<work>/thumbs.js`: one entry per video, with `me`, `say`, `word`, `glow`, `shot` and `stage`. The file that setup copies is a worked example of all five kinds.
3. Render:

```bash
<work>/render.sh
```

A rendered scene is made first, once: `<work>/render.sh --plate house`.

Where things go on the 1280×720 stage: the head covers about 490 to 790 across, so objects sit left of 480 and right of 800, and one may hide behind the top of the head. The text takes the bottom 130. YouTube's timestamp covers the bottom-right corner.

## 5. Check and deliver

- Look at every thumbnail at full size, then scaled to 320 wide, which is how a phone shows it. Both the English and the Bangla word must still read.
- Put the batch side by side. Same text style, same face size, same layout.
- Deliver `out/<name>.jpg` (1280×720, well under YouTube's 2 MB) into the video's upload folder. Don't overwrite a thumbnail the streamer already approved; add the new one next to it.
- Say what is an illustration, what you didn't check against the transcript, and that a logo is a trademark.

## What the streamer rejected

| Tried | What they said | Do instead |
|---|---|---|
| A blurred frame of the stream with a title across it | "colourful big bold text that evokes emotions questions curiosity" | The pattern above |
| An AI-generated face | "that doesnt look like me make it look like me" | Cut the face out of a real frame |
| AI-generated props | "make everything in scratch" | Build objects in code, from the real product |
| Emoji as decoration | "there should not be any flat emojis" | Real objects only |
| All the text in Bangla, some of it behind the head | "Cannot read it properly" | English setup, one Bangla punch, nothing covering it |
| Neon glows, gradients and sparkles | "see how these pictures have layers and it doesnt look ai generated" | A plain dark stage; depth comes from objects behind and in front of the face |
| Glossy 3D icon tiles and 3D lettering | "i hate the direction" | Flat cards from the real product, flat type |
| Generic icons for each topic | "are you giving me this cheap ideas. work think harder" | Section 3: the real thing |
| A different text style on each thumbnail | "white bold and bordered. Do this so that all the thumbnails have a similar pattern" | One line, one style, every time |
| Descriptive wording ("my Sydney house") | "I want better messaging" | A setup and a punch, with a number where there is one |

Earlier, for one video, they asked for a clean thumbnail with a calm pose and no text. The pattern above is newer and wins. Three things from then still hold: no white sticker outline round the cut-out, smooth cut-out edges, and no mid-word frame grabbed from the stream.

## Keeping this skill current

When the streamer rejects or approves something new, add a row to the table, change the rule it touches, and commit. Quote their words. No names, paths or per-video timestamps in this file.
