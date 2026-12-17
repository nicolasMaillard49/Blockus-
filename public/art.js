const icons={
guest:'<circle cx="9" cy="8" r="4"/><path d="M2 21v-2a7 5 0 0 1 14 0v2m0-17a4 4 0 0 1 0 8m2 3q4 1 4 6"/>',
home:'<path d="M2 11 12 3l10 8m-18-1v11h6v-7h4v7h6V10"/>',
trophy:'<path d="M6 3h12v5a6 6 0 0 1-12 0zm0 2H2q0 7 5 6m11-6h4q0 7-5 6m-5 3v6m-5 1h10"/>',
flag:'<path d="M5 22V3h14l-3 5 3 5H5"/>',
book:'<path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"/>',
puzzle:'<path d="M4 4h6a2.5 2.5 0 1 1 5 0h5v6a2.5 2.5 0 1 0 0 5v5h-6a2.5 2.5 0 1 0-5 0H4v-6a2.5 2.5 0 1 1 0-5z"/>',
game:'<path d="M8 5h8q4 0 5 5l1 7q-1 5-6-1H8q-5 6-6 1l1-7q1-5 5-5Z"/><path d="M6 10.5h5m-2.5-2.5v5m6-2h.3m2.5-2h.3"/>',
chart:'<path d="M4 20v-7h4v7zm6 0V4h4v16zm6 0V9h4v11z"/>',
sound:'<path d="M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8M19 5q7 7 0 14"/>',
mute:'<path d="M3 9h4l5-5v16l-5-5H3zm13 1 5 5m0-5-5 5"/>',
gear:'<path d="m9 4 1-2h4l1 2 2 1 2-.2 2 3.5-1.3 2v3.4l1.3 2-2 3.5-2-.2-2 1-1 2h-4l-1-2-2-1-2 .2-2-3.5 1.3-2v-3.4L3 8.3l2-3.5L7 5z"/><circle cx="12" cy="12" r="3.3"/>',
zap:'<path d="M14 2 4 14h7l-1 8 10-13h-7z" fill="currentColor"/>',
list:'<path d="M9 6h12M9 12h12M9 18h12M3 6h1M3 12h1M3 18h1"/>',
bulb:'<path d="M9 17c0-4-4-4-4-9a7 7 0 1 1 14 0c0 5-4 5-4 9zM10 21h4m-2-4v-6m-2-1 2 2 2-2"/>',
reset:'<path d="M3 4v6h6M3 10a9 9 0 1 1 1 7"/>',
undo:'<path d="M4 5v6h6M4 11q3-5 9-5a7 7 0 0 1 0 14H9"/>',
help:'<circle cx="12" cy="12" r="9.5"/><path d="M9 9a3 3 0 1 1 4.5 2.6Q12 12 12 14m0 3v.1"/>',
check:'<path d="m4 12 5 5L20 6"/>',x:'<path d="m6 6 12 12M6 18 18 6"/>',
target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
wall:'<path d="M2 5h20v14H2zm0 7h20M8 5v7m8 0v7"/>',
move:'<circle cx="12" cy="6" r="4"/><path d="m10 10-3 8h10l-3-8M5 21h14"/>',
route:'<circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="6" r="2.5"/><path d="M9 18h8a3 3 0 0 0 0-6H7a3 3 0 0 1 0-6h8"/>',
layers:'<path d="m2 8 10-5 10 5-10 5zM2 12l10 5 10-5M2 16l10 5 10-5"/>',
play:'<path d="M6 3v18l14-9z" fill="currentColor"/>',
eye:'<path d="M2 12q10-15 20 0-10 15-20 0Z"/><circle cx="12" cy="12" r="3"/>',
star:'<path d="m12 2 3 7 7 .5-5.5 5L18 22l-6-4-6 4 1.5-7.5-5.5-5L9 9z" fill="currentColor"/>',
};
const icon=(id,size=20)=>`<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">${icons[id]||''}</svg>`;
function pawn(c){
 return `<span aria-hidden="true" class="pawn ${c?'red':'green'}"><i></i><b></b><em></em><u></u></span>`
}
let miloSeq=0;
function milo(color='#59ffda'){
 const prefix='bot'+(++miloSeq)+'-';
 const svg=`<svg class="milo" aria-hidden="true" viewBox="0 0 130 134">
 <defs>
 <linearGradient id="shell" x1=".2" y1="0" x2=".6" y2="1"><stop stop-color="#fff"/><stop offset=".37" stop-color="#eeeefe"/><stop offset=".78" stop-color="#b9bbeb"/><stop offset="1" stop-color="#7477b6"/></linearGradient>
 <linearGradient id="ear" x1=".3" y1="0" x2=".7" y2="1"><stop stop-color="#c5afff"/><stop offset=".35" stop-color="#9571ff"/><stop offset="1" stop-color="#4931ac"/></linearGradient>
 <radialGradient id="visor" cx="30%" cy="10%" r="90%"><stop stop-color="#383c63"/><stop offset=".75" stop-color="#10152e"/><stop offset="1" stop-color="#242b52"/></radialGradient>
 <radialGradient id="antenna" cx=".35" cy=".2" r=".75"><stop stop-color="#fff"/><stop offset=".45" stop-color="${color}"/><stop offset="1" stop-color="#228d99"/></radialGradient>
 <path id="shine" d="M0-8Q.9-.9 6 0 .9.8 0 8-.9.8-6 0-.9-.9 0-8" fill="#b9abff"/>
 </defs>
 <use href="#shine" x="14" y="31"/><use href="#shine" x="114" y="18"/><use href="#shine" transform="translate(104 25) scale(.5)"/>
 <g transform="rotate(-8 65 65)">
 <g class="chassis"><ellipse cx="66" cy="101" rx="25" ry="25" fill="url(#shell)"/><ellipse cx="65" cy="98" rx="17" ry="10" fill="#4a4098"/>
 <path d="m60 108 7 5 7-5" fill="none" stroke="${color}" stroke-width="4" stroke-linecap="round"/>
 <ellipse cx="33" cy="104" rx="9" ry="17" transform="rotate(32 33 104)" fill="url(#shell)"/>
 <ellipse cx="103" cy="94" rx="9" ry="17" transform="rotate(43 103 94)" fill="url(#shell)"/>
 </g><path d="M67 30V13" stroke="#ad9aff" stroke-width="5"/><circle cx="67" cy="12" r="8" fill="url(#antenna)"/>
 <rect x="9" y="45" width="114" height="34" rx="13" fill="url(#ear)"/>
 <rect x="17" y="24" width="98" height="73" rx="33" fill="url(#shell)"/>
 <path d="M32 40Q40 27 68 29" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>
 <rect x="29" y="36" width="79" height="51" rx="23" stroke="#7276a7" stroke-width="2.5" fill="url(#visor)"/>
 <path d="M37 52Q41 41 59 42" stroke="#686f9d" stroke-width="2.5" fill="none" stroke-linecap="round"/>
 <g class="eyes" fill="${color}"><rect x="49" y="51" rx="5" width="10" height="17"/><rect x="82" y="51" rx="5" width="10" height="17"/></g>
 <path d="M65 70q6 7 12 0" fill="none" stroke="${color}" stroke-width="3" stroke-linecap="round"/>
 </g></svg>`
 // The coach, his preview and the rivals may be visible together.
 return svg.replaceAll('id="','id="'+prefix).replaceAll('url(#','url(#'+prefix).replaceAll('href="#','href="#'+prefix)
}
