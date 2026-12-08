const KEY="sipkl_db_v3",KODE="SMK-PKL-2026",MINLAP=3;
const RL={S:"Siswa",H:"Panitia Hubin",G:"Guru Pembimbing",I:"Industri",K:"Kepala Sekolah"};
const CHIP={"Siswa":"Siswa","Panitia Hubin":"Hubin","Guru Pembimbing":"Guru","Industri":"Industri","Kepala Sekolah":"Kepsek"};
const UL={"Siswa":"NIS","Panitia Hubin":"Username","Guru Pembimbing":"NIP","Industri":"Username","Kepala Sekolah":"NIP"};
const REX={"Siswa":[["Email Aktif","re"]],"Guru Pembimbing":[["Mata Pelajaran","rm"],["No. Telepon","rt"]],"Panitia Hubin":[["Kode Panitia","rk"]],"Kepala Sekolah":[["Kode Verifikasi Sekolah","rk"]],"Industri":[]};
const KR=["C1 Kesesuaian Bidang (benefit)","C2 Sisa Kuota (benefit)","C3 Jarak Domisili (cost)"];
const EMPTY=()=>({u:[],sis:[],guru:[],ind:[],jur:[],aju:[],pnl:[],pen:[],bobot:[40,30,30],seq:1});
let DB=(()=>{try{const x=JSON.parse(localStorage.getItem(KEY));if(x)return x}catch(x){}return EMPTY()})();
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(DB))}catch(x){msg("Penyimpanan penuh, kurangi ukuran dokumen",1)}};
const nid=()=>DB.seq++;
const S={me:null,view:"home",msg:null,splash:1,reg:0,lrole:"Siswa",rrole:"Siswa",edit:0,lap:0,mk:[],f:{},tsel:"",tab:0};
const $=i=>document.getElementById(i),v=i=>$(i)?$(i).value.trim():"";
const e=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const f2=x=>Number(x).toFixed(4),hr=()=>new Date().toISOString().slice(0,10);
const tb=(h,r)=>`<div class="sc"><table><tr>${h.map(x=>`<th>${x}</th>`).join("")}</tr>${r.map(a=>`<tr>${a.map(x=>`<td>${x}</td>`).join("")}</tr>`).join("")}</table></div>`;
const inp=(l,i,d="",x="")=>`<label>${l}<input id="${i}" ${x} ${x.includes("file")?"":`value="${e(S.f[i]??d)}"`}></label>`;
const sel=(l,i,o,s)=>`<label>${l}<select id="${i}">${o.map(([k,n])=>`<option value="${e(k)}"${String(k)===String(S.f[i]??s)?" selected":""}>${e(n)}</option>`).join("")}</select></label>`;
const cap=()=>document.querySelectorAll("#app input,#app select").forEach(x=>{if(x.id&&x.type!=="file")S.f[x.id]=x.value});
const msg=(t,x)=>{S.msg={t,e:x}},bad=t=>{cap();msg(t,1);render();scrollTo(0,0)},ok=t=>{S.f={};msg(t);render();scrollTo(0,0)};
const go=x=>{S.view=x;S.msg=null;S.f={};S.edit=0;S.mk=[];render()};
const mySis=()=>DB.sis.find(x=>x.id_user===S.me.id_user),myGuru=()=>DB.guru.find(x=>x.id_user===S.me.id_user),myInd=()=>DB.ind.find(x=>x.id_user===S.me.id_user);
const sisOf=n=>DB.sis.find(x=>x.nis===n),indOf=i=>DB.ind.find(x=>x.id_industri===+i),jurOf=n=>DB.jur.find(x=>x.nama===n),penOf=n=>DB.pen.find(x=>x.nis===n&&x.status!=="Ditolak");
// Jarak garis lurus (Haversine, km) dari titik rumah siswa ke titik industri
const hv=(a,b,c,d)=>{const r=x=>x*Math.PI/180,h=Math.sin(r(c-a)/2)**2+Math.cos(r(a))*Math.cos(r(c))*Math.sin(r(d-b)/2)**2;return +(12742*Math.asin(Math.sqrt(h))).toFixed(2)};
const jarak=(s,i)=>(s&&i&&s.lat!=null&&i.lat!=null&&s.lng!=null&&i.lng!=null)?hv(+s.lat,+s.lng,+i.lat,+i.lng):null;
const sisa=i=>i.kuota-DB.pen.filter(p=>p.id_industri===i.id_industri&&["Disetujui","Selesai"].includes(p.status)).length;
const skorBidang=(i,j)=>{if(!j)return 0;const l=j.bidang.split(",").map(x=>x.trim().toLowerCase()).filter(Boolean),k=l.indexOf((i.bidang||"").trim().toLowerCase());return k<0?0:l.length-k};
const gmaps=(a,b)=>`<a href="https://www.google.com/maps?q=${a},${b}" target="_blank" rel="noopener">Buka di Google Maps</a>`;
let MAP,MK;
const mapBox=(la,ln,ro)=>`<div id="map"></div>${ro?"":`<div class="g">${inp("Latitude","lat",la??"")}${inp("Longitude","lng",ln??"")}</div><button onclick="cari()">🔍 Cari alamat di peta</button><button onclick="lokasiSaya()">📍 Gunakan lokasi saya</button><p class="mu">Klik peta atau geser pin; koordinat terisi otomatis.</p>`}`;
function peta(){const el=$("map");if(!el)return;
 if(!window.L){el.innerHTML='<p class="mu" style="padding:12px">Peta butuh internet (OpenStreetMap). Isi koordinat manual atau cek koneksi.</p>';return}
 const la=v("lat"),ln=v("lng"),has=la!==""&&!isNaN(+la),edit=!!$("lat");
 MAP=L.map(el).setView(has?[+la,+ln]:(S.mk[0]?[S.mk[0].lat,S.mk[0].lng]:[-0.4618,100.4003]),has||S.mk.length?14:12);
 L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{attribution:"© OpenStreetMap"}).addTo(MAP);MK=null;
 S.mk.forEach(m=>L.marker([m.lat,m.lng]).addTo(MAP).bindPopup(m.t));
 if(S.mk.length>1)MAP.fitBounds(S.mk.map(m=>[m.lat,m.lng]),{padding:[30,30]});
 if(edit){if(has)pin(+la,+ln,1);MAP.on("click",x=>pin(x.latlng.lat,x.latlng.lng,1))}}
