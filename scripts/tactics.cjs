const fs=require('node:fs'),vm=require('node:vm');
vm.runInThisContext(['engine','lessons','academy','positions','extension','tactics'].map(f=>fs.readFileSync('public/'+f+'.js','utf8')).join('\n'));
let seed=246128;
const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed*n/4294967296)};
const packs=[[],[],[],[]],seen=new Set();
for(let tries=0;tries<130000&&packs.some(a=>a.length<18);tries++){
 const x=18+rnd(54),y=rnd(63);
 if(x===y)continue;
 let t=state(nameOf(x),nameOf(y),'',[18,0]);
 const size=5+rnd(12);
 for(let i=0;i<32&&t.walls.length<size;i++)t=place(t,allWalls[rnd(128)],0)||t;
 const mine=distance(t,0),other=distance(t,1),first=moves(t.g,x,y);
 if(mine>10||first.length<2||Math.abs(mine-other)>3)continue;
 t.n=[0,0];
 let bucket=-1;
 let winPlan=forcedWins(t,Math.min(mine+2,10));
 if(winPlan.actions.length===1&&winPlan.d>=3){
  const best=winPlan.actions[0],advance=first.filter(a=>distance(step(t,a,0),0)<mine);
  const jump=advance.some(a=>a!==best&&moves(t.g,y,a).some(b=>row(b)-row(y)===2));
  if(jump&&!moves(t.g,y,best).some(b=>row(b)-row(y)===2)&&packs[1].length<24)bucket=1;
  else if(advance.length>=2&&advance.includes(best)&&packs[2].length<24)bucket=2;
  else if(winPlan.d<mine&&packs[0].length<24)bucket=0
 }else if(!winPlan.actions.length&&packs[3].length<24&&mine<=6&&other<mine&&other>=2){
  t.n=[1,0];winPlan=forcedWins(t,Math.min(8,mine+2));
  if(winPlan.actions.length===1)bucket=3
 }
 if(bucket<0||seen.has(x+','+y))continue;
 seen.add(x+','+y);
 const pos=[nameOf(x),nameOf(y),...t.walls].join(' ');
 packs[bucket].push([pos,winPlan.d,winPlan.actions[0]]);
 if(packs[bucket].length%6===0)console.log(tries,packs.map(a=>a.length))
}
for(const a of packs){
 a.sort((a,b)=>a[1]-b[1]||a[0].length-b[0].length);
 if(a.length<16)throw Error('Missing examples '+packs.map(a=>a.length));
 while(a.length>16)a.splice(Math.floor(a.length/2),1)
}
fs.writeFileSync('public/finals.js','const finalsBank='+JSON.stringify(packs)+';\nfinalsBank.forEach((list,i)=>courses[36+i][5]=list.map(a=>a[0]));\n');
console.log(packs.map(a=>a.map(e=>e[1])))
