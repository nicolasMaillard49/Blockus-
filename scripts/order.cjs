const fs=require('node:fs'),vm=require('node:vm');
vm.runInThisContext(['engine','lessons','academy','positions','extension','tactics','finals'].map(f=>fs.readFileSync('public/'+f+'.js','utf8')).join('\n'));
function weight(i,j){
 const p=position(i,j),a=solutions(p,i),w=p.walls.length;
 if(i>=36)return p.left*100+w;
 const route=path(p,0,true),d=distance(p,0),e=distance(p,1);
 if(iswall(a[0])){
  const z=effects(p,place(p,a[0],0));
  return 3*z.net+z.me*2+w+e*.25-2*a.length
 }
 const turns=route.filter((x,k)=>k&&x-route[k-1]!==route[k-1]-(k>1?route[k-2]:p.p[0])).length;
 return w+route.length*2+turns*2+Math.min(d,e)-a.length
}
const ordering=courses.map((_,i)=>range(sets).map(k=>k+1).sort((a,b)=>weight(i,a)-weight(i,b)));
fs.writeFileSync('public/order.js','const seriesOrder='+JSON.stringify(ordering)+';\n');