function pin(a,b,q){if($("lat")){$("lat").value=a.toFixed(6);$("lng").value=b.toFixed(6)}
 if(!window.L||!MAP)return;if(MK)MK.setLatLng([a,b]);else MK=L.marker([a,b],{draggable:true}).addTo(MAP).on("dragend",x=>{const p=x.target.getLatLng();pin(p.lat,p.lng,1)});if(!q)MAP.setView([a,b],16)}
async function cari(){const q=v("alamat");if(!q)return alert("Isi alamat terlebih dahulu");
 try{const r=await(await fetch("https://nominatim.openstreetmap.org/search?format=json&limit=1&q="+encodeURIComponent(q))).json();r[0]?pin(+r[0].lat,+r[0].lon):alert("Alamat tidak ditemukan, klik langsung pada peta")}catch(x){alert("Gagal mencari alamat. Periksa koneksi internet.")}}
function lokasiSaya(){navigator.geolocation?navigator.geolocation.getCurrentPosition(p=>pin(p.coords.latitude,p.coords.longitude),()=>alert("Izin lokasi ditolak atau tidak tersedia"),{enableHighAccuracy:true}):alert("Browser tidak mendukung geolokasi")}
// Data contoh agar TOPSIS langsung bisa dicoba. Semua password = 1234
function seed(){DB=EMPTY();const U=(role,username,nama,status="Aktif")=>{const id=nid();DB.u.push({id_user:id,username,password:"1234",role,nama,status});return id};
 U(RL.H,"hubin","Dewi Sari, S.Pd");U(RL.K,"kepsek","Drs. H. Ahmad");
 const g=U(RL.G,"guru1","Ahmad Fauzi");DB.guru.push({id_user:g,nip:"guru1",nama:"Ahmad Fauzi",mata_pelajaran:"TKJ",no_telepon:"081234"});
 DB.jur.push({id:nid(),nama:"TKJ",bidang:"Teknologi Informasi,Telekomunikasi"},{id:nid(),nama:"AKL",bidang:"Perbankan,Akuntansi"});
 [["telkom","PT Telkom Indonesia","Telekomunikasi",2,-0.4560,100.3990,"Jl. Sudirman, Padang Panjang"],["media","CV Media Kreatif","Teknologi Informasi",3,-0.4650,100.4050,"Jl. Diponegoro, Padang Panjang"],["nagari","Bank Nagari","Perbankan",2,-0.4600,100.4000,"Jl. Ahmad Yani, Padang Panjang"]].forEach(([u,n,b,k,la,ln,al])=>{const id=U(RL.I,u,n);DB.ind.push({id_industri:nid(),id_user:id,nama_industri:n,bidang:b,alamat:al,lat:la,lng:ln,kuota:k})});
 [["2524227","Dynna Khairul Nysa","TKJ",75,-0.4700,100.4120],["2524001","Budi Santoso","TKJ",90,-0.4590,100.3980],["2524002","Citra Kirana","AKL",88,-0.4620,100.4010]].forEach(([n,nm,j,nl,la,ln])=>{const id=U(RL.S,n,nm);DB.sis.push({id_user:id,nis:n,nama:nm,jurusan:j,domisili:"Padang Panjang",lat:la,lng:ln,no_telepon:"0812345",email:n+"@mail.com",nilai:nl,dok:{nama:"nilai.pdf",data:""}})});
 DB.sis.forEach(s=>DB.ind.forEach(i=>DB.aju.push({id:nid(),nis:s.nis,id_industri:i.id_industri,jarak:jarak(s,i),tanggal:hr(),status:"Pengajuan Diterima"})));
 save();S.f={};msg("Data contoh dimuat. Login: hubin / kepsek / guru1 / telkom / 2524227 — password 1234");render()}
const User={
 login(){const r=S.lrole,u=v("lu"),p=v("lp");
  if(!u||!p)return bad(UL[r]+" dan password wajib diisi");
  const a=DB.u.find(x=>x.role===r&&x.username===u&&x.password===p);
  if(!a)return bad(UL[r]+" atau password salah / akun belum terdaftar");
  if(a.status!=="Aktif")return bad("Akun belum diverifikasi Panitia Hubin");
  S.me=a;S.view="home";S.f={};S.msg=null;render()},
 logout(){S.me=null;S.f={};S.msg=null;render()},
 daftar(){const r=S.rrole,n=v("rn"),u=v("ru"),p=v("rp");
  if(!n||!u||!p||REX[r].some(x=>!v(x[1])))return bad("Data registrasi belum lengkap");
  if(DB.u.some(x=>x.role===r&&x.username===u))return bad(UL[r]+" sudah terdaftar");
  if((r===RL.H||r===RL.K)&&v("rk")!==KODE)return bad("Kode verifikasi sekolah salah");
  const st=r===RL.G||r===RL.I?"Menunggu":"Aktif",id=nid();DB.u.push({id_user:id,username:u,password:p,role:r,nama:n,status:st});
  if(r===RL.S)DB.sis.push({id_user:id,nis:u,nama:n,jurusan:"",domisili:"",lat:null,lng:null,no_telepon:"",email:v("re"),nilai:"",dok:null});
  if(r===RL.G)DB.guru.push({id_user:id,nip:u,nama:n,mata_pelajaran:v("rm"),no_telepon:v("rt")});
  if(r===RL.I)DB.ind.push({id_industri:nid(),id_user:id,nama_industri:n,bidang:"",alamat:"",lat:null,lng:null,kuota:0});
  save();S.reg=0;S.lrole=r;S.f={};ok(st==="Menunggu"?"Registrasi berhasil. Menunggu verifikasi Panitia Hubin":"Registrasi berhasil, silakan login")},
 verifikasiAkun(id,y){const a=DB.u.find(x=>x.id_user===id);
  if(y)a.status="Aktif";else{DB.u=DB.u.filter(x=>x!==a);DB.guru=DB.guru.filter(x=>x.id_user!==id);DB.ind=DB.ind.filter(x=>x.id_user!==id)}
  save();ok(y?"Akun diverifikasi":"Akun ditolak")}};
