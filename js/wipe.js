/* wipe v25 */
/* ロケットでページ切りかえ(トップ → あそんだあと)
   ロケットが下から上へ飛び、通ったあとがカラフルな縦縞になる */
(function(){
  var reduce=matchMedia("(prefers-reduced-motion:reduce)").matches;
  var de=document.documentElement;
  function ease(t){return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2}
  /* お尻(ox,oy)から下向きにひろがるおうぎ形(半角th度)のマスク。中の柄は縦縞 */
  function setFan(el,ox,oy,th){
    var total=th*2,m="conic-gradient(from "+(180-th).toFixed(2)+"deg at "+ox.toFixed(1)+"px "+oy.toFixed(1)+"px,#000 0deg,#000 "+Math.max(total-.5,0).toFixed(2)+"deg,transparent "+total.toFixed(2)+"deg 360deg)";
    el.style.webkitMaskImage=m;el.style.maskImage=m;
  }

  /* ---- 到着側: 色ごとに、すこしずつ時間をずらして上へはけていく ---- */
  var BAND_COLS=["#E466A8","#EB786F","#F5C92A","#04BF77","#34BCDE","#8E5CFF"];   /* css/wipe.css の縞と同じ並び */
  function arrive(){
    var W=innerWidth,H=innerHeight;
    var probe=document.createElement("div");probe.style.cssText="position:absolute;visibility:hidden;width:var(--sw)";document.body.appendChild(probe);
    var sw=probe.getBoundingClientRect().width||60;document.body.removeChild(probe);
    var wrap=document.createElement("div");wrap.className="wipe-bands";document.body.appendChild(wrap);
    var n=Math.ceil(W/sw)+1,bands=[];
    for(var i=0;i<n;i++){
      var d=document.createElement("i"),ci=i%6;
      d.style.cssText="position:absolute;top:0;left:"+(i*sw)+"px;width:"+(sw+.6)+"px;height:"+(H+sw)+"px;background:"+BAND_COLS[ci]+";border-radius:0 0 "+(sw/2)+"px "+(sw/2)+"px";
      d.dataset.c=ci;wrap.appendChild(d);bands.push(d);
    }
    de.classList.remove("kcw");                      /* 先に作った縞とぴったり重なる */
    var ease="cubic-bezier(.42,0,.9,.5)",STEP=32,DUR=520,go0=0;   /* 出だしはゆっくり→だんだん加速して、すっと抜ける */
    var anims=bands.map(function(d){
      return d.animate([{transform:"translateY(0)"},{transform:"translateY("+(-(H+sw+8))+"px)"}],{duration:DUR,delay:go0+(+d.dataset.c)*STEP,easing:ease,fill:"both"}).finished;
    });
    Promise.all(anims).then(function(){wrap.remove()},function(){wrap.remove()});
    setTimeout(function(){wrap.remove()},go0+5*STEP+DUR+400);
  }
  if(de.classList.contains("kcw")){
    if(reduce){de.classList.remove("kcw")}else if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",arrive);else arrive();
  }
  addEventListener("pageshow",function(e){
    if(e.persisted){de.classList.remove("kcw");[].forEach.call(document.querySelectorAll(".wipe,.wipe-bands,.wipe-rocket,.wipe-flame"),function(n){n.remove()});document.body.style.pointerEvents=""}
  });

  /* ---- 出発側 ---- */
  if(/after\.html$/.test(location.pathname))return;
  var going=false;
  function go(url){
    if(going)return;going=true;
    try{sessionStorage.setItem("kc_wipe","1")}catch(e){}
    if(reduce){location.href=url;return}
    document.body.style.pointerEvents="none";
    var W=innerWidth,H=innerHeight;
    var w=document.createElement("div");w.className="wipe";setFan(w,W*.5,H*1.2,0.01);
    var r=document.createElement("img");r.className="wipe-rocket";r.src="assets/sp/rocket.webp?v=22";r.alt="";
    var fl=document.createElementNS("http://www.w3.org/2000/svg","svg");fl.setAttribute("class","wipe-flame");fl.setAttribute("viewBox","0 0 40 40");
    fl.innerHTML='<path d="M20 38C8 30 8 16 20 2c12 14 12 28 0 36Z" fill="#F5C92A" stroke="#fff" stroke-width="3" stroke-linejoin="round"/><path d="M20 32c-5-5-5-11 0-17 5 6 5 12 0 17Z" fill="#EB786F"/>';
    document.body.appendChild(w);document.body.appendChild(fl);document.body.appendChild(r);
    var rw=r.offsetWidth||140,fw=fl.getBoundingClientRect().width||40,t0=null,D=1050,done=false;
    function finish(){if(done)return;done=true;location.href=url}
    function f(ts){
      if(t0==null)t0=ts;var t=Math.min(1,(ts-t0)/D),e=ease(t);
      var dip=t<.16?Math.sin(t/.16*Math.PI)*.035:0;        /* 飛びだす前に、ちょっとためる */
      var q=-.16+e*1.46-dip;                                 /* 下 → 上へまっすぐ */
      var x=W*.5,y=H*(1-q),wob=Math.sin(t*26)*1.2*Math.min(1,t*4);
      var fy=y+rw*.52;                                       /* お尻(ほのお)の位置 */
      var th=6+84*Math.pow(e,1.45);                          /* 半角 6° → 90°(ぜんたいで180°) */
      setFan(w,x,fy,th);
      r.style.transform="translate("+(x-rw/2).toFixed(1)+"px,"+(y-rw/2).toFixed(1)+"px) rotate("+(-45+wob).toFixed(1)+"deg)";
      fl.style.transform="translate("+(x-fw/2).toFixed(1)+"px,"+(fy-fw*.25).toFixed(1)+"px) rotate(180deg) scale("+(.85+Math.sin(t*60)*.2).toFixed(2)+")";
      if(t<.9)requestAnimationFrame(f);else finish();   /* 画面がぜんぶ虹色になったら、すぐ次のページへ */
    }
    requestAnimationFrame(f);setTimeout(finish,2100);
  }
  document.addEventListener("click",function(e){
    var a=e.target.closest&&e.target.closest("a[href]");if(!a)return;
    var h=a.getAttribute("href");if(!/(^|\/)after\.html(#.*)?$/.test(h))return;
    if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button||a.target==="_blank")return;
    e.preventDefault();go(a.href);
  });
})();
