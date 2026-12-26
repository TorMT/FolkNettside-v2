// Drawings for the gas page: molecules, the fire triangle and the depth scale.
const O="#7fe0a8",N="#8fb4ff",C="#aebfca",H="#f3f7f9",AR="#d8b8f0";
const ball=(x,y,r,fill)=>`<path d="M${x-r} ${y}C${x-r} ${y-r*.56} ${x-r*.56} ${y-r} ${x} ${y-r}S${x+r} ${y-r*.56} ${x+r} ${y}S${x+r*.56} ${y+r} ${x} ${y+r}S${x-r} ${y+r*.56} ${x-r} ${y}Z" fill="${fill}" stroke="#062230" stroke-width="4"/>
  <path d="M${x-r*.6} ${y-r*.1}Q${x-r*.5} ${y-r*.55} ${x-r*.05} ${y-r*.62}" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8"/>`;
const molecule=balls=>`<svg viewBox="0 0 200 120" aria-hidden="true">${balls.map(item=>ball(...item)).join("")}</svg>`;

export const MOLECULES={
  o2:molecule([[77,60,34,O],[123,60,34,O]]),
  n2:molecule([[79,60,32,N],[121,60,32,N]]),
  he:molecule([[100,60,22,H]]),
  co2:molecule([[52,60,28,O],[148,60,28,O],[100,60,32,C]]),
  co:molecule([[80,60,32,C],[122,60,30,O]]),
  ar:molecule([[100,60,40,AR]])
};

export const TRIANGLE=`<svg viewBox="0 0 480 400" role="img" aria-label="Branntrekanten: oksygen, brennstoff og varme">
  <g fill="none" stroke-width="16" stroke-linecap="round">
    <path data-part="o2" d="M70 318L227 56" stroke="#7fe0a8"/><path data-part="fuel" d="M253 56L410 318" stroke="#c9d8e0"/><path data-part="heat" d="M392 344H88" stroke="#ff8d7a"/></g>
  <path d="M242 132C250 170 296 190 296 238C296 274 270 296 240 296C208 296 184 274 184 242C184 222 194 208 204 198C204 214 212 222 220 224C212 188 224 156 242 132Z" fill="#ffb35c"/>
  <path d="M242 214C250 234 268 242 268 262C268 280 256 292 240 292C224 292 212 280 212 264C212 248 232 236 242 214Z" fill="#ffe0bd"/>
  <g fill="#fff" font-size="24" font-weight="600" text-anchor="middle"><text x="96" y="160">Oksygen</text><text x="390" y="160">Brennstoff</text><text x="240" y="386">Varme</text></g>
</svg>`;

export const DEEPEST=70;
export const depthY=depth=>30+Math.max(0,Math.min(DEEPEST,depth))/DEEPEST*460;
export const LADDER=`<svg class="dy-gass-ladder" viewBox="0 0 220 520" role="img" data-ladder>
  <path data-allowed fill="#7fe0a8" opacity=".22"/>
  <path d="M60 30Q72 22 84 30T108 30T132 30T156 30T180 30T204 30" fill="none" stroke="#9fd4ee" stroke-width="3" stroke-linecap="round"/>
  <path d="M60 30V490" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
  <path d="${Array.from({length:DEEPEST/10},(_,i)=>`M50 ${depthY((i+1)*10).toFixed(1)}H70`).join("")}" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
  <g fill="#d5e8f0" font-size="18" text-anchor="end">${Array.from({length:DEEPEST/10+1},(_,i)=>`<text x="44" y="${(depthY(i*10)+6).toFixed(1)}">${i*10}</text>`).join("")}</g>
  <g data-mod><path d="M60 0H200" stroke="#7fe0a8" stroke-width="4" stroke-linecap="round" stroke-dasharray="1 10"/><text x="84" y="-9" fill="#7fe0a8" font-size="18" font-weight="700" data-mod-text></text></g>
  <g data-ead><path d="M60 0H76" stroke="#8fb4ff" stroke-width="5" stroke-linecap="round"/><path d="M84 -9L74 0L84 9Z" fill="#8fb4ff"/></g>
  <g data-me><g fill="none" stroke-linecap="round" stroke-linejoin="round" transform="translate(146 0)">
    <path d="M-14 3C-22 4-28 8-35 8L-44 6" stroke="#fff" stroke-width="7"/><path d="M-43 6C-48 3-53 0-57 0C-55 5-54 10-56 15C-51 13-47 10-42 9Z" fill="#fff" stroke="#fff" stroke-width="2"/>
    <path d="M-16 1C-6-3 6-3 17-1" stroke="#fff" stroke-width="13"/><path d="M8 4C13 12 22 13 30 9" stroke="#fff" stroke-width="5"/><path d="M-13-10C-4-12 6-12 12-10" stroke="#7fe0a8" stroke-width="9"/>
    <path d="M20-1C20-6 24-9 28-8C32-7 34-4 33 0C32 4 29 6 25 5C22 4 20 2 20-1Z" fill="#fff" stroke="none"/></g></g>
</svg>`;
