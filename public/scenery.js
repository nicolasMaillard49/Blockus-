'use strict';
// Stable illustrations. No redraw of the landscape during moves or aiming.
function hedge(w){
 const upright=w[0]==='v';
 let leaves='';
 for(let j=0;j<10;j++){
  const h=[1,4,0,2,4,0][j%6],x=12+j*16;
  leaves+='<g transform="translate('+x+' '+h+')"><g class="sprig">'+
   '<ellipse cy="14" rx="12" ry="10" fill="#163d23"/><circle cy="11" r="10" fill="#388234"/>'+
   '<ellipse cx="-4" cy="8" rx="7" ry="6" fill="#74b63d"/><circle cx="4" cy="7" r="6" fill="#9ece4a"/>'+
   '<path d="M-8 9Q-8 1 1 4Q-2 9-8 9M-1 16Q2 8 8 11Q6 16-1 16" fill="#deef72"/>'+
   (j%3===1?'<path d="M0 5v8M-4 9H4" stroke="#fff9e2" stroke-width="5" stroke-linecap="round"/><circle cy="9" r="2.6" fill="#ffb332"/>':j%3===0?'<circle cx="4" cy="12" r="3" fill="#ff765f"/>':'')+'</g></g>'
 }
 return '<svg class="hedge" aria-hidden="true" viewBox="0 0 '+(upright?'28 170':'170 28')+'" preserveAspectRatio="none"><g '+(upright?'transform="translate(28 0) rotate(90)"':'')+'><rect x="2" y="6" width="166" height="21" rx="11" fill="#173f21"/>'+leaves+'</g></svg>'
}
function landscape(style){
 const draw=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
 const mirror=fn=>'<g>'+fn+'</g><g transform="translate(500 0) scale(-1 1)">'+fn+'</g>';
 const phase=i=>'style="animation-delay:-'+(i*7%17)+'s"';
 const stars=draw(39,i=>'<circle cx="'+(i*137%500)+'" cy="'+(i*61%143)+'" r="'+(i%4===0?1.4:.75)+'" fill="#dbedff"/>');
 let art='';
 if(style===0){
  art='<defs><linearGradient id="sunset" x2="0" y2="1"><stop stop-color="#ff9881"/><stop offset="1" stop-color="#cb20aa"/></linearGradient></defs>'+
   '<circle cx="326" cy="125" r="59" fill="url(#sunset)"/>'+draw(8,i=>'<path d="M260 '+(109+i*8)+'h133" stroke="#312055" stroke-width="'+(i*.64+1)+'"/>');
  for(let k=0;k<2;k++)art+=draw(23,i=>{
   const x=i*23-10+k*13,y=72+(i*43+k*21)%58+k*23+(i>10&&i<17?22:0);
   const light=i%3?'#3ae8fe':'#f453ff';
   return '<g transform="translate('+x+' '+y+')"><path d="M0 190V5H6V0H21V190" fill="'+(k?'#09172e':'#262053')+'"/><path d="M5 6V0H20V36M13 0V-10" stroke="'+light+'" fill="none" opacity=".6"/><path class="flicker" '+phase(i)+' d="M6 10v70M12 12v28" stroke="'+light+'" stroke-width="3" stroke-dasharray="2 4"/></g>'
  });
  art+='<g class="transit"><path d="M0 123h73" stroke="#45f9ff" stroke-width="1"/><path d="M55 122h20" stroke="white" stroke-width="2"/></g>'
 }else if(style===1){
  art=stars+'<circle cx="140" cy="97" r="42" fill="#ffdca3"/><path d="M0 97L95 144 200 107 261 153 407 92 500 113V190H0Z" fill="#654435"/>';
  art+=mirror('<path d="M0 103H45V137H135V180H0" fill="#34272a"/>'+draw(3,i=>{
   const y=[75,123,98][i];
   return '<g transform="translate('+(i*43+11)+' '+y+')"><path d="M0 105V0H33V105M-5 0L16-44 38 0" fill="#20181c"/><path d="M16-38V-56h22l-5 5 5 5h-22" fill="#d04a2b" stroke="#ca8840"/><path class="flicker" '+phase(i)+' d="M10 15v13m12-13v13M10 39v9m12-9v9" stroke="#ffb84e" stroke-width="4"/></g>'
  }))
 }else if(style===2){
  art=stars+'<defs><radialGradient id="saturn" cx=".23" cy=".21" r=".75"><stop stop-color="#f6c6a9"/><stop offset=".46" stop-color="#9678e5"/><stop offset=".87" stop-color="#2f3165"/><stop offset="1" stop-color="#101c47"/></radialGradient></defs><g transform="translate(370 104) rotate(-23)"><g class="drift"><ellipse rx="101" ry="16" stroke="#95cafa" fill="none" stroke-width="5"/><circle r="49" fill="url(#saturn)"/><path d="M-101 0a101 16 0 0 0 202 0" fill="none" stroke="#e1dcff" stroke-width="6"/><ellipse rx="113" ry="21" stroke="#95cafa" fill="none" stroke-dasharray="343 360"/></g></g><path class="meteor" d="M128 54l71-30-63 30" fill="#98eaff"/>'
 }else if(style===3){
  art=mirror('<g fill="none" stroke="#edbb6f" stroke-width="1">'+draw(12,i=>'<path class="flicker" '+phase(i)+' d="M-30 170L'+(i*13)+' '+(i*7)+'L'+(i*13+86)+' 182Z"/>')+'<circle cx="33" cy="149" r="74"/><circle cx="33" cy="149" r="78"/></g>')
 }else if(style===4){
  art='<defs><radialGradient id="soap" cx=".44" cy=".5" r=".56"><stop stop-color="#66d7ff" stop-opacity=".05"/><stop offset=".69" stop-color="#7250da" stop-opacity=".2"/><stop offset=".92" stop-color="#ffa5fc" stop-opacity=".65"/><stop offset="1" stop-color="white"/></radialGradient></defs>'+draw(11,i=>'<g transform="translate('+(i*79%509)+' '+(32+i*47%149)+') scale('+(.23+(i*19%81)*.013)+')"><g class="drift" '+phase(i)+'><circle r="41" fill="url(#soap)" stroke="#fff9"/><path d="M-32-14Q-24-36 0-35" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/></g></g>')
 }else if(style===5){
  art=mirror('<g class="sway"><path d="M-10 180Q154 155 193 57" fill="none" stroke="#8c7138" stroke-width="2"/>'+draw(11,i=>{
   const t=i/11,x=318*t-115*t*t,y=180-50*t-73*t*t;
   return '<g transform="translate('+x+' '+y+') rotate('+(-12-i*5)+')"><path d="M0 0Q-7-19 20-30Q21-9 0 0M3 2Q19 0 35 23Q12 23 3 2" fill="'+(i%2?'#32644f':'#a58548')+'"/></g>'
  })+'</g>')
 }else{
  art='<circle cx="302" cy="92" r="46" fill="#f2f6b6"/><path fill="#79ac93" d="M0 35L105 88 164 52 258 127 379 63 500 103V180H0Z"/><path fill="#387a6c" d="M0 82L122 125 205 92 280 140 432 62 500 91V180H0Z"/>';
  for(let k=0;k<2;k++)art+=draw(27,i=>{
   const h=35+(i*39+k*47)%74+(i<6||i>21?37:0)-k*20;
   return '<path transform="translate('+(i*20-10+k*6)+' 180) scale('+(h/100)+')" fill="'+(k?'#092f2b':'#165349')+'" d="M-4 0V-12H-27L-10-41H-21L-8-64H-14L0-100 14-64H8L21-41H10L27-12H4V0Z"/>'
  });
  art+=mirror('<g class="sway"><path d="M-5 135Q27 81 74 62" fill="none" stroke="#315131" stroke-width="3"/>'+draw(7,i=>'<path transform="translate('+(i*10)+' '+(123-i*9)+') rotate('+(i*6)+')" fill="'+(i%2?'#95bb47':'#518637')+'" d="M0 0Q-22-8-11-34Q6-19 0 0M1 1Q15-9 28 3Q10 10 1 1"/>')+'</g>')
 }
 // A second layer lives below the player's side. It never receives touches.
 let foreground='';
 if(style===6){
  foreground=mirror('<g class="sway">'+draw(12,i=>{
   const x=i*12,y=117+i%4*4,h=85-i*5+i%3*13;
   return '<g transform="translate('+x+' '+y+') rotate('+(i%3*19-16)+')"><path d="M0 10Q-35 -20 0 -'+h+'Q34 -25 0 10" fill="'+['#286447','#3a7841','#1c593e'][i%3]+'"/><path d="M0 10V-'+(h-5)+'" stroke="#aad551" opacity=".55" /></g>'
  })+'</g>'+draw(5,i=>'<g transform="translate('+(14+27*i)+' '+(94+i%2*13)+')"><path stroke="#fddc93" stroke-width="8" stroke-linecap="round" d="M-5 0H5M0-5V5"/><circle r="3" fill="#fc8846"/></g>'));
  foreground+='<g class="butterfly"><path fill="#f3bc61" d="M0 0Q-16-18-15-6T-6 2Q-8 12 0 4Q8 12 6 2Q16 3 15-6T0 0"/><path d="M0-4V6" stroke="#251b0c" stroke-width="2"/></g>'
 }else if(style===0){
  foreground='<g fill="none" stroke="#ac6dff" stroke-width="1">'+draw(19,i=>'<path d="M250 0L'+(i*57-265)+' 128"/>')+'<g class="lanes">'+draw(10,i=>'<path d="M0 '+i*18+'H500"/>')+'</g></g>'
 }else if(style===1){
  foreground='<path d="M0 90Q180 56 500 85V120H0" fill="#181414"/>'+mirror(draw(6,i=>'<path d="M'+i*33+' 120v-'+(100-i*12)+'h18V120" fill="#121014"/>'))
 }else if(style===2){
  foreground='<path d="M-10 130Q180-68 520 126" fill="#0b1535" stroke="#7abaff" stroke-width="3"/>'+stars
 }else if(style===3||style===5){
  foreground=mirror(draw(9,i=>'<path class="flicker" '+phase(i)+' d="M0 '+(6+i*10)+'L'+(206-i*14)+' 122" stroke="#b8995c" fill="none" stroke-width="1.5"/>'))
 }
 const foot='<svg class="foreground" viewBox="0 0 500 120" preserveAspectRatio="none">'+foreground+'</svg>';
 const motes=draw(style===4?8:16,i=>'<i style="left:'+(i*37%100)+'%;top:'+(i*73%99)+'%;animation-delay:-'+(i*3.47%14)+'s;animation-duration:'+(7+i%8)+'s"></i>');
 return '<svg class="vista" viewBox="0 0 500 180" preserveAspectRatio="none">'+art+'</svg>'+foot+'<div class="motes">'+motes+'</div>'
}
function layoutScene(){
 const board=$('.board'),scene=$('.scenery');
 if(!board?.isConnected||!scene?.isConnected)return;
 const rect=board.getBoundingClientRect();
 scene.style.setProperty('--horizon',Math.round(rect.top+5)+'px');
 for(const k of ['left','top','width','height'])scene.style.setProperty('--board-'+k,rect[k]+'px')
}
function refreshScene(){
 const scene=$('.scenery');
 if(!scene?.isConnected)return;
 document.documentElement.classList.toggle('still',!motionOn());
 if(scene.dataset.look!==String(data.theme)){
  scene.dataset.look=data.theme;
  scene.innerHTML=landscape(data.theme)+'<div class="halo"></div>'
 }
 layoutScene()
}
