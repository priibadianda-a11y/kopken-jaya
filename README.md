# Kopi Kenangan Smart Route

## Struktur
index.html · css/style.css · js/{graph,dijkstra,longest-path,validation,app}.js · assets/ · tests/test.js

## Menjalankan di Windows
1. Klik kanan file ZIP > Extract All.
2. Klik dua kali index.html (perlu internet untuk peta dan font).
3. Opsional, uji logika (perlu Node.js): `node tests/test.js`

## GitHub Pages
1. Buat akun di github.com, lalu New repository (Public), mis. `kopi-route`.
2. Add file > Upload files. Seret ISI folder kopi-route (index.html harus di tingkat teratas), lalu Commit.
3. Settings > Pages > Source: Deploy from a branch > main / (root) > Save.
4. Tunggu beberapa menit, buka https://NAMAUSER.github.io/kopi-route/ di Android/iPhone.

## Melengkapi data (js/graph.js)
Setelah baris NODES, tambahkan untuk tiap lokasi yang SUDAH diverifikasi:
`Object.assign(NODES[0],{lat:..., lng:..., alamat:'...', foto:'assets/n1.jpg'});`
(NODES[0] = N1). Ganti titik-titik dengan angka dari Google Maps. Peta, popup, dan tautan otomatis memakainya.

## Catatan data
- Koordinat angka, alamat, dan foto tidak ada di PowerPoint.
- Jarak = garis lurus x 1,3; waktu pada 25 km/jam (estimasi model).
- PowerPoint menulis N7 Pemda Tigaraksa di Kec. Cikupa; mohon dicek (kemungkinan Kec. Tigaraksa).