const Siswa={
 async daftarPKL(){const s=mySis(),f=$("fd").files[0];let dok=s.dok;
  if(f){if(f.size>307200)return bad("Ukuran dokumen maksimal 300 KB");dok={nama:f.name,data:await new Promise(r=>{const x=new FileReader();x.onload=()=>r(x.result);x.readAsDataURL(f)})}}
  const o={nama:v("fm"),jurusan:v("fj"),nilai:v("fv"),no_telepon:v("fh"),email:v("fe"),domisili:v("alamat"),lat:v("lat")===""?null:+v("lat"),lng:v("lng")===""?null:+v("lng")};
  if(!o.nama||!o.jurusan||o.nilai===""||+o.nilai<0||+o.nilai>100||!o.no_telepon||!o.email||!o.domisili||o.lat==null||isNaN(o.lat)||isNaN(o.lng)||!dok)
   return bad("Data belum lengkap: nama, jurusan, nilai (0-100), dokumen nilai, telepon, email, alamat dan titik lokasi rumah wajib diisi");
  Object.assign(s,o,{nilai:+o.nilai,dok});S.me.nama=o.nama;save();ok("Pendaftaran Berhasil")},
 ajukanLokasi(){const s=mySis(),i=indOf(v("fi"));
  if(!i)return bad("Belum ada industri mitra");
  if(penOf(s.nis))return bad("Anda sudah memiliki penempatan");
  if(!Industri.cekBidang(i,jurOf(s.jurusan)))return bad("Bidang Tidak Sesuai – pilih industri lain");
  if(!Industri.cekKuota(i))return bad("Kuota Penuh – pilih industri lain");
  const j=jarak(s,i);if(j==null)return bad("Lokasi industri belum dipetakan – pilih industri lain");
  if(DB.aju.some(a=>a.nis===s.nis&&a.id_industri===i.id_industri))return bad("Industri ini sudah Anda ajukan");
  DB.aju.push({id:nid(),nis:s.nis,id_industri:i.id_industri,jarak:j,tanggal:hr(),status:"Pengajuan Diterima"});save();ok("Pengajuan Diterima – jarak domisili ke industri "+j+" km")},
 tambahKegiatan(id){const p=DB.pen.find(x=>x.id_penempatan===id),t=v("kt"),k=v("kk");
  if(!t||!k)return bad("Tanggal dan uraian kegiatan wajib diisi");p.kegiatan.push({tgl:t,isi:k});save();ok("Kegiatan dicatat")}};
const GuruPembimbing={
 pantauSiswa(id){const p=DB.pen.find(x=>x.id_penempatan===id),c=v("c"+id);if(!c)return bad("Catatan wajib diisi");
  p.log.push({tgl:hr(),jenis:v("j"+id),isi:c});save();ok("Catatan "+v("j"+id).toLowerCase()+" tersimpan")},
 inputNilai(id){const p=DB.pen.find(x=>x.id_penempatan===id),n=v("n"+id);
  if(p.kegiatan.length<MINLAP)return bad("Laporan Belum Lengkap – siswa harus mengisi minimal "+MINLAP+" laporan kegiatan (baru "+p.kegiatan.length+")");
  if(n===""||+n<0||+n>100)return bad("Nilai PKL harus 0 sampai 100");p.nilai=+n;p.status="Selesai";save();ok("Nilai PKL tersimpan – laporan siap diunduh")}};
const Industri={
 cekKuota:i=>sisa(i)>0,cekBidang:(i,j)=>skorBidang(i,j)>0,
 simpan(){const o={nama_industri:v("in"),bidang:v("ib"),kuota:+v("ik"),alamat:v("alamat"),lat:v("lat")===""?null:+v("lat"),lng:v("lng")===""?null:+v("lng")};
  if(!o.nama_industri||!o.bidang||v("ik")===""||o.kuota<0||!o.alamat||o.lat==null||isNaN(o.lat)||isNaN(o.lng))return bad("Data industri belum lengkap (nama, bidang, kuota, alamat dan titik lokasi di peta)");
  const r=S.me.role===RL.I?myInd():DB.ind.find(x=>x.id_industri===S.edit);
  r?Object.assign(r,o):DB.ind.push({id_industri:nid(),id_user:null,...o});S.edit=0;save();ok("Data industri tersimpan")}};
