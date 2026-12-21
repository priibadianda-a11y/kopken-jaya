function dijkstra(src){
  const dist={},prev={},done=new Set(),steps=[];
  NODES.forEach(n=>{dist[n.id]=Infinity;prev[n.id]=null;}); dist[src]=0;
  while(done.size<NODES.length){
    const u=NODES.map(n=>n.id).filter(i=>!done.has(i)).sort((a,b)=>dist[a]-dist[b])[0];
    if(dist[u]===Infinity) break;
    done.add(u); const updates=[];
    for(const [v,e] of Object.entries(G[u])){
      if(done.has(v)) continue;
      const alt=r1(dist[u]+e.km);
      if(alt<dist[v]){updates.push({v,lama:dist[v],baru:alt}); dist[v]=alt; prev[v]=u;}
    }
    steps.push({u,dist:{...dist},prev:{...prev},updates});
  }
  return {dist,prev,steps};
}
function rebuild(prev,src,dst){
  const p=[dst]; while(p[0]!==src){ if(!prev[p[0]]) return []; p.unshift(prev[p[0]]); }
  return p;
}
const shortest=(a,b)=>rebuild(dijkstra(a).prev,a,b);
function farthest(src){
  const {dist,prev}=dijkstra(src);
  const t=Object.keys(dist).reduce((m,i)=>dist[i]>dist[m]?i:m,src);
  return {tujuan:t,path:rebuild(prev,src,t)};
}
function bellmanFord(src){
  const d={}; NODES.forEach(n=>d[n.id]=Infinity); d[src]=0;
  for(let i=1;i<NODES.length;i++) for(const e of EDGES)
    for(const [u,v] of [[e.a,e.b],[e.b,e.a]]) if(r1(d[u]+e.km)<d[v]) d[v]=r1(d[u]+e.km);
  return d;
}
