// kit.js : building blocks for thumbs.js. Each returns an HTML string for the 1280x720 stage.
// `pos` is CSS that places the block, e.g. 'left:796px;top:120px' or 'right:794px;top:112px'.
export const CLAUDE = '#d97757', GREEN = '#39d353', SKY = '#4db8ff', RED = '#ff4d5e', TEAL = '#94e2d5', NIGHT = '#3b2a7a';

const get = (url, as) => fetch(url).then(r => r.ok ? r[as]() : null).catch(() => null);
const logo = async n => ((await get(`dl/logos/${n}.svg`, 'text')) || '').replace(/<title>.*?<\/title>/, '');
// Trademarks, used only to point at the product a video is about. setup.sh fetches them; they are not in this repo.
export const claude = await logo('claude'), github = await logo('github');
export const contrib = (await get('dl/contrib.json', 'json')) || { total: 0, weeks: [] };   // setup.sh: your own GitHub calendar

const UP = '<svg viewBox="0 0 24 24"><path d="M12 4.5l7 7-1.7 1.7-4.1-4.1V20h-2.4V9.1l-4.1 4.1L5 11.5z"/></svg>';
export const STAR = '<svg viewBox="0 0 24 24" style="width:1em;height:1em;fill:#f9e2af;vertical-align:-.14em"><path d="M12 2l3 6.6 7.2.8-5.4 4.9 1.5 7.1L12 17.8 5.7 21.4l1.5-7.1L1.8 9.4 9 8.6z"/></svg>';
const PLANE = '<svg viewBox="0 0 24 24" style="width:.7em;height:.7em;fill:#1f6feb"><path d="M21 14.6v-2l-7.7-4.8V3.3a1.3 1.3 0 0 0-2.6 0v4.5L3 12.6v2l7.7-2.4v4.5l-2.2 1.6v1.5l3.5-1 3.5 1v-1.5l-2.2-1.6v-4.5z" transform="rotate(90 12 12)"/></svg>';
const blurred = s => s[0] === '~';   // a label that starts with ~ is blurred: the curiosity gap

// A glowing card with anything inside.
export const glow = (html, pos, c = CLAUDE, pad = '16px 18px') => `<div class=card style="${pos};--c:${c};padding:${pad}">${html}</div>`;

// A prompt box: mark, label, plus and send buttons. For AI topics the mark is Claude's.
export const prompt = (label, pos, { c = CLAUDE, mark = claude, size = 31 } = {}) =>
  `<div class="card${blurred(label) ? ' blur' : ''}" style="${pos};--c:${c};--f:${size}px"><div class=row>${mark}<span>${label.replace('~', '')}</span></div><div class=foot><i>+</i><b>${UP}</b></div></div>`;

// Five prompts round a centred head: left top, left bottom, right top, right bottom, and one behind the head.
// The left pair is anchored by its right edge so every card hugs the face whatever its width.
export const five = (l, o) => prompt(l[4], 'left:466px;top:12px;--w:348px', o) + prompt(l[0], 'right:794px;top:112px', o) + prompt(l[1], 'right:800px;top:298px', o)
  + prompt(l[2], 'left:796px;top:120px', o) + prompt(l[3], 'left:802px;top:304px', o);

// Eight prompts in two columns of four, for a pose with both hands up pointing at them.
export const columns = (l, o) => l.map((s, i) => prompt(s, `left:${i < 4 ? 100 : 884}px;top:${16 + (i % 4) * 138}px;--w:296px`, { size: 29, ...o })).join('');

// The last `weeks` weeks of the GitHub contribution calendar in dl/contrib.json.
const GH = ['#161b22', '#0e4429', '#006d32', '#26a641', '#39d353'];
export const graph = (weeks = 20) => `<div style="display:grid;grid-auto-flow:column;grid-template-rows:repeat(7,13px);gap:4px">${
  contrib.weeks.slice(-weeks).flat().map(v => `<i style="width:13px;height:13px;border-radius:3px;background:${GH[v]}"></i>`).join('')}</div>`;
export const graphCard = (pos, c = GREEN) => glow(`<div class=mono style="font-size:19px;margin-bottom:10px;color:#fff">${contrib.total.toLocaleString()} contributions</div>${graph()}`, pos, c);
export const githubCard = (text, pos, c = GREEN) => glow(`<div style="display:flex;align-items:center;gap:18px"><div style="width:92px;height:92px;fill:#fff;flex:none">${github}</div>
  <div class=mono style="font-size:24px;color:#fff">${text}</div></div>`, pos, c, '18px 20px');