const PenilaianTOPSIS={
 hitungNormalisasi:X=>{const n=[0,1,2].map(j=>Math.sqrt(X.reduce((a,r)=>a+r[j]**2,0))||1);return X.map(r=>r.map((x,j)=>x/n[j]))},
 hitungTerbobot:(R,w)=>R.map(r=>r.map((x,j)=>x*w[j])),
 hitungJarak(Y){const B=[1,1,0],c=j=>Y.map(r=>r[j]),Ap=[0,1,2].map(j=>B[j]?Math.max(...c(j)):Math.min(...c(j))),Am=[0,1,2].map(j=>B[j]?Math.min(...c(j)):Math.max(...c(j))),d=A=>Y.map(r=>Math.sqrt(r.reduce((a,y,j)=>a+(y-A[j])**2,0)));return{Ap,Am,dp:d(Ap),dm:d(Am)}},
 hitungPeringkat:J=>J.dp.map((p,k)=>p+J.dm[k]?J.dm[k]/(p+J.dm[k]):1),
 hitung(nis,wr){const s=sisOf(nis),sw=wr.reduce((a,b)=>a+b,0),w=wr.map(x=>x/sw);
  const al=DB.aju.filter(a=>a.nis===nis).map(a=>({i:indOf(a.id_industri)})).filter(x=>x.i&&Industri.cekKuota(x.i)&&jarak(s,x.i)!=null);if(!al.length)return null;
  const jr=jurOf(s.jurusan),X=al.map(x=>[skorBidang(x.i,jr),sisa(x.i),jarak(s,x.i)]),R=this.hitungNormalisasi(X),Y=this.hitungTerbobot(R,w),J=this.hitungJarak(Y),V=this.hitungPeringkat(J);
  return{id_penilaian:nid(),nis,bobot_c1:wr[0],bobot_c2:wr[1],bobot_c3:wr[2],Ap:J.Ap,Am:J.Am,tgl:hr(),
   rank:al.map((x,k)=>({id:x.i.id_industri,X:X[k],R:R[k],Y:Y[k],dp:J.dp[k],dm:J.dm[k],V:V[k]})).sort((a,b)=>b.V-a.V)}},
 proses(){const n=v("ts"),w=[0,1,2].map(i=>v("w"+i)===""?NaN:+v("w"+i));
  if(!n)return bad("Pilih siswa terlebih dahulu");
  if(w.some(x=>isNaN(x)||x<0)||!w.reduce((a,b)=>a+b,0))return bad("Kriteria/Bobot Belum Lengkap");
  const r=this.hitung(n,w);if(!r)return bad("Tidak ada alternatif industri dengan kuota tersedia dan lokasi terpetakan");
  DB.bobot=w;DB.pnl=DB.pnl.filter(x=>x.nis!==n);DB.pnl.push(r);S.tsel=n;S.tab=4;save();ok("Perhitungan TOPSIS selesai")}};
const Penempatan={
 tetapkan(n){const r=DB.pnl.find(x=>x.nis===n),m=v("tm"),z=v("tz");
  if(!r)return bad("Hitung rekomendasi terlebih dahulu");if(!m||!z||z<=m)return bad("Tanggal mulai dan selesai belum valid");
  if(penOf(n))return bad("Siswa sudah memiliki penempatan");
  DB.pen.push({id_penempatan:nid(),nis:n,id_industri:r.rank[0].id,V:r.rank[0].V,tanggal_mulai:m,tanggal_selesai:z,status:"Diusulkan",guru:null,log:[],kegiatan:[],nilai:null});save();ok("Penempatan Disimpan, menunggu validasi Kepala Sekolah")},
 validasiPenempatan(id,y){const p=DB.pen.find(x=>x.id_penempatan===id);
  if(y&&!Industri.cekKuota(indOf(p.id_industri)))return bad("Kuota industri sudah penuh");
  p.status=y?"Disetujui":"Ditolak";save();ok(y?"Penempatan disetujui":"Penempatan ditolak")},
 tetapkanGuru(id){const p=DB.pen.find(x=>x.id_penempatan===id),g=v("g"+id);if(!g)return bad("Pilih guru pembimbing");p.guru=g;save();ok("Guru pembimbing ditetapkan")},
 cetakLaporan(id){S.lap=id;go("cetak")}};
function tambahJur(){const n=v("jn"),b=v("jb");if(!n||!b)return bad("Nama jurusan dan bidang industri wajib diisi");
 if(DB.jur.some(j=>j.nama.toLowerCase()===n.toLowerCase()))return bad("Jurusan sudah ada");DB.jur.push({id:nid(),nama:n,bidang:b});save();ok("Jurusan ditambahkan")}
function hapusJur(id){const j=DB.jur.find(x=>x.id===id);if(DB.sis.some(s=>s.jurusan===j.nama))return bad("Jurusan masih dipakai siswa");DB.jur=DB.jur.filter(x=>x!==j);save();ok("Jurusan dihapus")}
function tambahGuru(){const o={nama:v("gn"),nip:v("gp"),mata_pelajaran:v("gm"),no_telepon:v("gt")};
 if(Object.values(o).some(x=>!x))return bad("Data guru belum lengkap");if(DB.u.some(x=>x.role===RL.G&&x.username===o.nip))return bad("NIP sudah terdaftar");
 const id=nid();DB.u.push({id_user:id,username:o.nip,password:o.nip,role:RL.G,nama:o.nama,status:"Aktif"});DB.guru.push({id_user:id,...o});save();ok("Guru ditambahkan. Password awal = NIP")}
function hapusGuru(id){const g=DB.guru.find(x=>x.id_user===id);if(DB.pen.some(p=>p.guru===g.nip))return bad("Guru masih membimbing siswa");
 DB.guru=DB.guru.filter(x=>x!==g);DB.u=DB.u.filter(x=>x.id_user!==id);save();ok("Guru dihapus")}
function hapusInd(id){if(DB.aju.some(a=>a.id_industri===id)||DB.pen.some(p=>p.id_industri===id))return bad("Industri sudah dipakai pengajuan/penempatan");
 const i=indOf(id);DB.ind=DB.ind.filter(x=>x!==i);if(i.id_user)DB.u=DB.u.filter(x=>x.id_user!==i.id_user);save();ok("Industri dihapus")}
const MENU={
 "Siswa":[["daftar","Pendaftaran"],["ajukan","Pengajuan"],["hasil","Hasil"],["kegiatan","Kegiatan"]],
 "Panitia Hubin":[["verif","Verifikasi"],["jurusan","Jurusan"],["industri","Industri"],["guru","Guru"],["topsis","TOPSIS"],["penempatan","Penempatan"]],
 "Guru Pembimbing":[["bimbingan","Pantau"],["nilai","Penilaian"]],
 "Kepala Sekolah":[["setuju","Validasi"]],
 "Industri":[["profil","Profil & Kuota"],["siswaind","Siswa PKL"]]};
