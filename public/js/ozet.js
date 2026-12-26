// Yıllık özet: dinleme geçmişi bu cihazda tutulur (hesap gerekmez), 1 Aralık'ta her yıl otomatik gösterilir.
// Veri: localStorage 'ozet' = { basla:'YYYY-MM-DD', y:{ '2026':{ s, n, gun:{'MM-DD':sn}, saat:[24], ay:[12], tr:{id:{t,a,r,s,n}}, san:{ad:sn} } } }
const OZ_AY=['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'];
const ozOku=()=>{try{const o=lsGet('ozet');if(o&&o.y)return o}catch{}return{basla:new Date().toISOString().slice(0,10),y:{}}};
const ozYaz=o=>{lsSet('ozet',o)};
const ozSan=a=>String(a||'Bilinmeyen').replace(/\s*-\s*Topic$/i,'').trim()||'Bilinmeyen';
const ozSure=s=>{const h=Math.floor(s/3600),m=Math.floor(s%3600/60);return h?`${h} sa ${m} dk`:`${m} dk`};
function ozKaydet(t,sn){
 const o=ozOku(),now=new Date(),yl=String(now.getFullYear()),y=o.y[yl]||(o.y[yl]={s:0,n:0,gun:{},saat:Array(24).fill(0),ay:Array(12).fill(0),tr:{},san:{}});
 const g=String(now.getMonth()+1).padStart(2,'0')+'-'+String(now.getDate()).padStart(2,'0'),a=ozSan(t.artist);
 y.s+=sn;y.gun[g]=(y.gun[g]||0)+sn;y.saat[now.getHours()]+=sn;y.ay[now.getMonth()]+=sn;y.san[a]=(y.san[a]||0)+sn;
 const k=t.id||t.yid||t.title,r=y.tr[k]||(y.tr[k]={t:t.title||'',a,r:t.art||'',s:0,n:0});r.s+=sn;r.r=t.art||r.r;
 if(ozKaydet.son!==k){ozKaydet.son=k;ozKaydet.acc=0}ozKaydet.acc=(ozKaydet.acc||0)+sn;if(ozKaydet.acc>=30&&!ozKaydet.say){ozKaydet.say=1;r.n++;y.n++}if(ozKaydet.acc<30)ozKaydet.say=0;
 const ks=Object.keys(y.tr);if(ks.length>400){ks.sort((p,q)=>y.tr[p].s-y.tr[q].s).slice(0,100).forEach(x=>delete y.tr[x])} // en az dinlenenleri buda
 ozYaz(o);
}
setInterval(()=>{try{if(!kzPlaying())return;const t=yt||queue[idx];if(t)ozKaydet(t,5)}catch{}},5000);

function ozHesap(yil){
 const o=ozOku(),y=o.y[String(yil)];if(!y||y.s<60)return null;
 const sirala=(ob,f)=>Object.entries(ob).sort((p,q)=>f(q[1])-f(p[1]));
 const tr=sirala(y.tr,v=>v.s).slice(0,5).map(([,v])=>v),san=sirala(y.san,v=>v).slice(0,5).map(([ad,s])=>({ad,s}));
 const gunler=Object.keys(y.gun).sort();let seri=0,en=0,onc=null;
 for(const g of gunler){const d=new Date(yil+'-'+g+'T12:00:00');onc&&Math.round((d-onc)/864e5)==1?seri++:seri=1;en=Math.max(en,seri);onc=d}
 const ay=y.ay.indexOf(Math.max(...y.ay)),saat=y.saat.indexOf(Math.max(...y.saat));
 const kisi=saat<5?['Gece kuşu','Gece yarısından sabaha kadar en çok sen dinledin.']:saat<12?['Erkenci','Güne müzikle başlıyorsun.']:saat<18?['Gündüz dinleyicisi','Öğleden sonraları müziğin en yüksek.']:['Akşamcı','Akşam olunca müzik açılıyor.'];
 const bsl=o.basla&&o.basla>yil+'-01-01'&&o.basla.startsWith(String(yil))?o.basla:'';
 return{yil,s:y.s,n:y.n,tr,san,aktif:gunler.length,seri:en,ay,saat,kisi,bsl};
}
const ozRozet=s=>{let n=0;try{RZ.forEach((r,i)=>{if(s>=r.s*3600)n=i+1})}catch{}return n};

