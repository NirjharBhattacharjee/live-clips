// thumbs.js : one entry per thumbnail. Copy this file to thumbs.js and replace the entries.
//   me:    [cut-out file, face centre as a fraction of its width, height in px]   (tools/face.sh prints the last two)
//   say:   the English setup, 2 to 4 words      word: the Bangla punch that goes in the cyan box
//   glow:  the colour of the light at the top    shot: an optional frame from the video, shown very faintly
//   stage: what sits round the head, built from kit.js. The real thing the video is about, never generic icons.
import { CLAUDE, GREEN, SKY, RED, TEAL, NIGHT, prompt, five, columns, glow, githubCard, graphCard, profile, flag, receipt, boardingPass, lostYear, plate } from './kit.js';

export const C = {
  // An AI topic: Claude prompt cards named after the real agents, two blurred. The pose points at them.
  factory: { me: ['faces/point.png', .49, 780], say: 'My dev team =', word: '৮টা AI', glow: CLAUDE, shot: 'shots/factory.jpg',
    stage: () => columns(['gateway', 'planner', 'coder 1', '~coder 2', 'coder 3', '~issues', 'reviewer', 'comments']) },
  // The streamer's real projects as ideas, plus two blurred ones.
  ideas: { me: ['faces/finger.png', .55, 800], say: 'Ideas worth', word: '৳১ কোটি', glow: CLAUDE, shot: 'shots/ideas.jpg',
    stage: () => five(['AI video editor', 'AI dev team', 'WhatsApp shop bot', '~secret idea no 4', '~next big thing']) },
  // Bangladesh and GitHub: the flag, the GitHub mark, a real contribution graph, a blurred profile.
  talent: { me: ['faces/shock.png', .51, 780], say: 'No talent in BD?', word: 'ভুল!', glow: GREEN, shot: 'shots/talent.jpg',
    stage: () => prompt('~@top_engineer_bd', 'left:474px;top:14px;--w:332px', { c: GREEN, mark: '' }) + githubCard('Dhaka,<br>Bangladesh', 'right:800px;top:112px')
      + flag('left:150px;top:292px') + graphCard('left:800px;top:118px') + profile('left:806px;top:318px') },
  // A story about a place or a time: documents that belong to it.
  abroad: { me: ['faces/stare.png', .45, 790], say: '1 year abroad', word: 'নষ্ট!', glow: SKY, shot: 'shots/abroad.jpg',
    stage: () => boardingPass('DAC', 'DHAKA', 'SYD', 'SYDNEY', 'left:96px;top:150px') + lostYear('year 1 abroad', 'left:806px;top:112px')
      + prompt('~after HSC what next', 'left:474px;top:14px;--w:332px', { c: SKY, mark: '' }) },
  // Two receipts side by side; the amounts nobody said out loud are blurred.
  edu: { me: ['faces/thumbs.png', .49, 830], say: 'Skills now cost', word: '৳০', glow: TEAL, shot: 'shots/edu.jpg',
    stage: () => receipt('UNIVERSITY', [['Tuition', '~$48,000'], ['Rent', '~$18,200'], ['Books', '~$1,400']], '~$67,600', 'left:112px;top:108px', { colour: '#d1242f' })
      + receipt('SELF-TAUGHT', [['Coding', '৳0'], ['AI', '৳0'], ['Git', '৳0']], '৳0', 'left:826px;top:112px', { rot: 4, colour: '#1a7f37' }) },
  // A place: render it in 3D (house.html) and put the person in front of it.
  haunted: { me: ['faces/scared.png', .49, 800], say: "We weren't", word: 'একা', glow: NIGHT,
    stage: () => plate('out/house@2x.png') },
};
