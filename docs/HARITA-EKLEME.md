# Yeni harita ve etkinlik ekleme (V3.50)

Oyundaki haritalar birbirinden ayrıdır: bir seferde yalnız biri açıktır, diğerleri çizilmez. Harita ilk açıldığında kurulur,
oyunun açılışını uzatmaz. Örnekler: `src/js/dunya/kapadokya.js`, `canakkale.js`, `ankara.js`. Ortak motor: `harita-motoru.js`.

## Harita
1. `src/js/dunya/` altına yeni dosya aç; `HARITA.ekle({...})` ile kaydet (alanlar `harita-motoru.js` başında açıklı).
2. Merkezi diğer haritalardan en az 45 km uzakta seç (`cx`, `cz`). Bölge 14 × 14 km'dir.
3. `ha(x,z)` yükseklik formülünü, `kur(B)` yapıları verir. Hazır parçalar: `hmArazi`, `hmUfuk` (deniz yerine ova), `hmYol`, `hmPist`,
   `hmBina`, `hmAvlu`, `hmAgac`, `hmCami`, `hmBayrak`, `hmInsan`, `hmMesh` (sabit parça; sonda kendiliğinden birleşir).
4. Dosyayı `src/js/SIRA.txt` içinde `dunya/ankara.js` satırının altına ekle.
5. Seçim ekranındaki fotoğraf: `assets/gorsel/harita-<id>.webp` (768 × 448). Raptiye yeri `poz` (Türkiye haritası 1000 × 433 birim).
6. `PLACES.push({..., h:'<id>'})` ile haritadaki (M) yerleri ekle.

## Haritayı doldurmak (V3.52)
`src/js/dunya/harita-dolgu.js` içine `DOLGU.<id>=function(B){...}` yaz; harita kurulduktan sonra çalışır. Hazır parçalar: `dolYol` (yol, kenarında
ağaç), `hmKoyler` (köy listesi), `dolTrafik`, `dolTurbin`, `dolKir` (balya, koyun), `dolLevha` (bilgi levhası), `dolTop`, `dolKume` (örneklenmiş küme).
`tarla` (0–0,15) tarlaları, `bozkir` (0–1) sarı bozkır tonunu artırır. Bina, ağaç, bayrak ve yollar kurulumun sonunda tek kümede birleşir.
Gezi haritalarında silah kapalıdır (`silahKapali`).

## Gösteri uçuşu
`src/js/gorev/gosteri.js` içinde `GOST.ekle({...})`: durak listesi (`gec`, `duman`, `alcak`, `ters`, `yan`, `selam`, `dik`, `loop`),
(ayrıca `kalk`, `in`), süre, puan, selam kamerasının yeri. Görev listesi, yıldızlar ve kol kendiliğinden gelir. Etkinliğin kimliğini haritanın
`gorevler` listesine de yaz.

## Sıradakiler
İstanbul Boğazı, Pamukkale, Nemrut Dağı (seçim ekranında soluk raptiye olarak duruyor: `HS_PLAN`).