function ozSlaytlar(d){
 const adim=(b,i)=>`<div class="ozs"><small>${b}</small>${i}</div>`;
 const sl=[adim(`${d.yil}`,`<h1>Yoni yıllık özetin</h1><p>Bu yıl neler dinledin, birlikte bakalım.</p>${d.bsl?`<p class="oznt">Takip ${esc(d.bsl.split('-').reverse().join('.'))} tarihinde başladı; öncesi dahil değil.</p>`:''}`),
  adim('Toplam',`<div class="ozb">${esc(ozSure(d.s))}</div><p>müzik dinledin${d.s>=86400?` (${(d.s/86400).toFixed(1)} gün)`:''}.</p><p>${d.n} şarkıyı en az 30 saniye dinledin.</p>`)];
 if(d.san.length)sl.push(adim('En çok dinlediğin sanatçı',`<div class="ozb">${esc(d.san[0].ad)}</div><p>${esc(ozSure(d.san[0].s))}</p><ol start="2">${d.san.slice(1).map(x=>`<li>${esc(x.ad)} <span>${esc(ozSure(x.s))}</span></li>`).join('')}</ol>`));
 if(d.tr.length)sl.push(adim('En çok dinlediğin şarkı',`${d.tr[0].r?`<img class="ozc" src="${esc(d.tr[0].r)}" alt="">`:''}<div class="ozb sm">${esc(d.tr[0].t)}</div><p>${esc(d.tr[0].a)} · ${d.tr[0].n} kez</p><ol start="2">${d.tr.slice(1).map(x=>`<li>${esc(x.t)} <span>${esc(x.a)}</span></li>`).join('')}</ol>`));
 sl.push(adim('Alışkanlıkların',`<div class="ozb">${esc(d.kisi[0])}</div><p>${esc(d.kisi[1])}</p><p>En yoğun ay: <b>${OZ_AY[d.ay]}</b> · en yoğun saat: <b>${String(d.saat).padStart(2,'0')}:00</b></p><p>${d.aktif} gün dinledin, en uzun serin <b>${d.seri} gün</b>.</p>`));
 const rz=ozRozet(d.s+(ME&&ME.dsn||0)*0);
 sl.push(adim('Özet',`<div class="ozb sm">${esc(ozSure(d.s))} · ${d.aktif} gün</div><p>${esc(d.san[0]?.ad||'')}${d.tr[0]?' · '+esc(d.tr[0].t):''}</p><div class="ozbt"><button class="btn" id="ozi">Kartı indir</button><button class="btn g" id="ozk">Metni kopyala</button></div>`));
 return sl;
}
function ozMetin(d){return `Yoni ${d.yil} özetim: ${ozSure(d.s)} müzik dinledim, ${d.aktif} gün aktif, en uzun seri ${d.seri} gün.${d.san[0]?` En çok dinlediğim sanatçı ${d.san[0].ad}.`:''}${d.tr[0]?` En çok dinlediğim şarkı: ${d.tr[0].t}.`:''} Ben bir ${d.kisi[0].toLowerCase()}yım.`}
function ozKart(d){
 const c=document.createElement('canvas');c.width=1080;c.height=1350;const x=c.getContext('2d');
 const g=x.createLinearGradient(0,0,1080,1350);g.addColorStop(0,'#3b1d6e');g.addColorStop(.6,'#1a1030');g.addColorStop(1,'#e08a1e');x.fillStyle=g;x.fillRect(0,0,1080,1350);
 x.fillStyle='#fff';x.textAlign='left';x.font='600 44px system-ui,sans-serif';x.fillText('Yoni · '+d.yil,70,120);
 x.font='700 150px system-ui,sans-serif';x.fillText(ozSure(d.s),70,330);x.font='400 44px system-ui,sans-serif';x.fillStyle='#e8def8';x.fillText('müzik dinledim',70,395);
 const satir=(et,v,y)=>{x.fillStyle='#b9a8e0';x.font='500 36px system-ui,sans-serif';x.fillText(et,70,y);x.fillStyle='#fff';x.font='700 56px system-ui,sans-serif';x.fillText(String(v).slice(0,26),70,y+62)};
 if(d.san[0])satir('En çok dinlediğim sanatçı',d.san[0].ad,520);if(d.tr[0])satir('En çok dinlediğim şarkı',d.tr[0].t,700);
 satir('Aktif gün · en uzun seri',`${d.aktif} gün · ${d.seri} gün`,880);satir('Dinleyici tipim',d.kisi[0],1060);
 x.fillStyle='#ffffff99';x.font='400 32px system-ui,sans-serif';x.fillText('Yoni ile dinledim',70,1280);
 return c;
}
function ozAc(yil){
 const d=ozHesap(yil);let el=$("#ozyk");if(el)el.remove();
 el=document.createElement('div');el.id="ozyk";
 if(!d){el.innerHTML=`<div class="ozm"><button class="ozx" aria-label="Kapat">✕</button><div class="ozs"><small>${yil}</small><h1>Henüz yeterli veri yok</h1><p>Özet bu cihazda dinledikçe oluşur. Birkaç şarkı dinleyip tekrar bak.</p></div></div>`;document.body.append(el);el.querySelector('.ozx').onclick=()=>el.remove();return}
 const sl=ozSlaytlar(d);let i=0;
 el.innerHTML=`<div class="ozm"><button class="ozx" aria-label="Kapat">✕</button><div class="ozd">${sl.map(()=>'<i></i>').join('')}</div><div class="ozv"></div><button class="ozp" aria-label="Geri">‹</button><button class="ozn" aria-label="İleri">›</button></div>`;
 document.body.append(el);
 const git=n=>{i=Math.max(0,Math.min(sl.length-1,n));el.querySelector('.ozv').innerHTML=sl[i];el.querySelectorAll('.ozd i').forEach((p,k)=>p.classList.toggle('on',k<=i));
  const bi=$('#ozi');if(bi)bi.onclick=()=>{ozKart(d).toBlob(b=>{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=`yoni-${d.yil}-ozet.png`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)})};
  const bk=$('#ozk');if(bk)bk.onclick=async()=>{try{await navigator.clipboard.writeText(ozMetin(d));toast('Kopyalandı')}catch{toast('Kopyalanamadı')}}};
 const kapat=()=>{el.remove();document.removeEventListener('keydown',tus)};
 const tus=e=>{if(e.key=='ArrowRight')git(i+1);else if(e.key=='ArrowLeft')git(i-1);else if(e.key=='Escape')kapat()};
 document.addEventListener('keydown',tus);
 el.querySelector('.ozn').onclick=()=>git(i+1);el.querySelector('.ozp').onclick=()=>git(i-1);el.querySelector('.ozx').onclick=kapat;
 git(0);
}
// Hangi yılın özeti şu an "çıkmış" sayılır: Aralık'ta o yıl, Ocak'ta bir önceki yıl
const ozYil=()=>{const n=new Date(),m=n.getMonth();return m==11?n.getFullYear():m==0?n.getFullYear()-1:null};
function ozKontrol(){
 const y=ozYil();if(!y||lsGet('ozetgor')==String(y)||!ozHesap(y))return;
 lsSet('ozetgor',String(y))
 try{window.Kedi&&Kedi.say(`${y} yıllık özetin hazır!`,'Gör',()=>ozAc(y),30)}catch{}
 ozAc(y);
}
setTimeout(ozKontrol,4000);
// Ana sayfada Aralık/Ocak boyunca kart, Profil'de her zaman düğme
{const _h=vHome;vHome=async function(){await _h.apply(this,arguments);const y=ozYil(),h=M.querySelector('h2');
 if(y&&h){h.insertAdjacentHTML('afterend',`<div class="card ozcard"><b>${y} yıllık özetin hazır</b><p class="muted" style="margin:6px 0">Bu yıl ne kadar ve neler dinlediğine bak.</p><button class="btn" id="ozh">Özeti gör</button></div>`);$('#ozh').onclick=()=>ozAc(y)}}}
{const _m=vMe;vMe=async function(){await _m.apply(this,arguments);const k=M.querySelector('.kzl');
 if(k){const y=new Date().getFullYear();k.insertAdjacentHTML('afterbegin',`<h4>Yıllık özet</h4><div class="row" style="gap:6px;display:flex;flex-wrap:wrap"><button class="btn g" id="ozg">${y} özetim</button>${ozHesap(y-1)?`<button class="btn g" id="ozg2">${y-1} özetim</button>`:''}</div>`);
  $('#ozg').onclick=()=>ozAc(y);const b2=$('#ozg2');if(b2)b2.onclick=()=>ozAc(y-1)}}}
