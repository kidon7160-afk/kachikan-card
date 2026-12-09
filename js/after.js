(function(){
  var $=function(s,r){return (r||document).querySelector(s)};
  var reduce=matchMedia("(prefers-reduced-motion:reduce)").matches;
  var KEY="kc_records_v1";
  var picks=[],drop=null,mode="pick",filter="all",people=2;

  /* ---------- 記録の保存 ---------- */
  function load(){try{return JSON.parse(localStorage.getItem(KEY)||"[]")}catch(e){return []}}
  function save(a){try{localStorage.setItem(KEY,JSON.stringify(a));return true}catch(e){return false}}
  function sorted(a){return a.slice().sort(function(x,y){return x.d===y.d?x.t-y.t:(x.d<y.d?-1:1)})}
  function today(){var d=new Date();return d.getFullYear()+"-"+("0"+(d.getMonth()+1)).slice(-2)+"-"+("0"+d.getDate()).slice(-2)}
  function fmt(d){var p=d.split("-");return {md:(+p[1])+"/"+(+p[2]),y:p[0]}}
  function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
  function toast(m){var t=$("#toast");t.textContent=m;t.classList.add("on");clearTimeout(t._t);t._t=setTimeout(function(){t.classList.remove("on")},2200)}

  /* ---------- URLの形(シェアできる) ---------- */
  function toHash(r){
    var p=new URLSearchParams();p.set("r",r.o.join("."));p.set("d",r.d.replace(/-/g,""));p.set("n",r.n);
    if(r.x!=null)p.set("x",r.x);if(r.m)p.set("m",r.m);return "#"+p.toString();
  }
  function fromHash(h){
    try{
      var p=new URLSearchParams((h||"").replace(/^#/,"")),o=(p.get("r")||"").split(".").map(Number);
      if(o.length!==5||o.some(function(v){return !(v>=0&&v<CARDS.length)})||new Set(o).size!==5)return null;
      var d=p.get("d")||"";d=d.length===8?d.slice(0,4)+"-"+d.slice(4,6)+"-"+d.slice(6):today();
      var x=p.get("x");x=x===null||x===""?null:+x;if(x!==null&&!(x>=0&&x<CARDS.length))x=null;
      return {o:o,d:d,n:Math.min(4,Math.max(1,+p.get("n")||2)),x:x,m:(p.get("m")||"").slice(0,60),t:Date.now()};
    }catch(e){return null}
  }

  /* ---------- 入力画面 ---------- */
  $("#date").value=today();$("#date").max=today();
  var ppl=$("#ppl");
  [1,2,3,4].forEach(function(n){
    var b=document.createElement("button");b.className="nbtn"+(n===people?" on":"");b.textContent=n;b.setAttribute("aria-label",n+"人");
    b.addEventListener("click",function(){people=n;[].forEach.call(ppl.querySelectorAll(".nbtn"),function(x){x.classList.toggle("on",+x.textContent===n)})});
    ppl.appendChild(b);
  });

  var filters=$("#filters");
  function fchip(key,label,color){
    var b=document.createElement("button");b.className="chipf"+(key===filter?" on":"");b.textContent=label;if(color)b.style.setProperty("--c",color);
    b.addEventListener("click",function(){filter=key;[].forEach.call(filters.children,function(x){x.classList.toggle("on",x.dataset.k===key)});drawGrid()});
    b.dataset.k=key;filters.appendChild(b);
  }
  fchip("all","ぜんぶ");
  TYPE_ORDER.forEach(function(t){fchip(t,TYPES[t].name,TYPES[t].color==="#FFD016"?"#E0A800":TYPES[t].color)});

  function drawGrid(){
    var g=$("#grid");g.innerHTML="";
    CARDS.forEach(function(c,i){
      if(filter!=="all"&&c[1]!==filter)return;
      var b=document.createElement("button");b.className="gc";b.dataset.i=i;b.setAttribute("aria-label",c[0]);
      b.innerHTML='<span class="bd"></span><img src="'+cardImg(i)+'" alt="'+c[0]+'" loading="lazy" width="180" height="254">';
      g.appendChild(b);
    });
    paintGrid();
  }
  function paintGrid(){
    [].forEach.call($("#grid").children,function(b){
      var i=+b.dataset.i,r=picks.indexOf(i),isDrop=drop===i;
      b.classList.toggle("sel",r>=0||isDrop);b.classList.toggle("dr",isDrop);
      b.querySelector(".bd").textContent=r>=0?r+1:(isDrop?"迷":"");
    });
  }
  $("#grid").addEventListener("click",function(ev){
    var b=ev.target.closest(".gc");if(!b)return;var i=+b.dataset.i,r=picks.indexOf(i);
    if(mode==="drop"){
      if(r>=0){b.classList.remove("shake");void b.offsetWidth;b.classList.add("shake");toast("5枚にえらんだカードは、手放したカードにできません");return}
      drop=(drop===i?null:i);mode="pick";drawDrop();paintGrid();burst(ev.clientX,ev.clientY,6);return;
    }
    if(r>=0){picks.splice(r,1)}
    else if(picks.length<5){
      if(drop===i)drop=null;picks.push(i);burst(ev.clientX,ev.clientY,8);
    }else{b.classList.remove("shake");void b.offsetWidth;b.classList.add("shake");toast("5枚えらびました。入れかえるときは、上のカードをタップ");return}
    drawSlots();paintGrid();drawDrop();
  });

  function drawSlots(){
    var h="";
    for(var k=0;k<5;k++){
      var ci=picks[k],has=ci!==undefined;
      h+='<div><div class="sl'+(has?" f":"")+'" data-k="'+k+'">'+(has?'<span class="rk">'+(k+1)+'</span><span class="x">✕</span><img src="'+cardImg(ci)+'" alt="'+(k+1)+'ばん目 '+CARDS[ci][0]+'">':(k+1))+'</div>'+
        '<div class="mv">'+(has?'<button data-m="-1" data-k="'+k+'" aria-label="順番を上げる"'+(k===0?" disabled":"")+'>◀</button><button data-m="1" data-k="'+k+'" aria-label="順番を下げる"'+(k===picks.length-1?" disabled":"")+'>▶</button>':"")+'</div></div>';
    }
    $("#slotrow").innerHTML=h;
    var n=picks.length;
    $("#cnt").textContent=n<5?"あと"+(5-n)+"枚":"5枚そろいました!";
    $("#goBtn").disabled=n<5;$("#goHint").textContent=n<5?"あと"+(5-n)+"枚えらんでね":"ならびかたは、◀ ▶で入れかえられます";
  }
  $("#slotrow").addEventListener("click",function(ev){
    var mb=ev.target.closest("[data-m]");
    if(mb){var k=+mb.dataset.k,m=+mb.dataset.m,t=picks[k];picks[k]=picks[k+m];picks[k+m]=t;drawSlots();paintGrid();return}
    var s=ev.target.closest(".sl.f");if(s){picks.splice(+s.dataset.k,1);drawSlots();paintGrid();drawDrop()}
  });

  function drawDrop(){
    var d=$("#dropbox");
    if(drop!==null){d.innerHTML='<img class="th" src="'+cardImg(drop)+'" alt=""><b style="color:var(--blue)">'+CARDS[drop][0]+'</b><button class="btn ghost sm" id="dpChg">かえる</button><button class="btn ghost sm" id="dpDel">なし</button>'}
    else if(mode==="drop"){d.innerHTML='<span style="color:var(--coral);font-weight:900">上のカードから、手放したカードをタップしてね</span><button class="btn ghost sm" id="dpDel">やめる</button>'}
    else d.innerHTML='<button class="btn ghost sm" id="dpOn">カードをえらぶ</button>';
    var on=$("#dpOn"),chg=$("#dpChg"),del=$("#dpDel");
    function startPick(){mode="drop";drawDrop();$("#grid").scrollIntoView({behavior:"smooth",block:"start"})}
    if(on)on.onclick=startPick;if(chg)chg.onclick=startPick;
    if(del)del.onclick=function(){drop=null;mode="pick";drawDrop();paintGrid()};
  }
  drawSlots();drawGrid();drawDrop();

  /* ---------- 診断 ---------- */
  $("#goBtn").addEventListener("click",function(){
    if(picks.length<5)return;
    var rec={id:Date.now().toString(36),t:Date.now(),d:$("#date").value||today(),n:people,o:picks.slice(),x:drop,m:$("#memo").value.trim()};
    runWork(function(){
      var a=load();a.push(rec);var ok=save(a);
      showResult(rec,{fresh:true,saved:ok});
    });
  });
  function runWork(done){
    var w=$("#work"),oc=$("#oc");
    oc.innerHTML=picks.map(function(ci,i){return '<div style="transform:rotate('+(i*72)+'deg)"><img src="'+cardImg(ci)+'" alt=""></div>'}).join("");
    w.classList.add("on");setTimeout(function(){w.classList.remove("on");done()},reduce?200:2000);
  }

  /* ---------- 結果 ---------- */
  function thumbs(arr){return arr.map(function(ci){return '<img src="'+cardImg(ci)+'" alt="'+CARDS[ci][0]+'" title="'+CARDS[ci][0]+'">'}).join("")}
  function prevOf(rec){
    var a=sorted(load()).filter(function(r){return r.id!==rec.id}),idx=-1;
    a.forEach(function(r,i){if(r.d<rec.d||(r.d===rec.d&&r.t<rec.t))idx=i});
    return idx>=0?a[idx]:null;
  }
  /* ---------- レシート ---------- */
  function mixHex(h,a){var n=parseInt(h.slice(1),16),r=n>>16,g=n>>8&255,b=n&255;function m(v){return Math.round(v*a+255*(1-a))}return "#"+[m(r),m(g),m(b)].map(function(v){return ("0"+v.toString(16)).slice(-2)}).join("")}
  function tagCol(t){return t==="onri"?"#B87F00":TYPES[t].color}
  var WD=["日","月","火","水","木","金","土"];
  function hash(s){var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
  function dateJa(d){var p=d.split("-").map(Number),w=new Date(p[0],p[1]-1,p[2]).getDay();return p[0]+"."+("0"+p[1]).slice(-2)+"."+("0"+p[2]).slice(-2)+"("+WD[w]+")"}
  function barcodeSVG(seed,w,h){
    var x=0,s=seed,out="";
    while(x<w-4){s=Math.imul(s,1664525)+1013904223>>>0;var bw=1+(s>>>28)%4,gap=1+(s>>>24)%3;out+='<rect x="'+x+'" y="0" width="'+bw+'" height="'+h+'"/>';x+=bw+gap}
    return '<svg viewBox="0 0 '+w+' '+h+'" width="100%" height="'+h+'" preserveAspectRatio="none" aria-hidden="true" fill="#3a3a3a">'+out+'</svg>';
  }
  function receiptHTML(rec,R,T){
    var no=("000000"+(hash(rec.o.join(",")+rec.d)%1000000)).slice(-6);
    var lines=rec.o.map(function(ci,i){
      return '<div class="ln"><span class="no">'+(i+1)+'</span><img class="th" src="'+cardImg(ci)+'" alt=""><span class="it">'+CARDS[ci][0]+'<small>'+TYPES[CARDS[ci][1]].name+'のカード</small></span><span class="dt"></span><span class="pt">'+RW[i]+'</span></div>';
    }).join("");
    var bars=R.ranked.map(function(t){
      var s=R.scores[t];return '<div class="ln b"><img class="ic" src="'+typeIcon(t)+'" alt=""><span class="it">'+TYPES[t].name+'</span><div class="tr"><div class="fl" style="--c:'+(TYPES[t].color==="#FFD016"?"#F5C92A":TYPES[t].color)+'" data-w="'+(s/15*100)+'"></div></div><span class="pt">'+s+'</span></div>';
    }).join("");
    return '<div class="rcp"><div class="rcp-in" id="rcpIn">'+
      '<img class="lg" src="assets/logo.png" alt="カチカントーク タイワシタイワ">'+
      '<p class="t1">価値観レシート</p>'+
      '<p class="mt">'+dateJa(rec.d)+'　'+rec.n+'名さま</p><p class="mt">No.'+no+'</p>'+
      '<hr class="ds"><p class="tot">あなたのタイプは</p>'+
      '<img class="nm" src="'+typeLogo(R.top)+'" alt="'+T.name+'"><img class="big" style="--k:'+charK(R.top).toFixed(3)+'" src="'+charImg(R.top)+'" alt="'+T.name+'のキャラクター">'+
      '<div class="tg" style="background:'+tagCol(R.top)+'">'+T.tagline+'</div><p class="de">'+T.desc+'</p>'+
      '<hr class="eq">'+
      '<div class="ln hd"><span>選んだカード</span><span>pt</span></div>'+lines+
      '<hr class="ds"><div class="ln hd"><span>6タイプの ちかさ</span><span>pt</span></div><div id="bars">'+bars+'</div>'+
      '<hr class="ds"><div class="bc">'+barcodeSVG(hash(no),300,54)+'</div><p class="no2">'+no+'</p>'+
      '<p class="ty">ご来店ありがとうございました<br>また お話しに きてね</p>'+
    '</div></div>';
  }
  var current=null;
  function showResult(rec,opt){
    opt=opt||{};current=rec;
    var R=computeType(rec.o),T=TYPES[R.top],prev=prevOf(rec);
    var tc=T.color==="#FFD016"?"#F5C92A":T.color;
    var scoreHTML=R.ranked.map(function(t){
      var s=R.scores[t];return '<div class="bar"><img src="'+typeIcon(t)+'" alt=""><span>'+TYPES[t].name+'</span><div class="tr"><div class="fl" style="--c:'+(TYPES[t].color==="#FFD016"?"#F5C92A":TYPES[t].color)+'" data-w="'+(s/15*100)+'"></div></div><b>'+s+'</b></div>';
    }).join("");
    var diff="";
    if(prev){
      var pset=prev.o,nw=rec.o.filter(function(c){return pset.indexOf(c)<0}),gone=pset.filter(function(c){return rec.o.indexOf(c)<0}),keep=rec.o.length-nw.length;
      var pt=computeType(prev.o).top,pf=fmt(prev.d);
      diff='<h3 class="sub2">前回('+pf.md+')とくらべると</h3><div class="cm">'+
        '<div><h4>新しく入ったカード</h4>'+(nw.length?'<div class="thumbs">'+thumbs(nw)+'</div>':'<p class="none">ありません</p>')+'</div>'+
        '<div><h4>外れたカード</h4>'+(gone.length?'<div class="thumbs">'+thumbs(gone)+'</div>':'<p class="none">ありません</p>')+'</div></div>'+
        '<p class="note" style="margin-top:12px"><b>'+keep+'枚</b>は同じ。タイプは '+(pt===R.top?'<b>'+TYPES[pt].name+'</b> のまま':'<b>'+TYPES[pt].name+'</b> から <b>'+T.name+'</b> に変わりました')+'</p>';
    }else if(opt.fresh||true){
      diff='<p class="note" style="margin-top:22px">次にあそんだら、また記録して、今日の自分とくらべてみよう。</p>';
    }
    var h='';
    if(opt.fromRecs||opt.shared)h+='<button class="btn ghost sm back" id="bk">◀ もどる</button>';
    if(opt.fresh)h+=opt.saved?'<div class="saved">✓ 記録しました</div>':'<div class="saved" style="background:var(--coral)">記録を保存できませんでした(リンクで残せます)</div>';
    h+=receiptHTML(rec,R,T);
    if(rec.x!=null||rec.m){
      h+='<h3 class="sub2">この日のこと</h3><div class="cm">';
      if(rec.x!=null)h+='<div><h4>いちばん迷って手放したカード</h4><div class="thumbs">'+thumbs([rec.x])+'</div></div>';
      if(rec.m)h+='<div><h4>心に残った一言</h4><div class="bub">'+esc(rec.m)+'</div></div>';
      h+='</div>';
    }
    h+=diff;
    h+='<p class="note" style="margin-top:20px">タイプは、話すともっと変わります。もう一度あそんで、また入れてみてね。</p>';
    h+='<div class="acts"><button class="btn" id="saveImg">画像を保存</button><button class="btn ghost" id="copyLink">リンクをコピー</button>'+(opt.shared?'<button class="btn pink" id="addRec">この記録を追加</button>':'<button class="btn pink" id="newOne">もう一回入れる</button>')+'</div>';
    document.body.style.background=mixHex(T.color==="#FFD016"?"#F5C92A":T.color,.26);
    $("#vRes").innerHTML=h;$("#vRes").className="rs on";$("#vForm").style.display="none";$(".ah").style.display="none";
    history.replaceState(null,"",location.pathname+toHash(rec));
    scrollTo({top:0,behavior:"instant"in window?"instant":"auto"});
    drawRecs();
    setTimeout(function(){
      [].forEach.call(document.querySelectorAll("#bars .fl"),function(f){f.style.width=f.dataset.w+"%"});
    },reduce?0:500);
    var bk=$("#bk");if(bk)bk.onclick=backToForm;
    var nw=$("#newOne");if(nw)nw.onclick=backToForm;
    var ad=$("#addRec");if(ad)ad.onclick=function(){var a=load();if(a.some(function(r){return r.o.join()===rec.o.join()&&r.d===rec.d}))toast("もう記録にあります");else{a.push(rec);save(a);toast("記録に追加しました");drawRecs()}};
    $("#copyLink").onclick=function(){
      var url=location.href;
      (navigator.clipboard?navigator.clipboard.writeText(url):Promise.reject()).then(function(){toast("リンクをコピーしました")},function(){prompt("このリンクをコピーしてね",url)});
    };
    $("#saveImg").onclick=function(){makeImage(rec,R)};
  }
  function backToForm(){
    history.replaceState(null,"",location.pathname);
    document.body.style.background="";
    $("#vRes").className="rs";$("#vForm").style.display="";$(".ah").style.display="";
    picks=[];drop=null;mode="pick";$("#memo").value="";drawSlots();paintGrid();drawDrop();scrollTo(0,0);
  }

  /* ---------- 記録一覧 ---------- */
  function drawRecs(){
    var a=sorted(load()),box=$("#recs"),tl=$("#tl");
    if(!a.length){tl.innerHTML="";box.innerHTML='<div class="empty"><img src="assets/char/char_earth.webp" alt="">まだ記録がありません。<br>あそんだあとに、5枚を入れてみよう。</div>';return}
    tl.innerHTML=a.length>1?'<div class="tl">'+a.map(function(r){var t=computeType(r.o).top,f=fmt(r.d);return '<div class="nd"><img style="height:'+(54*charK(t)).toFixed(0)+'px" src="'+charImg(t)+'" alt="'+TYPES[t].name+'"><span>'+f.md+'</span></div>'}).join("")+'</div>':"";
    var tlE=tl.firstChild;if(tlE)tlE.scrollLeft=tlE.scrollWidth;
    box.innerHTML="";
    a.slice().reverse().forEach(function(r){
      var t=computeType(r.o).top,f=fmt(r.d);
      var d=document.createElement("div");d.style.position="relative";
      d.innerHTML='<button class="rec" data-id="'+r.id+'"><div class="dt">'+f.md+'<small>'+f.y+' ・ '+r.n+'人</small></div><div class="mid"><img class="tp" src="'+typeLogo(t)+'" alt="'+TYPES[t].name+'"><div class="th5">'+thumbs(r.o)+'</div></div></button><button class="del" data-del="'+r.id+'" aria-label="この記録を消す">✕</button>';
      box.appendChild(d);
    });
  }
  $("#recs").addEventListener("click",function(ev){
    var del=ev.target.closest("[data-del]");
    if(del){if(confirm("この記録を消しますか?")){save(load().filter(function(r){return r.id!==del.dataset.del}));drawRecs()}return}
    var b=ev.target.closest(".rec");if(!b)return;
    var r=load().filter(function(x){return x.id===b.dataset.id})[0];if(r)showResult(r,{fromRecs:true});
  });

  /* ---------- シェア画像 ---------- */
  function loadImg(src){return new Promise(function(res){var i=new Image();i.onload=function(){res(i)};i.onerror=function(){res(null)};i.src=src})}
  function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
  function makeImage(rec,R){
    toast("画像をつくっています…");
    var T=TYPES[R.top],W=1080,PX=150,PW=780,CX=W/2,PY=70,FN='"DotGothic","Zen Maru Gothic",sans-serif';
    var no=("000000"+(hash(rec.o.join(",")+rec.d)%1000000)).slice(-6);
    Promise.all([document.fonts?document.fonts.load('34px "DotGothic"','価値観レシート0123'):0,loadImg("assets/logo.png"),loadImg(typeLogo(R.top)),loadImg(charImg(R.top))]
      .concat(rec.o.map(function(ci){return loadImg(cardImg(ci))}))
      .concat(R.ranked.map(function(t){return loadImg(typeIcon(t))}))).then(function(a){
      var logo=a[1],nm=a[2],ch=a[3],cards=a.slice(4,9),icons=a.slice(9);
      function dash(c,y,st){c.save();c.strokeStyle=st||"#aaa";c.lineWidth=4;c.setLineDash([14,10]);c.beginPath();c.moveTo(PX+40,y);c.lineTo(PX+PW-40,y);c.stroke();c.restore()}
      function content(c){
        var y=PY+90;
        c.textAlign="center";
        if(logo){var lw=430,lh=lw*logo.height/logo.width;c.drawImage(logo,CX-lw/2,y,lw,lh);y+=lh+34}
        c.fillStyle="#222";c.font='46px '+FN;c.fillText("価値観レシート",CX,y+30);y+=62;
        c.fillStyle="#666";c.font='28px '+FN;c.fillText(dateJa(rec.d)+"　"+rec.n+"名さま",CX,y+22);y+=42;c.fillText("No."+no,CX,y+22);y+=50;
        dash(c,y);y+=50;
        c.textAlign="center";c.fillStyle="#555";c.font='32px '+FN;c.fillText("あなたのタイプは",CX,y);y+=26;
        if(nm){var nh=124,nw2=nh*nm.width/nm.height;c.drawImage(nm,CX-nw2/2,y,nw2,nh);y+=nh+20}
        if(ch){var chh=420*charK(R.top),cw=chh*ch.width/ch.height;c.drawImage(ch,CX-cw/2,y,cw,chh);y+=chh+30}
        c.font='34px '+FN;var tg=T.tagline,tw2=c.measureText(tg).width+80;c.fillStyle=tagCol(R.top);c.fillRect(CX-tw2/2,y,tw2,70);c.fillStyle="#fff";c.fillText(tg,CX,y+48);y+=70+46;
        c.strokeStyle="#555";c.lineWidth=3;c.beginPath();c.moveTo(PX+40,y);c.lineTo(PX+PW-40,y);c.moveTo(PX+40,y+9);c.lineTo(PX+PW-40,y+9);c.stroke();y+=52;
        c.textAlign="left";c.fillStyle="#777";c.font='26px '+FN;c.fillText("選んだカード",PX+50,y);c.textAlign="right";c.fillText("pt",PX+PW-50,y);y+=22;
        rec.o.forEach(function(ci,i){
          var rh=96;c.textAlign="left";
          c.fillStyle="#888";c.font='28px '+FN;c.fillText(String(i+1),PX+50,y+rh/2+10);
          var im=cards[i];if(im){var tw=56,th=tw*im.height/im.width;c.save();c.shadowColor="rgba(0,0,0,.3)";c.shadowBlur=5;c.shadowOffsetY=2;rr(c,PX+92,y+(rh-th)/2,tw,th,5);c.fillStyle="#fff";c.fill();c.restore();c.save();rr(c,PX+92,y+(rh-th)/2,tw,th,5);c.clip();c.drawImage(im,PX+92,y+(rh-th)/2,tw,th);c.restore()}
          c.fillStyle="#3a3a3a";c.font='36px '+FN;var nmx=PX+176;c.fillText(CARDS[ci][0],nmx,y+44);var nw=c.measureText(CARDS[ci][0]).width;
          c.fillStyle="#8a8a8a";c.font='22px '+FN;var sb=TYPES[CARDS[ci][1]].name+"のカード";c.fillText(sb,nmx,y+76);var sw=c.measureText(sb).width;
          c.save();c.strokeStyle="#aaa";c.lineWidth=3;c.setLineDash([2,8]);c.lineCap="round";c.beginPath();c.moveTo(nmx+Math.max(nw,sw)+20,y+70);c.lineTo(PX+PW-110,y+70);c.stroke();c.restore();
          c.textAlign="right";c.fillStyle="#3a3a3a";c.font='38px '+FN;c.fillText(String(RW[i]),PX+PW-50,y+56);
          y+=rh;
        });
        y+=8;dash(c,y);y+=42;
        c.textAlign="left";c.fillStyle="#777";c.font='26px '+FN;c.fillText("6タイプの ちかさ",PX+50,y);c.textAlign="right";c.fillText("pt",PX+PW-50,y);y+=24;
        R.ranked.forEach(function(t,i){
          var rh=68,s=R.scores[t],col=TYPES[t].color==="#FFD016"?"#F5C92A":TYPES[t].color;
          var ic=icons[i];if(ic){var ih=48,iw=ih*ic.width/ic.height;if(iw>52){iw=52;ih=iw*ic.height/ic.width}c.drawImage(ic,PX+50+(52-iw)/2,y+(rh-ih)/2,iw,ih)}
          c.textAlign="left";c.fillStyle="#3a3a3a";c.font='30px '+FN;c.fillText(TYPES[t].name,PX+116,y+rh/2+11);
          var bx=PX+270,n=24,fill=Math.round(s/15*n);
          for(var k=0;k<n;k++){c.fillStyle=k<fill?col:"#E6E2D8";c.fillRect(bx+k*17,y+rh/2-10,11,20)}
          c.textAlign="right";c.fillStyle="#3a3a3a";c.font='34px '+FN;c.fillText(String(s),PX+PW-50,y+rh/2+12);
          y+=rh;
        });
        dash(c,y);y+=44;
        var s2=hash(no),x=CX-250,bh=96;c.fillStyle="#3a3a3a";
        while(x<CX+246){s2=Math.imul(s2,1664525)+1013904223>>>0;var bw=3+(s2>>>28)%6,gp=3+(s2>>>24)%5;c.fillRect(x,y,bw,bh);x+=bw+gp}
        y+=bh+38;c.textAlign="center";c.fillStyle="#777";c.font='24px '+FN;c.fillText(no.split("").join(" "),CX,y);y+=56;
        c.fillStyle="#555";c.font='28px '+FN;c.fillText("ご来店ありがとうございました",CX,y);y+=44;c.fillText("また お話しに きてね",CX,y);y+=90;
        return y;
      }
      var probe=document.createElement("canvas");probe.width=W;probe.height=4000;var endY=content(probe.getContext("2d"));
      var H=endY+PY;
      var cv=document.createElement("canvas");cv.width=W;cv.height=H;var c=cv.getContext("2d");
      var pg=mixHex(T.color==="#FFD016"?"#F5C92A":T.color,.26);c.fillStyle=pg;c.fillRect(0,0,W,H);
      c.fillStyle=T.color==="#FFD016"?"#F5C92A":T.color;for(var yy=0;yy<H/48+1;yy++)for(var xx=0;xx<24;xx++){c.beginPath();c.arc(xx*48+(yy%2?24:0),yy*48+24,9,0,7);c.globalAlpha=.22;c.fill()}c.globalAlpha=1;
      var tooth=28,th=14;
      c.save();c.shadowColor="rgba(54,14,196,.22)";c.shadowOffsetY=14;c.beginPath();c.moveTo(PX,PY);
      for(var i=0;i<PW/tooth;i++){c.lineTo(PX+i*tooth+tooth/2,PY+th);c.lineTo(PX+(i+1)*tooth,PY)}
      c.lineTo(PX+PW,H-PY);
      for(var i2=PW/tooth;i2>0;i2--){c.lineTo(PX+i2*tooth-tooth/2,H-PY-th);c.lineTo(PX+(i2-1)*tooth,H-PY)}
      c.closePath();c.fillStyle="#FFFEF9";c.fill();c.restore();
      content(c);
      cv.toBlob(function(b){
        var file=new File([b],"kachikantalk-receipt.png",{type:"image/png"});
        if(navigator.canShare&&navigator.canShare({files:[file]})){navigator.share({files:[file],title:"カチカントーク"}).catch(function(){})}
        else{var u=URL.createObjectURL(b),l=document.createElement("a");l.href=u;l.download="kachikantalk-receipt.png";document.body.appendChild(l);l.click();l.remove();setTimeout(function(){URL.revokeObjectURL(u)},4000);toast("画像を保存しました")}
      },"image/png");
    });
  }

  /* ---------- はじめ ---------- */
  drawRecs();
  var hr=fromHash(location.hash);
  if(hr){
    var ex=load().filter(function(r){return r.o.join()===hr.o.join()&&r.d===hr.d})[0];
    showResult(ex||hr,{shared:true});
  }
  addEventListener("hashchange",function(){var h=fromHash(location.hash);if(h&&(!current||current.o.join()!==h.o.join()))showResult(h,{shared:true})});
})();