const LOGO=(z=70)=>`<svg viewBox="0 0 100 100" width="${z}" height="${z}" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="cg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#67e8f9"/><stop offset="1" stop-color="#0891b2"/></linearGradient></defs><rect x="8" y="8" width="84" height="84" rx="18" fill="#0f172a" stroke="url(#cg)" stroke-width="5"/><text x="50" y="60" font-family="Poppins,sans-serif" font-size="27" font-weight="800" fill="url(#cg)" text-anchor="middle">SIPKL</text></svg>`;
const nm=p=>e(sisOf(p.nis).nama),inm=p=>e(indOf(p.id_industri).nama_industri);
const indForm=(r,t)=>{const bl=[...new Set([...DB.ind.map(i=>i.bidang),...DB.jur.flatMap(j=>j.bidang.split(",").map(x=>x.trim()))].filter(Boolean))];
 return`<div class="card"><h2>${t}</h2><div class="split"><div>${inp("Nama Industri","in",r.nama_industri)}${inp("Bidang Usaha","ib",r.bidang,'list="bl"')}${inp("Kuota PKL","ik",r.kuota,'type="number" min="0"')}<datalist id="bl">${bl.map(b=>`<option value="${e(b)}">`).join("")}</datalist>${inp("Alamat Industri","alamat",r.alamat)}<button onclick="Industri.simpan()">Simpan</button></div><div>${mapBox(r.lat,r.lng)}</div></div></div>`};
