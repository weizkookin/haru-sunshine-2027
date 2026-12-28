const $=id=>document.getElementById(id);
const c=window.CONFIG;
function tick(){
  const s=Math.max(0,Math.floor((Date.parse(c.event)-Date.now())/1000));
  $('count').innerHTML=[Math.floor(s/86400),Math.floor(s/3600)%24,Math.floor(s/60)%60,s%60].map((n,i)=>`<div><b>${String(n).padStart(2,'0')}</b><small>${['DAYS','HOURS','MIN','SEC'][i]}</small></div>`).join('');
  const live=c.status==='live'&&Date.now()>=Date.parse(c.open)&&Date.now()<Date.parse(c.close)&&/^https:\/\//.test(c.shop);
  $('buy').disabled=!(live&&$('agree').checked);
  $('status').textContent=live?'晴天補給包開放領取中':c.status==='shipping'?'應援禮包裝及寄送中':c.status==='closed'||(c.status==='live'&&Date.now()>=Date.parse(c.close))?'登記已結束':'正式賣場尚未開放';
}
tick();setInterval(tick,1000);
$('agree').onchange=tick;$('price').textContent=c.price;$('shipping').textContent=c.shipping;
$('buy').onclick=()=>{tick();if(!$('buy').disabled)location.href=c.shop};
const diagnoses=['每日哈嚕思念症','陽光能量不足症','重度 HARU 依賴症'];
const remedies=['每日想念 HARU 三次','建議立即補充井上陽','建議終身補充 HARU'];
const rxImage=new Image();
const rxReady=new Promise((resolve,reject)=>{rxImage.onload=()=>resolve(rxImage);rxImage.onerror=()=>reject(Error('處方箋底圖讀取失敗'));rxImage.src='prescription.webp?v=23'});
rxReady.catch(()=>{});
const rxFont='"LXGW WenKai TC","Kaiti TC","DFKai-SB","Microsoft JhengHei","PingFang TC",sans-serif';
function drawRx(ctx,text,y,size,w,h){
  const x=w/2,maxWidth=w*.78;
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#111';
  let px=size*w/1152;
  ctx.font=px+'px '+rxFont;
  while(ctx.measureText(text).width>maxWidth&&px>25*w/1152){px-=2*w/1152;ctx.font=px+'px '+rxFont}
  ctx.fillText(text,x,y*h/2048,maxWidth);
}
$('prescribe').onclick=async()=>{
  const btn=$('prescribe'),i=Number(document.querySelector('input[name=symptom]:checked').value);
  const name=$('nickname').value.trim()||'晴天居民';
  btn.disabled=true;$('rx-error').hidden=true;
  try{
    const image=await rxReady;
    // The original image is drawn unmodified at its native size; only these three values are added.
    if(document.fonts){
      const sample=name+diagnoses[i]+remedies[i];
      await Promise.race([document.fonts.load('64px "LXGW WenKai TC"',sample).catch(()=>[]),new Promise(r=>setTimeout(r,1800))]);
    }
    const canvas=$('rx');canvas.width=image.naturalWidth;canvas.height=image.naturalHeight;
    const ctx=canvas.getContext('2d');ctx.drawImage(image,0,0);
    drawRx(ctx,name,846,70,canvas.width,canvas.height);
    drawRx(ctx,diagnoses[i],1180,69,canvas.width,canvas.height);
    drawRx(ctx,remedies[i],1540,64,canvas.width,canvas.height);
    $('result').hidden=false;
  }catch(err){$('rx-error').textContent='處方箋暫時無法載入，請重新整理後再試。';$('rx-error').hidden=false}
  finally{btn.disabled=false}
};
$('save').onclick=()=>{
  const a=document.createElement('a');a.download='HARU-sunshine-RX.png';a.href=$('rx').toDataURL('image/png');a.click();
};
const fortunes=[['大吉','有陽的地方，就有好事發生。'],['上上籤','今天的好運，由 HARU 承包。'],['晴吉','你的陽光正在路上。'],['大吉','願每次奔赴，都能見到想見的人。'],['熊吉','熊熊想起你，今天也是晴天。'],['陽吉','陽光普照，好運報到。'],['上吉','今日宜想念 HARU。']];
$('draw').onclick=()=>{const f=fortunes[Math.floor(Math.random()*fortunes.length)];$('fortune').replaceChildren();const b=document.createElement('h2'),p=document.createElement('p');b.textContent=f[0];p.textContent=f[1];$('fortune').append(b,p)};
async function initCarousel(){
  const root=$('photo-carousel'),photo=$('pharmacist-photo'),prev=$('photo-prev'),next=$('photo-next'),pause=$('photo-pause'),dots=$('photo-dots');
  const candidates=Array.isArray(c.pharmacistPhotos)?c.pharmacistPhotos:[];
  // Missing photo slots are omitted so the gallery never shows broken images.
  const found=(await Promise.all(candidates.map(src=>new Promise(resolve=>{
    const img=new Image();let settled=false;
    const done=v=>{if(!settled){settled=true;clearTimeout(timeout);resolve(v)}};
    const timeout=setTimeout(()=>done(null),8000);
    img.onload=()=>done(src);img.onerror=()=>done(null);img.src=src;
  })))).filter(Boolean);
  if(!found.length)return;
  $('photo-note').hidden=true;
  let index=0,timer=null,manualPause=window.matchMedia('(prefers-reduced-motion: reduce)').matches,hover=false,focused=false;
  const show=n=>{index=(n+found.length)%found.length;photo.src=found[index];photo.alt='井上陽照片 '+(index+1);Array.from(dots.children).forEach((b,i)=>b.setAttribute('aria-current',String(index===i)))};
  const schedule=()=>{clearInterval(timer);if(found.length>1&&!manualPause&&!hover&&!focused&&!document.hidden)timer=setInterval(()=>show(index+1),4000);pause.textContent=manualPause?'播放輪播':'暫停輪播'};
  const move=n=>{show(n);schedule()};
  if(found.length>1){
    prev.hidden=next.hidden=pause.hidden=false;
    found.forEach((_,i)=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-label','顯示照片 '+(i+1));b.onclick=()=>move(i);dots.append(b)});
    prev.onclick=()=>move(index-1);next.onclick=()=>move(index+1);pause.onclick=()=>{manualPause=!manualPause;schedule()};
    root.addEventListener('mouseenter',()=>{hover=true;schedule()});root.addEventListener('mouseleave',()=>{hover=false;schedule()});
    root.addEventListener('focusin',()=>{focused=true;schedule()});root.addEventListener('focusout',e=>{if(!root.contains(e.relatedTarget)){focused=false;schedule()}});
    root.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();move(index+(e.key==='ArrowLeft'?-1:1))}});
    let start=null;const stage=root.querySelector('.photo-stage');stage.addEventListener('touchstart',e=>{start=e.changedTouches[0].clientX},{passive:true});stage.addEventListener('touchend',e=>{if(start!==null){const delta=e.changedTouches[0].clientX-start;if(Math.abs(delta)>45)move(index+(delta<0?1:-1));start=null}},{passive:true});
    document.addEventListener('visibilitychange',schedule);
  }
  show(0);schedule();
}
initCarousel();
