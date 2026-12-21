// Salinan terpisah tabel slide 5, sebagai pembanding data di graph.js.
const REF_PPT="1-2:12.5:30|2-3:6:14|3-4:8.9:21|4-5:2:5|5-6:3.7:9|6-7:3.2:8|7-8:8.1:20|4-9:9:22|9-10:3.3:8|9-11:4.4:11|9-12:5.1:12|10-11:2.3:5|10-12:2.1:5|12-13:4.9:12|11-14:7.8:19|13-14:6.3:15";
function validate(){
  const ids=NODES.map(n=>n.id), pairs=ids.flatMap(a=>ids.map(b=>[a,b]));
  const paths=pairs.map(([a,b])=>({a,b,p:shortest(a,b)}));
  const sum=k=>r1(EDGES.reduce((s,e)=>s+e[k],0));
  const ref=REF_PPT.split('|').map(s=>s.split(':'));
  return [
   ['Jumlah simpul = 14',new Set(ids).size===14],
   ['Jumlah sisi = 16',EDGES.length===16],
   ['Semua bobot jarak positif',EDGES.every(e=>e.km>0)],
   ['Semua bobot waktu positif',EDGES.every(e=>e.min>0)],
   ['Tidak ada sisi duplikat',new Set(EDGES.map(e=>[e.a,e.b].sort().join())).size===EDGES.length],
   ['Tidak ada simpul tak dikenal',EDGES.every(e=>ids.includes(e.a)&&ids.includes(e.b))],
   ['Sisi dan bobot sesuai PowerPoint',ref.length===EDGES.length&&ref.every(([h,km,min])=>{const [a,b]=h.split('-').map(x=>'N'+x),e=G[a][b];return e&&e.km===+km&&e.min===+min;})],
   ['Graf tak berarah simetris',ids.every(a=>Object.keys(G[a]).every(b=>G[a][b]===G[b][a]))],
   ['Total jarak = jumlah bobot sisi (196 rute; seluruh graf '+sum('km')+' km)',paths.every(({a,b,p})=>totals(p).km===dijkstra(a).dist[b])&&sum('km')===89.6],
   ['Total waktu = jumlah bobot waktu (seluruh graf '+sum('min')+' menit)',paths.every(({p})=>totals(p).min===p.slice(1).reduce((s,v,i)=>s+G[p[i]][v].min,0))&&sum('min')===216],
   ['Semua lintasan benar-benar terhubung',paths.every(({a,b,p})=>p[0]===a&&p.at(-1)===b&&totals(p)!==null)],
   ['Asal dan tujuan dapat ditukar',paths.every(({a,b,p})=>totals(p).km===totals(shortest(b,a)).km)]
  ];
}