// A profile with the name and numbers blurred: "who is this?"
export const profile = (pos, c = GREEN) => glow(`<div style="display:flex;align-items:center;gap:14px"><i class=sm style="width:60px;height:60px;border-radius:50%;background:linear-gradient(135deg,#f9e2af,#fab387);flex:none"></i>
  <div class=mono><span class=sm style="display:inline-block;color:#fff;font-size:24px">@engineer_name</span><br>${STAR} <span class=sm style="display:inline-block">12.4k stars</span></div></div>`, pos, c);

// A flag with one disc. The defaults are Bangladesh's official colours and proportions.
export const flag = (pos, { field = '#006a4e', disc = '#f42a41', c = GREEN } = {}) =>
  `<div style="${pos};width:316px;height:190px;border-radius:26px;background:${field};border:3.5px solid #fff;box-shadow:0 0 30px color-mix(in srgb, ${c} 50%, transparent);overflow:hidden">
    <i style="position:absolute;left:79px;top:32px;width:126px;height:126px;border-radius:50%;background:${disc}"></i></div>`;

// A paper receipt. lines: [[item, amount], ...]. An amount that starts with ~ is blurred.
const amount = a => blurred(a) ? `<i class=sm>${a.slice(1)}</i>` : `<i>${a}</i>`;
export const receipt = (title, lines, total, pos, { rot = -4, colour = '#17171c' } = {}) =>
  `<div class=paper style="${pos};width:334px;padding:16px 20px 18px;transform:rotate(${rot}deg)"><h5>${title}</h5><div class=rule></div>
    ${lines.map(([a, b]) => `<div class=ln><i>${a}</i>${amount(b)}</div>`).join('')}<div class=rule></div>
    <div class=ln style="font-size:26px;color:${colour}"><i>TOTAL</i>${amount(total)}</div></div>`;

// A one-way boarding pass with the passenger and seat blurred.
export const boardingPass = (from, fromCity, to, toCity, pos, rot = -5) =>
  `<div class=paper style="${pos};width:392px;transform:rotate(${rot}deg);overflow:hidden">
    <div style="background:#1f6feb;color:#fff;padding:9px 18px;display:flex;justify-content:space-between"><h5>BOARDING PASS</h5><h5>ONE WAY</h5></div>
    <div style="display:flex"><div style="padding:12px 18px 14px;flex:1">
      <div style="display:flex;align-items:center;justify-content:space-between;font:68px/1 HN"><span>${from}</span>${PLANE}<span>${to}</span></div>
      <div class=ln style="font-size:17px;color:#666"><i>${fromCity}</i><i>${toCity}</i></div>
      <div class=ln style="margin-top:8px;font-size:18px"><i>PASSENGER <span class=sm style="display:inline-block">A. PERSON</span></i><i>SEAT <span class=sm style="display:inline-block">42K</span></i></div></div>
      <div style="width:64px;border-left:3px dashed #b9b4a6;background:repeating-linear-gradient(180deg,#17171c 0 5px,transparent 5px 9px,#17171c 9px 11px,transparent 11px 17px) center/34px 130px no-repeat"></div></div></div>`;

// Twelve months, every one crossed out.
export const lostYear = (title, pos, c = RED) => glow(`<div class=mono style="color:#fff;font-size:22px;margin-bottom:10px">${title}</div>
  <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;width:314px">${['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'].map(m =>
    `<div style="position:relative;background:#1a1a24;border:2px solid #2b2b3a;border-radius:10px;padding:9px 0;text-align:center;font:800 19px JB;color:#7f849c">${m}<i style="position:absolute;inset:0;display:grid;place-items:center;font:50px/1 HN;color:${c};font-style:normal">×</i></div>`).join('')}</div>`, pos, c, '16px 18px 18px');

// A full-bleed rendered scene behind the person (see house.html): night sky, the render, ground fog.
export const plate = (url, { sky = 'linear-gradient(180deg,#07061a 0%,#17123a 55%,#2a1c4a 100%)', brightness = 1.35 } = {}) =>
  `<div style="inset:0;background:${sky}"></div><div style="inset:0;background:url(${url}) center/cover;filter:brightness(${brightness}) contrast(1.06) saturate(1.1)"></div>
   <div style="left:0;right:0;bottom:0;height:260px;background:linear-gradient(180deg,transparent,rgba(120,110,190,.2) 45%,rgba(10,8,22,.85))"></div>`;
