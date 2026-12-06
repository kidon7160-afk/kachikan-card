/* 6タイプ：アイコンをタップすると、上の大きなエリアにそのキャラの情報が出る */
(function(){
  var host=document.getElementById("typeShow"),pick=document.getElementById("typePick");
  if(!host||!pick)return;
  var SAY={onri:"ぼくだけの、が\nいちばん好き!",earth:"買うことが、みんなの\nためにもなるといいな",logica:"ちゃんと使えるか、\nまずはそこだよね",chroni:"それ、だれが\nどうやって作ったの?",link:"だれから買うかも\n大事だよね",move:"ワクワクするほうへ\nいこう!"};
  host.innerHTML='<div class="ts-in"><div class="ts-stage"></div><div class="ts-info"></div></div><div class="ts-nav"><button class="ts-pv" type="button"><span>◀</span><b></b></button><button class="ts-nx" type="button"><b></b><span>▶</span></button></div>';
  var stage=host.querySelector(".ts-stage"),info=host.querySelector(".ts-info"),pv=host.querySelector(".ts-pv"),nx=host.querySelector(".ts-nx"),ts=host.querySelector(".ts-in");
  var N=TYPE_ORDER.length,idx=-1,btns=[];
  TYPE_ORDER.forEach(function(t,i){
    var T=TYPES[t],b=document.createElement("button");b.type="button";b.className="tp";b.style.setProperty("--c",T.color);b.style.setProperty("--bg",T.bg);
    b.setAttribute("aria-label",T.name+"タイプを見る");
    b.innerHTML='<span class="ic"><img src="'+charImg(t)+'" alt="" loading="lazy" style="height:'+(86*charK(t)).toFixed(1)+'%"></span><img class="nm" src="'+typeLogo(t)+'" alt="'+T.name+'" loading="lazy">';
    b.addEventListener("click",function(ev){if(window.burst)burst(ev.clientX,ev.clientY,6);show(i,i>idx?1:-1,true)});
    pick.appendChild(b);btns.push(b);
  });
  function show(i,dir,scroll){
    i=(i+N)%N;var t=TYPE_ORDER[i],T=TYPES[t];idx=i;
    host.style.setProperty("--bg",T.bg);host.style.setProperty("--c",T.color);
    var cs=CARDS.map(function(c,k){return [c,k]}).filter(function(x){return x[0][1]===t});
    stage.innerHTML='<img class="ts-ch" src="'+charImg(t)+'" alt="'+T.name+'" style="height:'+(92*charK(t)).toFixed(1)+'%"><div class="say">'+SAY[t].replace("\n","<br>")+'</div>';
    info.innerHTML='<img class="nm" src="'+typeLogo(t)+'" alt="'+T.name+'"><span class="tag">'+T.tagline+'</span><p>'+T.desc+'</p><h4>このなかまが大切にするカード</h4><div class="cards">'+cs.map(function(x){return '<img src="'+cardImg(x[1])+'" alt="'+x[0][0]+'" loading="lazy">'}).join("")+'</div>';
    btns.forEach(function(b,k){b.classList.toggle("on",k===i);b.setAttribute("aria-pressed",k===i)});
    pv.querySelector("b").textContent=TYPES[TYPE_ORDER[(i+N-1)%N]].name;nx.querySelector("b").textContent=TYPES[TYPE_ORDER[(i+1)%N]].name;
    ts.classList.remove("tsl","tsr");if(dir){void ts.offsetWidth;ts.classList.add(dir>0?"tsr":"tsl")}
    if(scroll){var r=host.getBoundingClientRect();if(r.top<64||r.bottom>innerHeight)host.scrollIntoView({behavior:"smooth",block:"start"})}
  }
  pv.addEventListener("click",function(){show(idx-1,-1,false)});
  nx.addEventListener("click",function(){show(idx+1,1,false)});
  var sx=null;
  host.addEventListener("touchstart",function(e){sx=e.touches[0].clientX},{passive:true});
  host.addEventListener("touchend",function(e){if(sx==null)return;var dx=e.changedTouches[0].clientX-sx;sx=null;if(Math.abs(dx)>60)show(idx+(dx<0?1:-1),dx<0?1:-1,false)},{passive:true});
  show(0,0,false);
})();