const TT=["Matriks X","Normalisasi R","Terbobot Y","Solusi Ideal","Peringkat V"];
const VW={
daftar(){const s=mySis();return`<div class="card"><h2>Form Pendaftaran PKL</h2><div class="split"><div>${inp("NIS","fn",s.nis,"readonly")}${inp("Nama Lengkap","fm",s.nama)}
 ${DB.jur.length?sel("Jurusan/Konsentrasi","fj",DB.jur.map(j=>[j.nama,j.nama]),s.jurusan):`<p class="mu">Data jurusan belum diisi Panitia Hubin.</p>`}
 <div class="g">${inp("Nilai Kompetensi (0-100)","fv",s.nilai,'type="number" min="0" max="100"')}${inp("No. Telepon","fh",s.no_telepon)}</div>${inp("Email","fe",s.email)}
 ${inp("Dokumen Nilai (PDF/JPG/PNG, maks 300 KB)"+(s.dok?" – tersimpan: "+e(s.dok.nama):""),"fd","",'type="file" accept=".pdf,.jpg,.jpeg,.png"')}
 ${inp("Alamat Domisili (rumah)","alamat",s.domisili)}<button onclick="Siswa.daftarPKL()">Simpan Pendaftaran</button></div><div>${mapBox(s.lat,s.lng)}</div></div></div>`},
ajukan(){const s=mySis();if(!s.jurusan||s.lat==null)return`<div class="card">Lengkapi Pendaftaran PKL terlebih dahulu (jurusan dan titik lokasi rumah).</div>`;
 const jr=jurOf(s.jurusan),my=DB.aju.filter(a=>a.nis===s.nis);
 S.mk=[{lat:s.lat,lng:s.lng,t:"Rumah Anda"},...DB.ind.filter(i=>i.lat!=null).map(i=>({lat:i.lat,lng:i.lng,t:e(i.nama_industri)}))];
 return`<div class="card"><h2>Pengajuan &amp; Pengecekan Lokasi</h2><p class="mu">Jurusan ${e(s.jurusan)} · bidang sesuai: ${jr?e(jr.bidang):"-"}</p><div class="split"><div>${DB.ind.length?tb(["Industri","Bidang","Sisa","Jarak (km)","Kesesuaian"],DB.ind.map(i=>[e(i.nama_industri),e(i.bidang),sisa(i),jarak(s,i)??"-",Industri.cekBidang(i,jr)?"Sesuai":"Tidak sesuai"])):"Belum ada industri mitra."}
 ${DB.ind.length?`${sel("Pilih Industri Mitra","fi",DB.ind.map(i=>[i.id_industri,i.nama_industri]),"")}<button onclick="Siswa.ajukanLokasi()">Ajukan</button>`:""}</div><div>${mapBox(0,0,1)}</div></div>
 ${my.length?`<h3>Pengajuan Saya</h3>${tb(["Industri","Jarak","Tanggal","Status"],my.map(a=>[e(indOf(a.id_industri).nama_industri),a.jarak+" km",a.tanggal,a.status]))}`:""}</div>`},
hasil(){const s=mySis(),p=penOf(s.nis);if(!p)return`<div class="card"><h2>Hasil Penempatan</h2>Belum ada penempatan.</div>`;const i=indOf(p.id_industri),g=DB.guru.find(x=>x.nip===p.guru);
 return`<div class="card"><h2>Hasil Penempatan</h2><div class="it"><div class="row"><b>${inm(p)}</b><span class="chip">${p.status}</span></div><span class="mu">${e(i.alamat)} · ${gmaps(i.lat,i.lng)}</span><div class="pg"><i style="width:${(p.V*100).toFixed(0)}%"></i></div>
 <span class="mu">Skor TOPSIS ${f2(p.V)} · ${p.tanggal_mulai} s/d ${p.tanggal_selesai}</span><span>Pembimbing: ${g?e(g.nama):"belum ditetapkan"}</span><span>Nilai PKL: <b>${p.nilai??"-"}</b></span></div></div>`},
kegiatan(){const p=penOf(mySis().nis);if(!p||!["Disetujui","Selesai"].includes(p.status))return`<div class="card">Laporan kegiatan dapat diisi setelah penempatan disetujui Kepala Sekolah.</div>`;
 return`<div class="card"><h2>Laporan Kegiatan PKL</h2><p class="mu">Tercatat ${p.kegiatan.length} kegiatan (minimal ${MINLAP} agar nilai dapat diinput guru).</p>${p.kegiatan.length?tb(["Tanggal","Kegiatan"],p.kegiatan.map(k=>[k.tgl,e(k.isi)])):""}
 <h3>Tambah Kegiatan</h3>${inp("Tanggal","kt",hr(),'type="date"')}${inp("Uraian Kegiatan","kk")}<button onclick="Siswa.tambahKegiatan(${p.id_penempatan})">Simpan</button></div>`},
verif(){const L=DB.u.filter(x=>x.status==="Menunggu");return`<div class="card"><h2>Verifikasi Akun</h2>${L.length?tb(["Nama","Peran","Username/NIP",""],L.map(x=>[e(x.nama),x.role,e(x.username),`<button onclick="User.verifikasiAkun(${x.id_user},1)">Verifikasi</button><button onclick="User.verifikasiAkun(${x.id_user},0)">Tolak</button>`])):"Tidak ada akun yang menunggu verifikasi."}</div>`},
jurusan(){return`<div class="card"><h2>Data Jurusan / Konsentrasi Keahlian</h2>${DB.jur.length?tb(["Jurusan","Bidang industri sesuai (prioritas)",""],DB.jur.map(j=>[e(j.nama),e(j.bidang),`<button onclick="hapusJur(${j.id})">Hapus</button>`])):"Belum ada jurusan."}
 <h3>Tambah Jurusan</h3><div class="g">${inp("Nama Jurusan","jn")}${inp("Bidang industri (pisah koma, urut dari paling sesuai)","jb")}</div><button onclick="tambahJur()">Simpan</button></div>`},
industri(){const r=DB.ind.find(x=>x.id_industri===S.edit)||{};
 return`<div class="card"><h2>Data Industri Mitra</h2>${DB.ind.length?tb(["Industri","Bidang","Alamat","Kuota","Sisa",""],DB.ind.map(i=>[e(i.nama_industri),e(i.bidang),e(i.alamat),i.kuota,sisa(i),`<button onclick="S.edit=${i.id_industri};S.f={};render()">Edit</button><button onclick="hapusInd(${i.id_industri})">Hapus</button>`])):"Belum ada industri."}</div>${indForm(r,S.edit?"Edit Industri":"Tambah Industri")}`},
guru(){return`<div class="card"><h2>Data Guru Pembimbing</h2>${DB.guru.length?tb(["Nama","NIP","Mata Pelajaran","Telepon",""],DB.guru.map(g=>[e(g.nama),e(g.nip),e(g.mata_pelajaran),e(g.no_telepon),`<button onclick="hapusGuru(${g.id_user})">Hapus</button>`])):"Belum ada guru."}
 <h3>Tambah Guru</h3><div class="g">${inp("Nama Guru","gn")}${inp("NIP","gp")}${inp("Mata Pelajaran","gm")}${inp("No. Telepon","gt")}</div><p class="mu">Password awal guru = NIP.</p><button onclick="tambahGuru()">Simpan</button></div>`},
topsis(){const ids=[...new Set(DB.aju.map(a=>a.nis))].map(sisOf).filter(Boolean).sort((a,b)=>b.nilai-a.nilai),n=ids.find(s=>s.nis===S.tsel)?S.tsel:(ids[0]||{}).nis,r=DB.pnl.find(x=>x.nis===n);
 let h=`<div class="card"><h2>Rekomendasi Penempatan (TOPSIS)</h2>${ids.length?`<div class="split"><div>${sel("Siswa (urut nilai kompetensi)","ts",ids.map(s=>[s.nis,`${s.nama} – ${s.jurusan} (nilai ${s.nilai})`]),n)}</div><div class="g">${DB.bobot.map((x,i)=>inp("Bobot "+KR[i],"w"+i,x,'type="number" min="0"')).join("")}</div></div><button onclick="PenilaianTOPSIS.proses()">Hitung Rekomendasi</button><p class="mu">Alternatif = industri yang diajukan siswa. Bobot dinormalkan otomatis (total dibagi jumlah).</p>`:"Belum ada siswa yang mengajukan lokasi."}</div>`;
 if(r){const I=k=>indOf(k.id),N=r.rank.map(k=>e(I(k).nama_industri)),p=penOf(n),A=(t,f)=>tb(["Alternatif","C1","C2","C3"],r.rank.map((k,j)=>[N[j],...k[t].map(f)]));
  const T=[A("X",x=>x),A("R",f2),A("Y",f2),tb(["","C1","C2","C3"],[["A+",...r.Ap.map(f2)],["A−",...r.Am.map(f2)]]),tb(["Rank","Industri","D+","D−","V"],r.rank.map((k,j)=>[j+1,N[j],f2(k.dp),f2(k.dm),`<b>${f2(k.V)}</b>`]))];
  h+=`<div class="card"><h3 style="margin-top:0">Peringkat Rekomendasi</h3>${r.rank.map((k,j)=>`<div class="it"><div class="row"><b>${j+1}. ${N[j]}</b><span class="chip">V = ${f2(k.V)}</span></div><div class="pg"><i style="width:${(k.V*100).toFixed(0)}%"></i></div><span class="mu">${e(I(k).bidang)} · sisa kuota ${k.X[1]} · jarak ${k.X[2]} km</span></div>`).join("")}
  ${p?`<p class="mu">Siswa sudah memiliki penempatan (${p.status}).</p>`:`<div class="g">${inp("Tanggal Mulai","tm","",'type="date"')}${inp("Tanggal Selesai","tz","",'type="date"')}</div><button onclick="Penempatan.tetapkan('${n}')">Tetapkan: ${N[0]}</button>`}</div>
  <div class="card"><h3 style="margin-top:0">Langkah Perhitungan</h3><div class="tt">${TT.map((t,i)=>`<button class="${i===S.tab?"on":""}" onclick="S.tab=${i};render()">${t}</button>`).join("")}</div>${T[S.tab]}</div>`}
 return h},
penempatan(){return`<div class="card"><h2>Penempatan &amp; Guru Pembimbing</h2>${DB.pen.length?tb(["Siswa","Industri","Periode","Status","Guru Pembimbing",""],DB.pen.map(p=>{const dis=["Diusulkan","Ditolak"].includes(p.status);return[nm(p),inm(p),p.tanggal_mulai+" s/d "+p.tanggal_selesai,p.status,
  dis?"-":`<select id="g${p.id_penempatan}"><option value="">- pilih -</option>${DB.guru.map(g=>`<option value="${e(g.nip)}"${g.nip===p.guru?" selected":""}>${e(g.nama)}</option>`).join("")}</select>`,dis?"":`<button onclick="Penempatan.tetapkanGuru(${p.id_penempatan})">Simpan</button>`]})):"Belum ada penempatan."}</div>`},
setuju(){const L=DB.pen.filter(p=>p.status==="Diusulkan");return`<div class="card"><h2>Validasi Penempatan</h2>${L.length?L.map(p=>`<div class="it"><div class="row"><b>${nm(p)}</b><span class="chip">V = ${f2(p.V)}</span></div><span>${inm(p)}</span><span class="mu">${p.tanggal_mulai} s/d ${p.tanggal_selesai} · sisa kuota ${sisa(indOf(p.id_industri))}</span>
 <div class="row"><span><button onclick="Penempatan.validasiPenempatan(${p.id_penempatan},1)">Setujui</button><button onclick="Penempatan.validasiPenempatan(${p.id_penempatan},0)">Tolak</button></span></div></div>`).join(""):"Tidak ada penempatan yang menunggu validasi."}</div>`},
bimbingan(){const g=myGuru(),L=DB.pen.filter(p=>p.guru===g.nip&&p.status!=="Ditolak");
 return L.length?L.map(p=>`<div class="card"><b>${nm(p)}</b> – ${inm(p)}<p class="mu">Kegiatan siswa: ${p.kegiatan.length}/${MINLAP} · ${p.status}</p>${p.log.length?tb(["Tgl","Jenis","Catatan"],p.log.map(l=>[l.tgl,l.jenis,e(l.isi)])):""}
 <div class="g">${sel("Jenis","j"+p.id_penempatan,[["Pelaksanaan","Data Pelaksanaan"],["Pemantauan","Pemantauan"]],"Pelaksanaan")}${inp("Catatan","c"+p.id_penempatan)}</div><button onclick="GuruPembimbing.pantauSiswa(${p.id_penempatan})">Simpan Catatan</button></div>`).join(""):`<div class="card">Belum ada siswa bimbingan.</div>`},
nilai(){const g=myGuru(),L=DB.pen.filter(p=>p.guru===g.nip&&["Disetujui","Selesai"].includes(p.status));
 return L.length?L.map(p=>`<div class="card"><b>${nm(p)}</b> – ${inm(p)}<p class="mu">Laporan kegiatan ${p.kegiatan.length}/${MINLAP}${p.nilai!=null?" · nilai tersimpan: "+p.nilai:""}</p>${inp("Nilai PKL (0-100)","n"+p.id_penempatan,p.nilai??"",'type="number" min="0" max="100"')}<button onclick="GuruPembimbing.inputNilai(${p.id_penempatan})">Simpan Nilai</button></div>`).join(""):`<div class="card">Belum ada siswa yang dapat dinilai.</div>`},
profil(){const r=myInd();return`<div class="card"><p class="mu">Lengkapi data, termasuk titik lokasi di peta, agar industri muncul pada pengajuan siswa.</p></div>${indForm(r,"Profil &amp; Kuota Industri")}`},
siswaind(){const i=myInd(),L=DB.pen.filter(p=>p.id_industri===i.id_industri&&p.status!=="Ditolak");return`<div class="card"><h2>Siswa PKL di ${e(i.nama_industri)}</h2>${L.length?tb(["Siswa","Jurusan","Periode","Status","Nilai"],L.map(p=>[nm(p),e(sisOf(p.nis).jurusan),p.tanggal_mulai+" s/d "+p.tanggal_selesai,p.status,p.nilai??"-"])):"Belum ada siswa."}</div>`},
laporan(){const r=S.me.role,L=DB.pen.filter(p=>p.status!=="Ditolak"&&(r===RL.S?p.nis===mySis().nis:r===RL.G?p.guru===myGuru().nip:r===RL.I?p.id_industri===myInd().id_industri:1));
 return`<div class="card"><h2>Laporan Hasil PKL</h2>${L.length?L.map(p=>`<div class="it"><div class="row"><b>${nm(p)}</b><span class="chip">${p.status}</span></div><span>${inm(p)}</span><span class="mu">Skor ${f2(p.V)} · Nilai PKL ${p.nilai??"-"}</span><span><button onclick="Penempatan.cetakLaporan(${p.id_penempatan})">Lihat Laporan</button></span></div>`).join(""):"Belum ada data."}</div>`},
cetak(){const p=DB.pen.find(x=>x.id_penempatan===S.lap);if(!p)return"";const s=sisOf(p.nis),i=indOf(p.id_industri),g=DB.guru.find(x=>x.nip===p.guru);
 return`<div class="card"><div class="c" style="border-bottom:2px solid #888;padding-bottom:10px;margin-bottom:18px"><h3 style="margin:0">SMK NEGERI 1</h3><p class="mu">Jl. Pendidikan No. 1, Padang Panjang</p><h3 style="margin-top:8px">LAPORAN HASIL PRAKTIK KERJA LAPANGAN (PKL)</h3></div>
 ${tb(["Data","Keterangan"],[["Nama",e(s.nama)],["NIS",e(s.nis)],["Jurusan",e(s.jurusan)],["Nilai Kompetensi",s.nilai],["Industri",e(i.nama_industri)],["Alamat Industri",e(i.alamat)],["Jarak Domisili",(jarak(s,i)??"-")+" km"],["Skor TOPSIS",f2(p.V)],["Periode",p.tanggal_mulai+" s/d "+p.tanggal_selesai],["Guru Pembimbing",g?e(g.nama):"-"],["Status",p.status],["Nilai PKL",p.nilai??"-"]])}
 <h3>Laporan Kegiatan</h3>${p.kegiatan.length?tb(["Tanggal","Kegiatan"],p.kegiatan.map(k=>[k.tgl,e(k.isi)])):"-"}
 <p class="c">Padang Panjang, ${hr()}</p><div class="sig"><div>Guru Pembimbing<br><br><br>${g?e(g.nama):"( ........ )"}</div><div>Kepala Sekolah<br><br><br>( ........ )</div></div>
 ${p.nilai!=null?`<button class="np" onclick="window.print()">⬇ Unduh Laporan (PDF)</button><p class="mu np">Di jendela cetak pilih "Simpan sebagai PDF".</p>`:`<p class="mu np">Laporan siap diunduh setelah penilaian selesai.</p>`}</div>`},
akun(){const n=S.me.nama;return`<div class="card c" style="max-width:420px;margin:auto"><div class="av">${e(n[0]).toUpperCase()}</div><h2 style="border:0;padding:0">${e(n)}</h2><p class="mu">${S.me.role} · ${e(S.me.username)}</p><br><button onclick="User.logout()">Logout</button></div>`}};
const ST={
 "Siswa":()=>{const s=mySis(),p=penOf(s.nis);return[["Pengajuan",DB.aju.filter(a=>a.nis===s.nis).length],["Industri",DB.ind.length],["Status",p?p.status:"Belum"]]},
 "Panitia Hubin":()=>[["Siswa",DB.sis.length],["Industri",DB.ind.length],["Verifikasi",DB.u.filter(x=>x.status==="Menunggu").length]],
 "Guru Pembimbing":()=>{const g=DB.pen.filter(p=>p.guru===myGuru().nip);return[["Dibimbing",g.length],["Dinilai",g.filter(p=>p.nilai!=null).length],["Belum",g.filter(p=>p.nilai==null).length]]},
 "Kepala Sekolah":()=>[["Menunggu",DB.pen.filter(p=>p.status==="Diusulkan").length],["Disetujui",DB.pen.filter(p=>p.status==="Disetujui"||p.status==="Selesai").length],["Total",DB.pen.length]],
 "Industri":()=>{const i=myInd();return[["Kuota",i.kuota],["Sisa",sisa(i)],["Siswa",DB.pen.filter(p=>p.id_industri===i.id_industri&&p.status!=="Ditolak").length]]}};
