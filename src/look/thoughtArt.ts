// Fixed artwork only. Custom titles and message data are assigned with textContent.
const paw = `<path d="M-4 2Q-1 -4 2 -2Q7 2 4 4Q3 5 0 4Q-5 6 -4 2Z"/><ellipse cx="-5" cy="-2" rx="1.35" ry="1.9"/><ellipse cx="-2" cy="-5" rx="1.4" ry="2"/><ellipse cx="2" cy="-5" rx="1.4" ry="2"/><ellipse cx="5" cy="-2" rx="1.35" ry="1.9"/>`;
export const flight = `<svg aria-hidden="true" viewBox="0 0 230 42" preserveAspectRatio="xMinYMid meet" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><circle cx="5" cy="29" r="2.2"/><path class="trail" opacity=".8" stroke-dasharray="3 4" stroke-width="1.3" d="M12 29C49 32 68 8 92 10C117 12 107 38 91 31C69 21 117 13 132 23S169 37 192 19"/><g class="plane" stroke-width="1.35"><path d="M192 12L226 4L211 31L205 20L199 24L200 17Z" fill="var(--stm-ft-wash)"/><path d="M200 17L226 4L205 20L199 24M205 20L211 31" /><path d="M200 17L226 4L205 20L199 24Z" fill="currentColor" opacity=".3"/></g></svg>`;
export const cat = `<span class="stitch"></span><svg viewBox="0 0 112 52" aria-hidden="true" fill="currentColor" stroke-linecap="round" stroke-linejoin="round">
<path d="M27 48C32 39 39 24 59 24C74 24 82 33 82 44Q82 50 74 50H27Z"/>
<g fill="none" stroke="currentColor" stroke-width="7">
<path class="sleep" d="M72 46Q102 52 104 36C105 27 94 27 95 35"/>
<path class="awake" d="M72 46C103 53 89 26 96 16C100 10 107 13 106 19"/>
</g>
<path d="M45 45Q52 40 62 43Q59 37 65 34" stroke="var(--stm-ft-paper, #fff)" stroke-width="1.45" fill="none"/>
<path fill="var(--stm-ft-paper, #fff)" opacity=".38" d="M53 24Q54 29 58 32L59 24ZM62 24Q64 29 68 31L68 24Z"/>
<path d="M4 48Q5 43 17 43L34 42Q48 42 49 48Q49 51 42 51H10Q3 51 4 48Z"/>
<g class="kit-head">
<path d="M10 34L9 20Q9 17 12 19L21 25Q27 23 33 25L42 18Q44 17 44 20L43 34Q47 48 27 49Q7 49 10 34Z"/>
<g stroke="currentColor" stroke-width="1.35"><path d="M13 38L4 36M14 40L5 41M40 38L48 36M40 40L48 41"/></g>
<g stroke="var(--stm-ft-paper, #fff)" stroke-width="1.85" fill="none">
<path class="sleep" d="M15 36Q18 40 22 36M31 36Q35 40 38 36"/>
<path class="awake" d="M15 37Q18 31 22 37M31 37Q35 31 38 37"/>
</g>
<path fill="var(--stm-ft-paper, #fff)" d="M24.4 39Q26.5 38 28.6 39L26.5 41.2Z"/>
</g>
<g class="sleep" font-family="Georgia,serif" font-style="italic"><text x="46" y="20" font-size="10">z</text><text x="55" y="15" font-size="12">z</text><text x="66" y="11" font-size="14">Z</text></g>
<path class="awake" d="M54 6Q54 13 61 13Q54 13 54 20Q54 13 47 13Q54 13 54 6ZM64 2Q64 6 68 6Q64 6 64 10Q64 6 60 6Q64 6 64 2Z"/>
</svg><span class="tracks" aria-hidden="true"><svg viewBox="0 0 56 24" fill="currentColor"><g transform="translate(7 16) rotate(60) scale(.75)" opacity=".32">${paw}</g><g transform="translate(24 8) rotate(84) scale(.83)" opacity=".55">${paw}</g><g transform="translate(43 16) rotate(74) scale(.9)" opacity=".82">${paw}</g></svg></span>`;
export const track = Array.from({ length: 54 }, (_, i) => {
  const h = 3 + Math.abs(Math.sin(i * 1.7) * Math.sin(i * .33) * Math.sin((i + 1) * .08)) * 24;
  return `<i style="height:${h.toFixed(1)}px;opacity:${i < 36 ? .95 : .38}"></i>`;
}).join('');
