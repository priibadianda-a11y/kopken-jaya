// DFS + backtracking: lintasan sederhana (tanpa simpul berulang) terpanjang.
function longestPath(src,dst){
  if(src===dst) return [src];
  let best=[],bestKm=-1; const path=[src],seen=new Set([src]);
  (function dfs(u,km){
    if(u===dst){ if(km>bestKm){bestKm=km;best=[...path];} return; }
    for(const [v,e] of Object.entries(G[u])){
      if(seen.has(v)) continue;
      seen.add(v); path.push(v); dfs(v,km+e.km); path.pop(); seen.delete(v);
    }
  })(src,0);
  return best;
}
// Enumerasi independen (antrean, tanpa rekursi), untuk verifikasi & jalur alternatif.
function allPaths(src,dst){
  if(src===dst) return [[src]];
  const q=[[src]],out=[];
  while(q.length){
    const p=q.pop();
    for(const v of Object.keys(G[p[p.length-1]])){
      if(p.includes(v)) continue;
      (v===dst?out:q).push([...p,v]);
    }
  }
  return out.sort((a,b)=>totals(a).km-totals(b).km);
}
