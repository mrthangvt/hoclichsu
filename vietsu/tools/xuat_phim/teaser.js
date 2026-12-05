/* Bộ quay teaser nhiều sa bàn (chỉ dùng trên máy anh Thắng, không thuộc website).
   teaser.html mở từng sa bàn trong iframe 1920×1080 (giữ nguyên nút, thanh phim, bảng tên… của app), trang sa bàn được
   may_chu.py chèn đồng hồ ảo (dong_ho_ao.js, ?xp=1&ui=1) nên mỗi khung đúng 1/FPS giây dù máy vẽ nhanh hay chậm.
   Mỗi cảnh: mở trang → chờ tải xong → bấm "Xem phim" → chọn hồi/cảnh trong danh sách (#slist) → phát → chạy trước bo_qua giây
   (không ghi) → ghi dai giây: khung vẽ 3D + ảnh chụp lớp giao diện (html-to-image) + chữ nhấn của teaser → H.264 (WebCodecs).
   Tham số URL:
     k=<tệp danh sách, bỏ .json>   (mặc định teaser_ra_mat)
     che_do=xem_thu | xuat          xem_thu: chụp ảnh JPEG ở các mốc thu:[giây tính từ đầu cảnh]; xuat: cả phim
     quet=60                        (xem_thu) chụp mỗi 5 s từ đầu cảnh tới giây 60 để chọn đoạn dữ dội nhất
     chi=c1,c5                      chỉ làm các cảnh này
   Kết quả (qua may_chu.py, thư mục KET_QUA): <ten>.h264, <ten>_xuat.json (mốc từng cảnh để dựng tiếng), ảnh xem thử. */
