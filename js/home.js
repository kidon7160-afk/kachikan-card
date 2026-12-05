(function(){
  var $=function(s,r){return (r||document).querySelector(s)};
  var reduce=matchMedia("(prefers-reduced-motion:reduce)").matches;

  /* ヒーローのステッカー */
  $("#sky").innerHTML=
    stk("st-bub-cyan","--w:70px;left:7%;top:30%;--r:-8deg;--t:5s")+
    stk("st-bub-green","--w:58px;right:9%;top:25%;--r:7deg;--t:6s;--dl:-2s")+
    stk("st-star","--w:46px;left:3%;top:19%;--r:-12deg;--t:4.6s;--dl:-1s")+
    stk("st-burst","--w:56px;right:3%;top:17%;--t:18s","")+
    stk("st-planet","--w:74px;left:4%;top:55%;--r:-10deg;--t:7s;--dl:-3s")+
    stk("st-bolt","--w:34px;right:6%;top:52%;--r:12deg;--t:5.4s;--dl:-1s")+
    stk("st-spark","--w:26px;left:30%;top:46%;--t:4s")+
    ill("cart","--w:78px;left:2.5%;top:8%;--r:-8deg;--t:6.4s;--dl:-2s")+
    ill("coins","--w:86px;right:5%;top:40%;--r:6deg;--t:5.6s;--dl:-1.5s")+
    ill("coin","--w:46px;left:22%;top:60%;--r:-14deg;--t:4.8s;--dl:-3s")+
    ill("stack","--w:50px;right:23%;top:12%;--r:5deg;--t:6.8s;--dl:-.5s");
  [].forEach.call($("#sky").querySelectorAll(".stk"),function(e,i){if(i===3)e.classList.add("spin")});

  /* 視差 */
  parallax($("#hero"));

  /* 吹き出しの言葉が入れかわる */
  var words=["愛着","安さ","見た目","信頼","思い出","あこがれ","耐久性","個性","つながり","ワクワク"],wi=0,slot=$("#slot");
  function nextWord(){slot.innerHTML="<b>"+words[wi%words.length]+"</b>";wi++}
  nextWord();setInterval(nextWord,2800);

  /* キャラをタップ */
  var says={"オンリ":"ひとつだけが好き!","アース":"地球にやさしく","リンク":"人とつながる","ロジカ":"ちゃんと使える?","クロニ":"どんな物語?","ムーブ":"ワクワクする!","宇宙飛行士":"ようこそ!"};
  [].forEach.call(document.querySelectorAll(".ch"),function(b){
    var nm=b.getAttribute("aria-label");
    b.querySelector(".tag").textContent=says[nm]||nm;
    b.addEventListener("click",function(ev){
      b.classList.remove("hop");void b.offsetWidth;b.classList.add("hop");
      document.querySelectorAll(".ch.say").forEach(function(x){x.classList.remove("say")});
      b.classList.add("say");clearTimeout(b._t);b._t=setTimeout(function(){b.classList.remove("say")},1800);
      var r=b.getBoundingClientRect();burst(r.left+r.width/2,r.top+r.height*.3,8);
    });
  });
  /* 最初にあいさつ */
  setTimeout(function(){var a=$(".astro");a.classList.add("say");setTimeout(function(){a.classList.remove("say")},2200)},1700);

  /* 上のロゴ(スクロールしたら出る) */
  var mini=$("#miniLogo");
  addEventListener("scroll",function(){mini.style.opacity=scrollY>360?1:0},{passive:true});

  /* コイン・カートの飾り */
  $("#ill1").innerHTML=ill("cart","--w:70px;left:3%;top:30px;--r:-10deg;--t:6s")+ill("coin","--w:40px;right:5%;top:46px;--r:12deg;--t:5s;--dl:-2s")+ill("stack","--w:44px;right:3%;bottom:30px;--r:6deg;--t:6.5s;--dl:-1s");
  $("#ill2").innerHTML=ill("coins","--w:84px;left:6%;top:36px;--r:-6deg;--t:6s")+ill("cart","--w:72px;right:7%;bottom:40px;--r:8deg;--t:5.5s;--dl:-2s")+ill("coin","--w:38px;left:20%;bottom:50px;--r:-12deg;--t:4.6s;--dl:-1s");
  /* リボン */
  var names=CARDS.map(function(c){return c[0]}),html="";
  var ri=0;for(var k=0;k<2;k++)names.forEach(function(n){html+="<span>"+n+"</span>"+(["<i>✦</i>",'<img class="ic" src="assets/ill/coin.png" alt="">',"<i>✦</i>",'<img class="ic" src="assets/ill/cart.png" alt="">'][ri++%4])});
  $("#ribA").innerHTML=html;
  $("#ribB").innerHTML=html.split("</span>").reverse().join("</span>");

  /* あそびかた */
  var fan=$("#fan5");
  [26,3,19,1,12].forEach(function(ci,i){
    var im=document.createElement("img");im.src=cardImg(ci);im.alt="";im.style.setProperty("--i",i);
    im.style.setProperty("--ty",Math.abs(i-2)*6+"px");fan.appendChild(im);
  });
  onView(".step",null,.35);
  var qn=5,qimg=$("#qimg");
  $("#qs").addEventListener("click",function(ev){
    qn=qn%8+1;qimg.classList.remove("flipq");void qimg.offsetWidth;qimg.classList.add("flipq");
    setTimeout(function(){qimg.src="assets/q/q"+qn+".webp"},230);burst(ev.clientX,ev.clientY,7);
  });

  /* 6タイプ */
  var grid=$("#typeGrid");
  TYPE_ORDER.forEach(function(t){
    var T=TYPES[t],cs=CARDS.filter(function(c){return c[1]===t}).map(function(c){return "<span>"+c[0]+"</span>"}).join("");
    var d=document.createElement("button");d.className="tc";d.setAttribute("aria-label",T.name+"タイプ。タップでうらがえす");
    d.innerHTML='<div class="in2">'+
      '<div class="face" style="--bg:'+T.bg+'"><span class="more">タップ</span><div class="pic"><img src="'+charImg(t)+'" alt="" loading="lazy" style="height:'+(84*charK(t)).toFixed(1)+'%"></div><img class="nm" src="'+typeLogo(t)+'" alt="'+T.name+'" loading="lazy"><div class="tg">'+T.tagline+'</div></div>'+
      '<div class="face back" style="--bg:'+T.bg+'"><img class="nm" src="'+typeLogo(t)+'" alt="" loading="lazy"><p>'+T.desc+'</p><div class="cs">'+cs+'</div></div></div>';
    d.addEventListener("click",function(ev){d.classList.toggle("f");burst(ev.clientX,ev.clientY,7)});
    grid.appendChild(d);
  });

  /* どっち残す */
  var PAIRS=[["愛着","安さ"],["一点もの","信頼"],["環境にやさしい","込められた思い"]];
  function ci(n){for(var i=0;i<CARDS.length;i++)if(CARDS[i][0]===n)return i}
  var round=0,picked=[],pair=$("#pair"),d3=$("#dots3").children,duel=$("#duel"),busy=false;
  function show(){
    pair.innerHTML="";busy=false;
    PAIRS[round].forEach(function(n,k){
      var b=document.createElement("button");b.className="pk";b.setAttribute("aria-label",n);
      b.innerHTML='<img src="'+cardImg(ci(n))+'" alt="'+n+'">';
      b.addEventListener("click",function(ev){choose(b,n,ev)});
      pair.appendChild(b);
      if(k===0){var v=document.createElement("div");v.className="vs";v.textContent="VS";pair.appendChild(v)}
    });
    [].forEach.call(d3,function(d,i){d.className=i<round?"done":i===round?"on":""});
  }
  function choose(b,n,ev){
    if(busy)return;busy=true;
    [].forEach.call(pair.querySelectorAll(".pk"),function(x){x.classList.add(x===b?"pick":"out")});
    burst(ev.clientX,ev.clientY,10);picked.push(CARDS[ci(n)][1]);
    setTimeout(function(){
      round++;
      if(round<3)show();else end();
    },reduce?100:750);
  }
  function end(){
    [].forEach.call(d3,function(d){d.className="done"});
    $("#trio").innerHTML=picked.map(function(t,i){return '<img src="'+charImg(t)+'" alt="'+TYPES[t].name+'" style="height:'+(100*charK(t)).toFixed(0)+'%">'}).join("");
    $("#resT").textContent="えらんだのは、"+picked.map(function(t){return TYPES[t].name}).join("・")+" のなかま";
    duel.classList.add("end");
  }
  $("#again").addEventListener("click",function(){round=0;picked=[];duel.classList.remove("end");show()});
  show();
})();
