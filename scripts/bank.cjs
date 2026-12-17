const fs=require('node:fs'),vm=require('node:vm');
const extend=process.argv.includes('--extend');
const files=['engine','lessons','academy'];
if(extend)files.push('positions');
vm.runInThisContext(files.map(f=>fs.readFileSync('public/'+f+'.js','utf8')).join('\n'));
// Freeze the original 12 exercises before the extension pass.
courses.length=36;const limit=extend?sets:12;let seed=extend?21527:789255;
const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed*n/4294967296)},pick=a=>a[rnd(a.length)];
const pack=t=>[...t.p.map(nameOf),...t.walls].join(' ');
function addWalls(t,n){
 for(let tries=0;n&&tries<55;tries++){
 const w=pick(allWalls);
 if(!fits(t,w))continue;
 const g=matrix(t.walls.concat(w)),k={...t,g,walls:t.walls.concat(w)};
 if(Number.isFinite(distance(k,0)+distance(k,1))){n--;t=k}
 }
 return t
}
const seen=new Set(),identity=t=>[...t.p,...t.walls.slice().sort()].join(',');
if(extend)for(let i=0;i<36;i++)for(let j=0;j<=12;j++)seen.add(identity(position(i,j)));
function add(i,t){
 if(courses[i][5].length>=limit+1||seen.has(identity(t)))return;
 courses[i][5].push(pack(t));seen.add(identity(t))
}
function shifted(i){
 const p=position(i,rnd(3)),mirror=rnd(2),r=rnd(5)-2;
 function shift(j,w=false){
 const x=mirror?(w?7:8)-fileOf(j):fileOf(j),y=row(j)+r;
 if(y<0||y>(w?7:8))return null;
 return nameOf(sq(x,y))
 }
 const a=shift(p.p[0]),b=shift(p.p[1]),w=p.walls.map(z=>shift(index(z.slice(1)),true)?z[0]+shift(index(z.slice(1)),true):null);
 if(!a||!b||a[1]==='9'||b[1]==='1'||w.includes(null))return;
 return addWalls(state(a,b,w.join(' '),p.n),1+rnd(4))
}
function raceOK(t,i,depth=0){
 if(depth>13||win(t.p[1],1))return false;
 if(win(t.p[0],0))return true;
 const sol=solutions(t,i),m=moves(t.g,t.p[0],t.p[1]);
 if(!sol.length||sol.length>4)return false;
 return sol.every(a=>{
 if(!iswall(a)&&!m.includes(a))return false;
 let u=play(t,a,0);if(win(u.p[0],0))return true;
 const b=path(u,1,true)?.[0];if(b==null||win(b,1))return false;
 return raceOK(step(u,b,1),i,depth+1)
 })
}
function routeOK(t,depth=0){
 if(win(t.p[0],0))return true;
 if(depth>20)return false;
 const n=path(t,0,true)?.length;if(!n)return false;
 const sol=moves(t.g,t.p[0],t.p[1]).filter(j=>path(t,0,true,j)?.length===n-1);
 return sol.length&&sol.every(j=>routeOK(step(t,j,0),depth+1))
}
for(let i=0;i<12;i++){
 for(let j=0;j<3;j++)seen.add(identity(position(i,j)));
 for(let tries=0;courses[i][5].length<=limit&&tries<2000;tries++){
 const t=shifted(i);if(!t||!path(t,0,true)||!path(t,1,true))continue;
 const sol=solutions(t,i),a=sol[0];if(a==null)continue;
 if(i<2&&(!routeOK(t)||path(t,0,true).length<4))continue;
 if(i===3&&moves(t.g,t.p[0],t.p[1]).filter(j=>row(j)===row(t.p[0])-1).length<2)continue;
 if(i>=4&&i<10){
 if(!iswall(a))continue;
 const e=effects(t,place(t,a,0));
 if(e.net<2||i===4&&e.net!==2||i===8&&e.me<1||i===9&&distance(t,1)!==1||i===7&&e.net<3)continue;
 if([5,6].includes(i)&&(a[0]!=='h'||e.net<3||sol.length>2))continue
 }
 if(i>=10){
 const gap=distance(t,0)-distance(t,1);
 if((i===10?gap!==0:gap<1)||!raceOK(t,i))continue
 }
 add(i,t)
 }
}
for(let tries=0;tries<45000&&courses.slice(12).some(c=>c[5].length<=limit);tries++){
 let p=9+rnd(72),q=rnd(72);
 if(tries%6===0){p=9+rnd(9);q=p-9}
 if(p===q)continue;
 const t=addWalls(state(nameOf(p),nameOf(q),'',[0,0]),4+rnd(12));
 const r=path(t,0,true),d=distance(t,0),e=distance(t,1);
 if(!r||!r.length||!path(t,1,true))continue;
 const steps=r.map((j,l)=>j-(l?r[l-1]:p)),side=steps.filter(x=>Math.abs(x)==1);
 const first=moves(t.g,p,q),sol=first.filter(j=>path(t,0,true,j)?.length===r.length-1);
 const eligible=[
 sol.length===1&&first.length>2&&r.length>4,
 sol.length===1&&Math.abs(steps[0])===1&&r.length>=4,
 steps[0]===9&&sol.length===1,
 side.includes(1)&&side.includes(-1)&&r.length>6,
 steps.includes(-18)&&d>r.length,
 (steps.includes(-8)||steps.includes(-10))&&d>=r.length&&r.length>2,
 steps.some(x=>Math.abs(x)===2)&&d>r.length,
 row(q)===0&&p===q+9&&r.length===1,
 Math.abs(fileOf(p)-fileOf(r.at(-1)))>=4,
 side.length>=4&&r.length>=8&&steps.filter((x,j)=>j&&x!==steps[j-1]).length>=4,
 r.length>=11&&r.length<=17,
 sol.length>=2&&r.length>=5
 ];
 for(let j=0;j<12;j++)if(eligible[j]&&courses[12+j][5].length<=limit&&routeOK(t))add(12+j,t);
 if(courses.slice(24).every(c=>c[5].length>limit))continue;
 const z={...t,n:[1,0]};
 if(e===d+1&&d>2&&courses[32][5].length<=limit&&raceOK(z,32))add(32,z);
 if(e===d&&d>row(p)&&courses[33][5].length<=limit&&raceOK(z,33))add(33,z);
 if(tries>1800&&e>1&&d<=e&&courses[24][5].length>limit&&courses[28][5].length>limit)continue;
 const choices=actionList(z,0).filter(o=>iswall(o.a)).map(o=>({...o,...effects(z,o.t)})).sort((a,b)=>b.net-a.net);
 const best=choices[0],pure=choices.filter(o=>!o.me),w=pure[0];
 if(!w||!best)continue;
 const tied=pure.filter(o=>o.net===w.net);
 if(w.net>=2){
 if(tied.every(o=>o.a[0]==='h'))add(24,z);
 if(tied.every(o=>o.a[0]==='v'))add(25,z);
 if(w.net>=4)add(26,z);
 if(tied.every(o=>{const b=index(o.a.slice(1));return ![b,b+1,b+9,b+10].includes(q)}))add(27,z);
 if(e===1)add(30,z);
 if(choices.some(o=>o.opp>=w.opp&&o.me>0))add(31,z);
 if(d-e===1&&courses[34][5].length<=limit&&raceOK(z,34))add(34,z);
 if(d-e>=2&&w.net>d-e&&courses[35][5].length<=limit&&raceOK(z,35))add(35,z)
 }
 if(best.me>0&&best.net>=2&&best.net>w.net)add(28,z);
 if(best.net>=3)add(29,z);
}
console.log(courses.map(c=>c[5].length).join(' '));
if(courses.some(c=>c[5].length!==limit+1))throw Error('Missing exercises');
if(extend)fs.writeFileSync('public/extension.js','const extras='+JSON.stringify(courses.map(c=>c[5].slice(13)))+';\nextras.forEach((list,i)=>courses[i][5].push(...list));\n')
else fs.writeFileSync('public/positions.js','const positions='+JSON.stringify(courses.map(c=>c[5]))+';\npositions.forEach((list,i)=>courses[i][5]=list);\n')