const M=()=>S.msg?`<div class="msg${S.msg.e?" e":""}">${e(S.msg.t)}</div>`:"";
const chips=(c,f)=>`<div class="chips">${Object.values(RL).map(k=>`<button class="${k===c?"on":""}" onclick="${f}('${k}')">${CHIP[k]}</button>`).join("")}</div>`;
const setL=k=>{S.lrole=k;S.msg=null;S.f={};render()},setR=k=>{S.rrole=k;S.msg=null;S.f={};render()};
const stepper=()=>{let n=-1;if(S.me.role===RL.S){const s=mySis(),p=penOf(s.nis);n=!s.jurusan?0:!DB.aju.some(a=>a.nis===s.nis)?1:!p?2:p.status==="Diusulkan"?3:p.status==="Disetujui"?4:5}
 return`<div class="step">${["Pendaftaran","Pengajuan","Rekomendasi","Validasi","Penilaian"].map((t,i)=>`<div class="${i<n?"done":i===n?"now":""}"><b>${i+1}</b>${t}</div>`).join("")}</div>`};
function render(){const a=$("app");
 if(S.splash){a.innerHTML=`<div class="splash">${LOGO(90)}<h1>SIPKL</h1><p class="mu">Sistem Informasi Manajemen PKL<br>Metode TOPSIS</p></div>`;return}
 if(!S.me){const r=S.reg?S.rrole:S.lrole;
  a.innerHTML=S.reg?`<div class="wrap"><div class="card c login"><h2 style="border:0;padding:0">Registrasi Akun</h2>${chips(S.rrole,"setR")}${M()}<div style="text-align:left">${inp(r===RL.I?"Nama Industri":"Nama Lengkap","rn")}${inp(UL[r],"ru")}${REX[r].map(([l,i])=>inp(l,i)).join("")}${inp("Buat Password","rp","",'type="password"')}</div>
   ${r===RL.G||r===RL.I?`<p class="mu">Akun ${r} perlu diverifikasi Panitia Hubin sebelum dapat login.</p>`:""}${r===RL.H||r===RL.K?`<p class="mu">Kode verifikasi sekolah diberikan pihak sekolah.</p>`:""}
   <button onclick="User.daftar()" style="width:100%">Daftar</button><p class="mu">Sudah punya akun? <a onclick="S.reg=0;S.msg=null;S.f={};render()">Login</a></p></div></div>`
  :`<div class="wrap"><div class="card c login">${LOGO()}<h2 style="border:0;padding:0;margin-top:8px">Login ${r}</h2>${chips(S.lrole,"setL")}${M()}<div style="text-align:left">${inp(UL[r],"lu")}${inp("Password","lp","",'type="password"')}</div><button onclick="User.login()" style="width:100%">Login</button><p class="mu">Belum punya akun? <a onclick="S.reg=1;S.rrole=S.lrole;S.msg=null;S.f={};render()">Daftar</a> · <a onclick="seed()">Muat data contoh</a></p></div></div>`;
  peta();return}
 const T=[["home","Beranda"],...MENU[S.me.role],["laporan","Laporan"],["akun","Akun"]],cur=S.view==="cetak"?"laporan":S.view;
 const body=S.view==="home"?`<div class="top" style="margin-bottom:20px"><p class="mu">Selamat datang</p><h1>Hi, ${e(S.me.nama)}</h1><p class="mu">${S.me.role} · ${new Date().toLocaleDateString("id-ID",{weekday:"long",day:"numeric",month:"long",year:"numeric"})}</p></div>
  <div class="card"><h3 style="margin-top:0">Ringkasan</h3><div class="stats">${ST[S.me.role]().map(([l,x])=>`<div class="stat"><b>${e(x)}</b><span>${l}</span></div>`).join("")}</div></div>
  <div class="card"><h3 style="margin-top:0">Alur Penempatan PKL</h3>${stepper()}</div>`:VW[S.view]();
 a.innerHTML=`<div class="hdr"><div class="brand">${LOGO(34)}SIPKL</div><div class="tabs">${T.map(([k,n])=>`<button class="${k===cur?"on":""}" onclick="go('${k}')">${n}</button>`).join("")}</div></div><div class="wrap">${M()}${body}</div>`;
 peta()}
document.addEventListener("change",x=>{if(x.target.id==="ts"){S.tsel=x.target.value;S.f={};render()}});
setTimeout(()=>{S.splash=0;render()},1400);render();