/* 共通: ステッカーSVG、星のはじけ、ふわっと視差 */
(function(){
  function star(cx,cy,R,r,n,rot){var p=[];for(var i=0;i<n*2;i++){var a=Math.PI/n*i+(rot||-Math.PI/2),d=i%2?r:R;p.push((cx+d*Math.cos(a)).toFixed(1)+","+(cy+d*Math.sin(a)).toFixed(1))}return p.join(" ")}
  var sp='<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>'+
  '<symbol id="st-star" viewBox="0 0 100 100"><polygon points="'+star(50,53,46,20,5)+'" fill="#F5C92A" stroke="#fff" stroke-width="7" stroke-linejoin="round" paint-order="stroke"/></symbol>'+
  '<symbol id="st-burst" viewBox="0 0 100 100"><polygon points="'+star(50,50,47,26,8,-Math.PI/2.4)+'" fill="#8E5CFF" stroke="#fff" stroke-width="7" stroke-linejoin="round"/></symbol>'+
  '<symbol id="st-spark" viewBox="0 0 100 100"><path d="M50 4 C54 34 66 46 96 50 C66 54 54 66 50 96 C46 66 34 54 4 50 C34 46 46 34 50 4Z" fill="#360EC4"/></symbol>'+
  '<symbol id="st-bolt" viewBox="0 0 100 100"><path d="M58 4 L22 54 H46 L36 96 L80 40 H55 Z" fill="#EB786F" stroke="#fff" stroke-width="5" stroke-linejoin="round"/></symbol>'+
  '<symbol id="st-planet" viewBox="0 0 100 100"><circle cx="50" cy="50" r="27" fill="#8E5CFF" stroke="#fff" stroke-width="5"/><ellipse cx="50" cy="56" rx="46" ry="12" transform="rotate(-14 50 56)" fill="none" stroke="#fff" stroke-width="13"/><ellipse cx="50" cy="56" rx="46" ry="12" transform="rotate(-14 50 56)" fill="none" stroke="#8E5CFF" stroke-width="6"/></symbol>'+
  '<symbol id="st-scale" viewBox="0 0 100 100"><g fill="none" stroke="#360EC4" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M50 14V86M30 86H70M18 30H82"/><path d="M18 30L8 58H28ZM82 30L72 58H92Z"/><path d="M8 58a10 6 0 0 0 20 0M72 58a10 6 0 0 0 20 0" fill="#360EC4"/></g><circle cx="50" cy="12" r="5" fill="#360EC4"/></symbol>'+
  ['cyan:#40BFE0','pink:#E466A8','green:#04BF77','coral:#EB786F'].map(function(s){var a=s.split(":");return '<symbol id="st-bub-'+a[0]+'" viewBox="0 0 100 100"><path d="M16 16H84Q94 16 94 26V58Q94 68 84 68H56L36 88L40 68H16Q6 68 6 58V26Q6 16 16 16Z" fill="'+a[1]+'" stroke="#fff" stroke-width="6" stroke-linejoin="round"/></symbol>'}).join("")+
  '</defs></svg>';
  document.body.insertAdjacentHTML("afterbegin",sp);

  window.ill=function(n,css){return '<img class="stk ill" src="assets/ill/'+n+'.png" alt="" style="'+(css||'')+'">'};
  window.stk=function(id,css){return '<svg class="stk" style="'+(css||"")+'" viewBox="0 0 100 100" aria-hidden="true"><use href="#'+id+'"/></svg>'};

  /* 星のはじけ */
  var cols=["#F5C92A","#E466A8","#34BCDE","#04BF77","#8E5CFF"];
  window.burst=function(x,y,n){
    if(matchMedia("(prefers-reduced-motion:reduce)").matches)return;
    n=n||9;
    for(var i=0;i<n;i++){
      var e=document.createElement("div");e.className="burst";
      var a=Math.PI*2/n*i+Math.random()*.6,d=36+Math.random()*44;
      e.style.cssText="left:"+x+"px;top:"+y+"px;--bx:"+(Math.cos(a)*d)+"px;--by:"+(Math.sin(a)*d)+"px;--br:"+(Math.random()*240-120)+"deg";
      e.innerHTML='<svg viewBox="0 0 100 100" width="22" height="22"><polygon points="'+star(50,53,46,20,5)+'" fill="'+cols[i%cols.length]+'" stroke="#fff" stroke-width="8" stroke-linejoin="round" paint-order="stroke"/></svg>';
      document.body.appendChild(e);setTimeout(function(el){el.remove()},900,e);
    }
  };
  document.addEventListener("click",function(ev){
    var t=ev.target.closest&&ev.target.closest(".btn,[data-burst]");
    if(t)window.burst(ev.clientX,ev.clientY);
  });

  /* ふわっと視差(PCはマウス、スマホは傾きなし) */
  window.parallax=function(root){
    if(matchMedia("(prefers-reduced-motion:reduce)").matches||!matchMedia("(hover:hover)").matches)return;
    var els=[].slice.call(root.querySelectorAll("[data-d]")),tx=0,ty=0,cx=0,cy=0,run=false;
    function loop(){
      cx+=(tx-cx)*.08;cy+=(ty-cy)*.08;
      els.forEach(function(e){var d=+e.dataset.d;e.style.setProperty("--px",(cx*d)+"px");e.style.setProperty("--py",(cy*d)+"px")});
      if(Math.abs(tx-cx)+Math.abs(ty-cy)>.1)requestAnimationFrame(loop);else run=false;
    }
    root.addEventListener("pointermove",function(ev){
      var r=root.getBoundingClientRect();tx=(ev.clientX-r.left)/r.width-.5;ty=(ev.clientY-r.top)/r.height-.5;
      if(!run){run=true;requestAnimationFrame(loop)}
    });
  };

  /* 画面に入ったら .in を付ける */
  window.onView=function(sel,fn,th){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("in");fn&&fn(e.target);io.unobserve(e.target)}})},{threshold:th||.25});
    document.querySelectorAll(sel).forEach(function(e){io.observe(e)});
  };
})();