(async function(){
'use strict';
const Q=new URLSearchParams(location.search);
const tenDs=Q.get('k')||'teaser_ra_mat',cheDo=Q.get('che_do')||'xem_thu',chi=Q.get('chi')?Q.get('chi').split(','):null;
const cfg=await fetch('/xuat_phim/'+tenDs+'.json',{cache:'no-store'}).then(r=>r.json());
const ten=cfg.ten||tenDs;
const CW=cfg.khung&&cfg.khung.w||1920,CH=cfg.khung&&cfg.khung.h||1080,DPR=cfg.dpr||1;
const FPS=cheDo==='xuat'?(cfg.khung&&cfg.khung.fps||30):(+Q.get('fps')||10);
const W=CW*DPR,H=CH*DPR,sc=H/1080;
const FONT="'Be Vietnam Pro',system-ui,sans-serif";

/* ---- iframe 1920×1080, thu nhỏ cho vừa cửa sổ (không ảnh hưởng ảnh quay) ---- */
const f=document.getElementById('app');f.width=CW;f.height=CH;f.style.width=CW+'px';f.style.height=CH+'px';
const vua=()=>{const k=Math.min(innerWidth/CW,innerHeight/CH);f.style.transform=`scale(${k})`};addEventListener('resize',vua);vua();
const bang=document.getElementById('xp-bang');const log=s=>{bang.textContent=s;window.trangThai=s};
const ngu=ms=>new Promise(r=>setTimeout(r,ms));
const mc=new MessageChannel();let choMC=[];mc.port1.onmessage=()=>{const c=choMC;choMC=[];c.forEach(x=>x())};
const nhuong=()=>new Promise(r=>{choMC.push(r);mc.port2.postMessage(0)});
async function cho(fn,ms,boQua){const t0=performance.now();while(true){let ok=false;try{ok=fn()}catch(e){}if(ok)return true;
  if(performance.now()-t0>ms){if(boQua)return false;throw new Error('quá thời gian chờ')}await ngu(250)}}
async function luu(tenTep,blob,noi){const r=await fetch('/xuat_phim/luu?ten='+encodeURIComponent(tenTep)+(noi?'&noi=1':''),{method:'POST',body:blob});if(!r.ok)throw new Error('Không lưu được '+tenTep);return r.text()}
const anh=src=>new Promise(r=>{if(!src)return r(null);const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=src});
await document.fonts.ready;
for(const w of [500,600,700,800,900])await document.fonts.load(`${w} 40px 'Be Vietnam Pro'`,'ĐẰNG Việt').catch(()=>{});
const logo=await anh((cfg.canh.find(c=>c.ket)||{ket:{}}).ket.logo);

/* ---- khung ghép ---- */
const cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d');

/* ---- trang sa bàn ---- */
const hien=e=>{if(!e)return false;const cs=e.ownerDocument.defaultView.getComputedStyle(e);if(cs.display==='none'||cs.visibility==='hidden'||+cs.opacity<.05)return false;const r=e.getBoundingClientRect();return r.width>0&&r.height>0};
const NUT_VAO=['#bstart','#startgate button','#load button'];   /* nút "▶ Xem phim" của các bộ máy */
const nutVao=d=>NUT_VAO.map(q=>d.querySelector(q)).find(hien);
const khungVe=d=>{let b=null;for(const c of d.querySelectorAll('canvas'))if(!b||c.width*c.height>b.width*b.height)b=c;return b&&b.width>=CW*.5?b:null};
async function choSan(c){   /* chờ trang trong iframe tải xong, ẩn phần thừa */
  const w=f.contentWindow,d=f.contentDocument;
  await cho(()=>w.__XP,30000);
  const ok=await cho(()=>{if(!khungVe(d))return false;const l=d.getElementById('load');
    if(nutVao(d))return true;if(l&&hien(l))return false;
    return c.san_sang?w.eval(c.san_sang):!!(d.getElementById('splay')||w.__STORY)},c.cho_toi||300000,true);
  if(!ok)console.warn(c.id,'chờ tải quá lâu, vẫn tiếp tục');
  await ngu(c.cho_them??4000);   /* thêm vài giây cho mô hình, kết cấu nạp xong */
  const st=d.createElement('style');st.textContent=[...(cfg.an||[]),...(c.an||[]),'#xp-bang'].join(',')+'{display:none!important}';d.head.appendChild(st);
  const fontCSS=await htmlToImage.getFontEmbedCSS(d.body).catch(()=>'');
  const P={w,d,X:w.__XP,fontCSS,roi:false};
  for(const ev of ['beforeunload','pagehide'])w.addEventListener(ev,()=>{P.roi=true});   /* trang tự chuyển (đổi tầng) */
  return P;
}
let soLanTai=0;f.addEventListener('load',()=>{soLanTai++});
async function moTrang(c){
  const url=c.trang+(c.trang.includes('?')?'&':'?')+`xp=1&ui=1&dpr=${DPR}&fps=${FPS}&hat=${c.hat||cfg.hat||1972}`;
  log(`${c.id}: đang mở ${c.trang}`);
  const n0=soLanTai;f.src=url;await cho(()=>soLanTai>n0,120000);
  return choSan(c);
}
let bamCho=true;const nutCho=()=>{if(!bamCho)return;const b=f.contentDocument&&f.contentDocument.getElementById('voCho');if(b)b.click()};   /* Bạch Đằng: trình duyệt chặn tự phát tiếng → nút "▶ Xem phim" giữa màn hình làm dừng phim */
async function batDau(c,P){
  bamCho=c.bam_cho!==false;   /* Bạch Đằng: bấm nút chờ đưa phim về đầu (TV=0) → tắt bằng bam_cho:false */
  const buocVoi=X=>async n=>{for(let i=0;i<n;i++){if(i%10===9){await nhuong();nutCho()}X.buocToi()}};
  let {w,d,X}=P;X.chiemDongHo();let buoc=buocVoi(X);
  const bs=nutVao(d);if(bs){bs.click();await buoc(Math.round(FPS*.6))}
  /* tắt lời bình (giọng đọc kéo thời gian phim theo tệp âm thanh chạy giờ thật; teaser không dùng giọng) */
  const bvo=d.getElementById('bvo');if(c.tat_loi!==false&&bvo&&bvo.classList.contains('on')){bvo.click();await buoc(2)}
  if(c.cho_js)for(let i=0;i<400;i++){let ok=false;try{ok=w.eval(c.cho_js)}catch(e){}if(ok)break;await buoc(2);await ngu(100)}   /* chờ API của sa bàn sẵn sàng */
  const n0=soLanTai;
  if(c.js)w.eval(c.js);
  else if(c.pagedown){for(let i=0;i<c.pagedown;i++){d.dispatchEvent(new KeyboardEvent('keydown',{code:'PageDown',key:'PageDown',bubbles:true}));await buoc(1)}}   /* bộ máy 2.1.1: nhảy hồi bằng phím PageDown */
  else if(c.canh!=null){const li=d.querySelectorAll('#slist li')[c.canh];if(!li)throw new Error(c.id+': không có cảnh số '+c.canh);(li.querySelector('button')||li).click()}
  await buoc(Math.round(FPS*1.5));await ngu(1200);
  /* bộ máy 2.2 nhiều tầng địa hình: chọn hồi ở tầng khác thì trang tự tải lại tại đúng thời điểm (?tang=&t=&phat=1) */
  if(P.roi||soLanTai>n0){log(`${c.id}: trang đổi tầng, chờ tải lại`);await cho(()=>soLanTai>n0,120000);
    Object.assign(P,await choSan(c));({w,d,X}=P);X.chiemDongHo();buoc=buocVoi(X);
    const bs2=nutVao(d);if(bs2){bs2.click();await buoc(Math.round(FPS*.6))}
    const bvo2=d.getElementById('bvo');if(c.tat_loi!==false&&bvo2&&bvo2.classList.contains('on')){bvo2.click();await buoc(2)}}
  nutCho();const sp=d.getElementById('splay');if(sp&&sp.textContent.trim()==='▶')sp.click();
  const scn=d.getElementById('scenes');if(scn)scn.hidden=true;
  return buoc;
}

/* ---- chụp lớp giao diện: html-to-image chạy ở trang CHA (hẹn giờ thật); trong trang sa bàn, setTimeout/rAF là đồng hồ ảo nên sẽ treo ---- */
let uiCv=null;
async function chupUI(P,glc){
  const {d,fontCSS}=P;
  const lam=boCv=>Promise.race([htmlToImage.toCanvas(d.body,{pixelRatio:DPR,width:CW,height:CH,fontEmbedCSS:fontCSS,skipAutoScale:true,cacheBust:false,
      imagePlaceholder:'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7',style:{background:'transparent'},
      filter:n=>!(n===glc||(boCv&&n.tagName==='CANVAS')||n.id==='xp-bang'||n.id==='labels'||n.id==='load'||n.id==='hlsXemTruoc')}),
    new Promise((_,loi)=>setTimeout(()=>loi(new Error('quá thời gian')),uiCv?8000:20000))]);
  try{uiCv=await lam(P.boCv)}catch(e){console.warn('chụp giao diện',e);
    if(!P.boCv&&(P.loiUI=(P.loiUI||0)+1)>=2){P.boCv=true;console.warn('bỏ canvas phụ (bản đồ nhỏ) khi chụp')}
    try{uiCv=await lam(true)}catch(e2){console.warn('chụp giao diện (bỏ canvas)',e2)}}}

/* ---- chữ ---- */
function viet(t,x,y,co,o={}){g.save();g.globalAlpha=o.alpha??1;g.font=`${o.dam||800} ${co*sc}px ${FONT}`;g.textAlign=o.canh||'center';g.textBaseline='middle';
  if(o.gian)g.letterSpacing=(o.gian*sc)+'px';g.shadowColor='rgba(0,0,0,.9)';g.shadowBlur=co*.32*sc;g.shadowOffsetY=co*.04*sc;g.fillStyle=o.mau||'#fff';g.fillText(t,x*sc,y*sc);g.restore()}
const ease=x=>1-Math.pow(1-Math.min(1,Math.max(0,x)),3);
function veChu(k,u){   /* k = {tu, den, y, dong:[{t, co, mau, dam, gian}]} */
  if(u<k.tu||u>k.den)return;const a=Math.min(1,(u-k.tu)/.35)*Math.min(1,(k.den-u)/.35);const vao=ease((u-k.tu)/.5);
  const cao=k.dong.reduce((s,l)=>s+l.co*1.18,0);let y=(k.y||470)-cao/2;
  const gr=g.createRadialGradient(960*sc,(k.y||470)*sc,0,960*sc,(k.y||470)*sc,(cao*.9+260)*sc);gr.addColorStop(0,`rgba(0,0,0,${.5*a})`);gr.addColorStop(1,'rgba(0,0,0,0)');
  g.fillStyle=gr;g.fillRect(0,0,W,H);
  for(const [j,l] of k.dong.entries()){const dy=(1-vao)*(18+j*10);viet(l.t,960,y+l.co*.59+dy,l.co,{mau:l.mau,dam:l.dam,gian:l.gian,alpha:a*Math.min(1,Math.max(0,(u-k.tu-j*.12)/.3))});y+=l.co*1.18}}
function veKet(k,u){const a=ease(u/.7);g.fillStyle=`rgba(8,6,4,${.78*a})`;g.fillRect(0,0,W,H);
  if(logo){const lw=(k.logo_rong||560)*sc,lh=lw*logo.naturalHeight/logo.naturalWidth;g.save();g.globalAlpha=a;g.shadowColor='rgba(0,0,0,.6)';g.shadowBlur=20*sc;g.drawImage(logo,(W-lw)/2,(k.logo_y||360)*sc-lh/2,lw,lh);g.restore()}
  let y=k.chu_y||600;for(const [j,l] of (k.dong||[]).entries()){const b=Math.min(1,Math.max(0,(u-.35-j*.25)/.5));viet(l.t,960,y+(1-ease(b))*16,l.co,{mau:l.mau,dam:l.dam,gian:l.gian,alpha:b});y+=l.co*1.45}}
function veKhung(c,u,glc){
  g.globalAlpha=1;g.fillStyle='#000';g.fillRect(0,0,W,H);g.filter=c.loc||'none';g.drawImage(glc,0,0,W,H);g.filter='none';
  if(uiCv)g.drawImage(uiCv,0,0,W,H);
  for(const k of c.chu||[])veChu(k,u);
  if(c.ket)veKet(c.ket,u-(c.ket.tu||0));
  const dv=c.den_vao??.18,dr=c.den_ra??.12;
  if(dv&&u<dv){g.fillStyle=`rgba(0,0,0,${1-u/dv})`;g.fillRect(0,0,W,H)}
  if(dr&&c.dai-u<dr){g.fillStyle=`rgba(0,0,0,${1-(c.dai-u)/dr})`;g.fillRect(0,0,W,H)}}

/* ---- mã hoá ---- */
let enc=null,parts=[],nByte=0,maHoa='';
async function moMaHoa(){
  for(const hw of ['prefer-hardware','no-preference'])for(const codec of ['avc1.640028','avc1.64002a','avc1.4d0028']){
    const c={codec,width:W,height:H,bitrate:cfg.bitrate||16e6,framerate:FPS,avc:{format:'annexb'},hardwareAcceleration:hw,latencyMode:'quality',bitrateMode:'variable'};
    try{const r=await VideoEncoder.isConfigSupported(c);if(r.supported){enc=new VideoEncoder({output:ch=>{const b=new Uint8Array(ch.byteLength);ch.copyTo(b);parts.push(b);nByte+=b.byteLength},error:e=>{window.loiMaHoa=String(e)}});enc.configure(c);maHoa=codec+' / '+hw;return}}catch(e){}}
  throw new Error('Không mã hoá được H.264 '+W+'×'+H)}

/* ---- chạy ---- */
const ds=cfg.canh.filter(c=>!chi||chi.includes(c.id));
const tong=ds.reduce((s,c)=>s+Math.round(c.dai*FPS),0);
const bao={ten,che_do:cheDo,khung:[W,H,FPS],canh:[]};const t0=performance.now();let n=0;
if(cheDo==='xuat')await moMaHoa();
for(const c of ds){const tm=performance.now();
  const P=await moTrang(c);const glc=khungVe(P.d);
  const buoc=await batDau(c,P);uiCv=null;
  if(cheDo==='xem_thu'){
    const quet=+Q.get('quet')||0;const moc=quet?Array.from({length:Math.floor(quet/5)},(_,j)=>(j+1)*5):(c.thu||[.15,.5,.9].map(k=>c.bo_qua+c.dai*k));
    let tDa=0;
    for(const m of moc){await buoc(Math.round((m-tDa)*FPS)-1);tDa=m;await chupUI(P,glc);P.X.buocToi();
      veKhung(Object.assign({},c,quet?{chu:[],ket:null}:{},{den_vao:0,den_ra:0}),quet?1e3:m-c.bo_qua,glc);
      const b=await new Promise(r=>cv.toBlob(r,'image/jpeg',.85));await luu(`${ten}_${c.id}_${quet?'q':'t'}${String(Math.round(m)).padStart(2,'0')}.jpg`,b);log(`${c.id}: ảnh ${m} s`)}
    bao.canh.push({id:c.id,giay_that:+((performance.now()-tm)/1000).toFixed(1)});continue}
  await buoc(Math.round((c.bo_qua||0)*FPS));
  const N=Math.round(c.dai*FPS);bao.canh.push({id:c.id,bat_dau:+(n/FPS).toFixed(3),dai:c.dai});
  for(let k=0;k<N;k++){
    if(k===0||k%(cfg.ui_moi||5)===0)await chupUI(P,glc);   /* chụp giao diện TRƯỚC bước: sau khi nhường luồng, khung vẽ WebGL bị xoá */
    P.X.buocToi();veKhung(c,k/FPS,glc);
    const vf=new VideoFrame(cv,{timestamp:Math.round(n*1e6/FPS),duration:Math.round(1e6/FPS)});enc.encode(vf,{keyFrame:k===0||n%(FPS*2)===0});vf.close();n++;
    if(k===Math.round(N*.45)){const b=await new Promise(r=>cv.toBlob(r,'image/jpeg',.85));luu(`${ten}_${c.id}.jpg`,b)}
    while(enc.encodeQueueSize>3)await new Promise(r=>enc.addEventListener('dequeue',r,{once:true}));
    if(k%5===4){await nhuong();nutCho();const tt=(performance.now()-t0)/1000;log(`Đang xuất ${c.id}: khung ${n}/${tong} · ${tt.toFixed(0)} s`)}
    if(window.loiMaHoa)throw new Error(window.loiMaHoa)}
  bao.canh[bao.canh.length-1].giay_that=+((performance.now()-tm)/1000).toFixed(1)}
if(cheDo==='xuat'){await enc.flush();enc.close();bao.ma_hoa=maHoa;bao.byte=nByte;await luu(`${ten}.h264`,new Blob(parts,{type:'video/h264'}));parts=[]}
bao.giay_that=+((performance.now()-t0)/1000).toFixed(1);bao.khung_tong=n;
await luu(`${ten}_${cheDo}.json`,new Blob([JSON.stringify(bao,null,1)],{type:'application/json'}));
window.ketQua=bao;log(`XONG ${cheDo}: ${n} khung, ${bao.giay_that} s`+(maHoa?' · '+maHoa:''));
})().catch(e=>{console.error(e);window.loiTeaser=String(e&&e.stack||e);document.getElementById('xp-bang').textContent='LỖI: '+e});
