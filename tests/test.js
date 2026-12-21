// Jalankan: node tests/test.js
const fs=require('fs'),path=require('path');
const src=['graph','dijkstra','longest-path','validation'].map(f=>fs.readFileSync(path.join(__dirname,'../js',f+'.js'),'utf8')).join('\n');
eval(src+`
let gagal=0,cek=0; const t=(ok,m)=>{cek++; if(!ok){gagal++;console.log('GAGAL',m);}};
const ids=NODES.map(n=>n.id);
for(const a of ids){const bf=bellmanFord(a),d=dijkstra(a).dist;
  for(const b of ids){const s=shortest(a,b),l=longestPath(a,b),all=allPaths(a,b);
    t(d[b]===bf[b]&&totals(s).km===bf[b],'dijkstra '+a+b);
    t(totals(s).km===totals(all[0]).km,'minimum '+a+b);
    t(totals(l).km===totals(all.at(-1)).km&&new Set(l).size===l.length,'dfs '+a+b);}}
// Nilai harapan slide 8-9 (hanya untuk pengujian): tujuan, km, menit
'14,48.6,117 14,36.1,87 14,30.1,73 1,27.4,65 1,29.4,70 1,33.1,79 1,36.3,87 1,44.4,107 1,36.4,87 1,39.7,95 1,40.8,98 1,41.5,99 1,46.4,111 1,48.6,117'.split(' ').forEach((r,i)=>{
  const [n,km,min]=r.split(',').map(Number),f=farthest('N'+(i+1)),x=totals(f.path);
  t(f.tujuan==='N'+n&&x.km===km&&x.min===min,'slide N'+(i+1)+' hasil '+f.tujuan+' '+x.km+' '+x.min);});
t(shortest('N1','N14').join()==='N1,N2,N3,N4,N9,N11,N14','rute referensi');
t(totals(shortest('N3','N3')).km===0&&totals(shortest('N3','N3')).min===0,'asal=tujuan');
validate().forEach(([n,ok])=>t(ok,n));
console.log(cek+' pemeriksaan, '+gagal+' gagal'); process.exitCode=gagal?1:0;`);
