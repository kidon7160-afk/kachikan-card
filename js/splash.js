/* 最初にロゴだけ → 色の縞がせり上がって、上へはけて、トップページが現れる(最初の1回だけ) */
(function(){
  var s=document.getElementById("splash"),de=document.documentElement;
  if(!s)return;
  var reduce=matchMedia("(prefers-reduced-motion:reduce)").matches;
  if(reduce||de.classList.contains("nosplash")){s.remove();return}
  try{sessionStorage.setItem("kc_splash","1")}catch(e){}
  de.classList.add("kcs-lock");
  var COLS=["#E466A8","#EB786F","#F5C92A","#04BF77","#34BCDE","#8E5CFF"];
  var t0=Date.now(),MIN=1700,MAX=4500,started=false;
  function ready(){return document.readyState==="complete"}
  function go(){
    if(started)return;started=true;s.classList.add("out");
    setTimeout(bands,260);
  }
  function check(){
    var el=Date.now()-t0;
    if((ready()&&el>=MIN)||el>=MAX)go();else setTimeout(check,80);
  }
  setTimeout(check,MIN);
  function bands(){
    var W=innerWidth,H=innerHeight;
    var probe=document.createElement("div");probe.style.cssText="position:absolute;visibility:hidden;width:var(--sw)";document.body.appendChild(probe);
    var sw=probe.getBoundingClientRect().width||60;document.body.removeChild(probe);
    var wrap=document.createElement("div");wrap.className="splash-bands";document.body.appendChild(wrap);
    var n=Math.ceil(W/sw)+1,bs=[];
    for(var i=0;i<n;i++){
      var d=document.createElement("i"),ci=i%6;
      d.style.cssText="left:"+(i*sw)+"px;width:"+(sw+.6)+"px;height:"+(H+sw)+"px;background:"+COLS[ci]+";border-radius:"+(sw/2)+"px "+(sw/2)+"px 0 0";
      d.dataset.c=ci;wrap.appendChild(d);bs.push(d);
    }
    /* 1) 下からせり上がって画面をうめる */
    var up=bs.map(function(d){
      return d.animate([{transform:"translateY("+(H+sw)+"px)"},{transform:"translateY(0)"}],{duration:480,delay:(+d.dataset.c)*32,easing:"cubic-bezier(.3,.6,.3,1)",fill:"both"}).finished;
    });
    Promise.all(up).then(function(){
      s.remove();de.classList.remove("kcs-lock");
      /* 縞の下の端を丸くして、上へはけていく(ページ切りかえと同じ動き) */
      bs.forEach(function(d){d.style.borderRadius="0 0 "+(sw/2)+"px "+(sw/2)+"px"});
      return Promise.all(bs.map(function(d){
        return d.animate([{transform:"translateY(0)"},{transform:"translateY("+(-(H+sw+8))+"px)"}],{duration:520,delay:90+(+d.dataset.c)*32,easing:"cubic-bezier(.42,0,.9,.5)",fill:"both"}).finished;
      }));
    }).then(function(){wrap.remove()},function(){wrap.remove();s.remove();de.classList.remove("kcs-lock")});
  }
})();
