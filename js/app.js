const $=s=>document.querySelector(s);
const C={hijau:'#1f8a4c',merah:'#c0392b',oranye:'#e67e22'};
let A='N1',B='N14',mode='pendek',dipilih=null,map,layer;
const nm=id=>id+' '+node(id).nama;
const fmt=v=>v===Infinity?'∞':String(v).replace('.',',');
const table=(h,rows)=>`<div class="scroll"><table><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr>${rows.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</table></div>`;
const query=n=>n.lat!=null?n.lat+','+n.lng:`${n.nama}, ${n.kec}, Tangerang, Banten`;
const gmaps=n=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(query(n));
const gdir=(a,b)=>`https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(query(node(a)))}&destination=${encodeURIComponent(query(node(b)))}`;
const rute=()=>mode==='jauh'?longestPath(A,B):mode==='alt'?(allPaths(A,B)[1]||[]):shortest(A,B);
const warna=()=>({pendek:C.hijau,jauh:C.merah,alt:C.oranye})[mode];

function svg(path,color){
  const on=e=>path.some((v,i)=>i&&((path[i-1]===e.a&&v===e.b)||(path[i-1]===e.b&&v===e.a)));
  // Label klaster Gading Serpong digeser agar tidak bertumpuk
  const off={e9:[-12,-4],e10:[34,-14],e11:[-42,-12],e12:[8,-14],e13:[-4,24]};
  const sisi=EDGES.map(e=>{const a=node(e.a),b=node(e.b),[dx,dy]=off[e.id]||[0,-8],h=on(e);
    return `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="${h?color:'#bfa98c'}" stroke-width="${h?9:4}" class="${h?'jalan':''}"/><text class="w" x="${(a.x+b.x)/2+dx}" y="${(a.y+b.y)/2+dy}">${fmt(e.km)} km · ${e.min}′</text>`}).join('');
  const simpul=NODES.map(n=>`<g class="n" tabindex="0" role="button" aria-label="${nm(n.id)}" data-id="${n.id}"><circle cx="${n.x}" cy="${n.y}" r="21" fill="${path.includes(n.id)?color:'#3b2418'}"/><text x="${n.x}" y="${n.y+5}">${n.id}</text><title>${n.nama}</title></g>`).join('');
  return `<div class="scroll"><svg viewBox="100 0 1270 670">${sisi}${simpul}</svg></div><p class="kecil">Diagram skematis. Ketuk simpul untuk detail. Label: jarak · menit.</p>`;
}
function info(p,judul){
  if(!p.length) return `<h3>${judul}</h3><p>Tidak ada lintasan alternatif.</p>`;
  const t=totals(p);
  return `<h3>${judul}</h3><p class="rute">${p.join(' → ')}</p><p class="angka">${fmt(t.km)} km <span>${t.min} menit, ${t.sisi} sisi, ${p.length} simpul</span></p>
  <p>Asal: <b>${nm(p[0])}</b><br>Tujuan: <b>${nm(p.at(-1))}</b></p><ol>${p.map(i=>`<li>${nm(i)}</li>`).join('')}</ol>
  <p>Penjumlahan jarak: ${p.slice(1).map((v,i)=>fmt(G[p[i]][v].km)).join(' + ')||'0'} = ${fmt(t.km)} km<br>Penjumlahan waktu: ${p.slice(1).map((v,i)=>G[p[i]][v].min).join(' + ')||'0'} = ${t.min} menit</p>`;
}
function iterasi(){
  const ids=NODES.map(n=>n.id);
  return table(['Iterasi','Diperiksa','Pembaruan (sebelumnya = simpul diperiksa)',...ids],dijkstra(A).steps.map((s,k)=>[k+1,s.u,s.updates.map(u=>`${u.v}: ${fmt(u.lama)}→${fmt(u.baru)}`).join('<br>')||'–',...ids.map(i=>`${fmt(s.dist[i])}<small>${s.prev[i]||''}</small>`)]));
}
function verifikasi(){
  const d=dijkstra(A).dist,bf=bellmanFord(A),p=shortest(A,B),all=allPaths(A,B),dfs=longestPath(A,B);
  const okD=NODES.every(n=>d[n.id]===bf[n.id])&&totals(p).km===bf[B];
  const okL=totals(dfs).km===totals(all.at(-1)).km&&new Set(dfs).size===dfs.length;
  const st=ok=>`<b class="${ok?'ok':'no'}">${ok?'VALID':'TIDAK VALID'}</b>`;
  return `<p>Dijkstra vs Bellman-Ford: ${st(okD)}. ${okD?'Jarak ke 14 simpul sama persis, dan total lintasan cocok.':'Ada jarak yang berbeda.'}</p>
  <p>DFS vs enumerasi: ${st(okL)}. Enumerasi menemukan ${all.length} lintasan sederhana; maksimum ${fmt(totals(all.at(-1)).km)} km, DFS ${fmt(totals(dfs).km)} km.</p>
  <p><b>BELUM DIVERIFIKASI</b>: jarak dan waktu di jalan sebenarnya, koordinat, dan alamat. PowerPoint menyebut jarak = garis lurus × 1,3 dengan kecepatan 25 km/jam.</p>
  ${table(['Simpul','Dijkstra','Bellman-Ford','Sebelumnya'],NODES.map(n=>[n.id,fmt(d[n.id]),fmt(bf[n.id]),dijkstra(A).prev[n.id]||'–']))}
  <p>Rekonstruksi: ${p.join(' → ')} = ${fmt(totals(p).km)} km</p><h3>Tabel iterasi dari ${A}</h3>${iterasi()}`;
}
function banding(){
  const s=shortest(A,B),f=farthest(A),l=longestPath(A,B),ts=totals(s);
  return table(['Konsep','Lintasan','km','Menit','Simpul','Selisih vs terpendek'],[['Rute terpendek',s],['Tujuan terjauh dari '+A+' ('+f.tujuan+')',f.path],['Lintasan sederhana terjauh',l]].map(([n,p])=>{const t=totals(p);return [n,p.join(' → '),fmt(t.km),t.min,p.length,fmt(r1(t.km-ts.km))+' km']}))
  +`<p>Asal ${nm(A)}, tujuan ${nm(B)}.</p><ul><li>Rute terpendek: jalan paling hemat jarak ke tujuan pilihan Anda.</li><li>Tujuan terjauh: simpul yang tetap paling jauh walaupun sudah memilih jalan terpendek. Tujuannya ditentukan sistem.</li><li>Lintasan sederhana terjauh: jalan memutar terpanjang ke tujuan pilihan tanpa mengulang simpul.</li></ul>`;
}
function render(){
  $('#asal').value=A; $('#tujuan').value=B;
  const s=shortest(A,B),f=farthest(A),l=longestPath(A,B);
  $('#arah').href=gdir(A,B);
  $('#graf-isi').innerHTML=svg(rute(),warna());
  $('#pendek-isi').innerHTML=info(s,'Rute terpendek (Dijkstra)')+svg(s,C.hijau)+`<p>Dijkstra memilih simpul belum selesai dengan jarak sementara terkecil, lalu memperbarui tetangganya bila jalur baru lebih pendek. Lintasan dirunut balik dari ${B}.</p><h3>Tabel iterasi</h3>`+iterasi();
  $('#jauh-isi').innerHTML=info(f.path,'A. Tujuan terjauh dari '+A+' (Dijkstra)')+svg(f.path,C.merah)+info(l,'B. Lintasan sederhana terjauh '+A+' ke '+B+' (DFS)')+svg(l,C.merah);
  $('#banding-isi').innerHTML=banding();
  $('#verifikasi-isi').innerHTML=verifikasi();
  drawMap();
}
function drawMap(){
  if(!window.L){$('#map').textContent='Peta tidak dapat dimuat (perlu internet).';return;}
  if(!map){map=L.map('map').setView([-6.2,106.55],11);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap'}).addTo(map);
    layer=L.layerGroup().addTo(map);}
  layer.clearLayers();
  const ada=NODES.filter(n=>n.lat!=null&&n.lng!=null),p=rute();
  EDGES.forEach(e=>{const a=node(e.a),b=node(e.b); if(!ada.includes(a)||!ada.includes(b))return;
    const i=p.indexOf(e.a),j=p.indexOf(e.b),h=i>-1&&j>-1&&Math.abs(i-j)===1;
    L.polyline([[a.lat,a.lng],[b.lat,b.lng]],{color:h?warna():'#8a6d55',weight:h?7:3}).bindTooltip(`${fmt(e.km)} km, ${e.min} menit`,{permanent:true}).addTo(layer);});
  ada.forEach(n=>L.circleMarker([n.lat,n.lng],{radius:9,color:'#3b2418'}).bindTooltip(nm(n.id)).on('click',()=>buka(n.id)).addTo(layer));
  $('#koord').textContent=`${ada.length} dari 14 simpul memiliki koordinat terverifikasi.`+(ada.length<14?' Simpul tanpa koordinat tidak digambar; gunakan menu Graf Berbobot.':' Garis antarsimpul bukan rute jalan sebenarnya.');
}
function buka(id){
  const n=node(id); dipilih=id;
  $('#detail').innerHTML=`${n.foto?`<img src="${n.foto}" alt="Foto ${n.nama}">`:'<div class="nofoto">Foto belum tersedia</div>'}<h3>${n.id}: ${n.nama}</h3>
  <p>Alamat: ${n.alamat||'Belum tersedia'}<br>Kecamatan (menurut PowerPoint): ${n.kec}<br>Koordinat: ${n.lat!=null?n.lat+', '+n.lng:'Belum tersedia'}</p>
  <p>Simpul ${n.id} pada graf, terhubung langsung dengan ${Object.keys(G[id]).length} lokasi.</p>
  <ul>${Object.entries(G[id]).map(([v,e])=>`<li>${nm(v)}: ${fmt(e.km)} km, ${e.min} menit</li>`).join('')}</ul>
  <button data-set="A">Jadikan Titik Asal</button> <button data-set="B">Jadikan Titik Tujuan</button> <a class="btn" target="_blank" rel="noopener" href="${gmaps(n)}">Buka Google Maps</a> <button data-set="x">Tutup</button>`;
  $('#modal').showModal();
}
function halaman(){
  const h=location.hash.slice(1),id=document.getElementById(h)?.tagName==='SECTION'?h:'beranda';
  document.querySelectorAll('section').forEach(s=>s.hidden=s.id!==id);
  document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('aktif',a.hash==='#'+id));
  if(id==='peta'&&map) setTimeout(()=>map.invalidateSize(),50);
}
document.addEventListener('DOMContentLoaded',()=>{
  for(const s of ['#asal','#tujuan']) $(s).innerHTML=NODES.map(n=>`<option value="${n.id}">${nm(n.id)}</option>`).join('');
  $('#asal').onchange=e=>{A=e.target.value;render();};
  $('#tujuan').onchange=e=>{B=e.target.value;render();};
  document.addEventListener('click',e=>{
    const n=e.target.closest('[data-id]'); if(n) buka(n.dataset.id);
    const m=e.target.closest('[data-mode]'); if(m){mode=m.dataset.mode;render();if(m.dataset.go)location.hash=m.dataset.go;}
    const s=e.target.closest('[data-set]'); if(s){if(s.dataset.set==='A')A=dipilih; if(s.dataset.set==='B')B=dipilih; $('#modal').close(); render();}
  });
  document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.dataset.id)buka(e.target.dataset.id);});
  $('#lokasi').onclick=()=>window.open(gmaps(node(B)),'_blank','noopener');
  $('#daftar').innerHTML=NODES.map(n=>`<button data-id="${n.id}">${nm(n.id)}</button>`).join('');
  const v=validate();
  $('#validasi-isi').innerHTML=table(['Pemeriksaan','Status'],v.map(([n,ok])=>[n,`<b class="${ok?'ok':'no'}">${ok?'VALID':'TIDAK VALID'}</b>`]))+'<p>Asal = tujuan menghasilkan rute kosong: 0 km, 0 menit.</p>';
  addEventListener('hashchange',halaman); render(); halaman();
});
