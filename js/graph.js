// Data dari MAPPING_KE_GRAF.pptx. lat/lng, alamat, foto: isi hanya jika sudah diverifikasi.
// x,y = posisi skematis mengikuti gambar slide 2 (BUKAN koordinat).
const NODES = [
 ['N1','Ruko Teluknaga','Teluknaga',1329,48],
 ['N2','Ruko Sepatan','Sepatan',909,168],
 ['N3','Ruko Kuta Jaya','Pasar Kemis',858,261],
 ['N4','Ruko Kadu Jaya','Curug',771,399],
 ['N5','SPBU Pertamina Cikupa','Cikupa',686,399],
 ['N6','Ruko Citra Raya Cikupa','Cikupa',565,436],
 ['N7','Ruko Pemda Tigaraksa','Cikupa',443,415],
 ['N8','Ruko Talagasari','Balaraja',169,338],
 ['N9','Ruko Kelapa Dua','Kelapa Dua',1142,400],
 ['N10','SQP Hub (SDC Serpong)','Kelapa Dua',1122,500],
 ['N11','Ruko Sorrento Gading Serpong','Pagedangan',1240,491],
 ['N12','Ruko Melody Gading Serpong','Pagedangan',1020,510],
 ['N13','Kopi Kenangan Pagedangan','Pagedangan',1053,600],
 ['N14','Ruko The Icon BSD','Cisauk',1301,620]
].map(([id,nama,kec,x,y])=>({id,nama,kec,x,y,lat:null,lng:null,alamat:'',foto:''}));
const EDGES = [
 ['N1','N2',12.5,30],['N2','N3',6,14],['N3','N4',8.9,21],['N4','N5',2,5],
 ['N5','N6',3.7,9],['N6','N7',3.2,8],['N7','N8',8.1,20],['N4','N9',9,22],
 ['N9','N10',3.3,8],['N9','N11',4.4,11],['N9','N12',5.1,12],['N10','N11',2.3,5],
 ['N10','N12',2.1,5],['N12','N13',4.9,12],['N11','N14',7.8,19],['N13','N14',6.3,15]
].map(([a,b,km,min],i)=>({id:'e'+(i+1),a,b,km,min}));
const node = id => NODES.find(n=>n.id===id);
function buildGraph(edges=EDGES){
  const g={}; NODES.forEach(n=>g[n.id]={});
  edges.forEach(e=>{g[e.a][e.b]=e; g[e.b][e.a]=e;});
  return g;
}
const G = buildGraph();
const r1 = v => Math.round(v*10)/10;
function totals(path){
  let km=0,min=0;
  for(let i=1;i<path.length;i++){const e=G[path[i-1]][path[i]]; if(!e) return null; km+=e.km; min+=e.min;}
  return {km:r1(km),min,sisi:Math.max(0,path.length-1)};
}
