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
    var fd=fmt(rec.d);
    h+='<div class="rcard" style="--tb:'+T.bg+'"><div class="rays"></div>'+
      stk("st-star","--w:46px;left:6%;top:70px;--r:-10deg;--t:4s")+stk("st-burst","--w:52px;right:6%;top:46px;--t:16s")+stk("st-spark","--w:24px;right:14%;top:210px;--t:3.6s")+stk("st-bolt","--w:30px;left:12%;top:230px;--r:12deg")+ill("coin","--w:40px;left:3%;top:120px;--r:-14deg;--t:5s")+ill("cart","--w:60px;right:3%;top:250px;--r:8deg;--t:6s;--dl:-1s")+
      '<span class="kicker">'+fd.y+'.'+fd.md.replace("/",".")+' ・ '+rec.n+'人であそんだ</span><div style="height:2px"></div>'+
      '<div style="position:relative;font-size:15px;color:var(--ink);margin-top:10px">あなたのタイプは</div>'+
      '<img class="nm" src="'+typeLogo(R.top)+'" alt="'+T.name+'"><br>'+
      '<img class="big" style="--k:'+charK(R.top).toFixed(3)+'" src="'+charImg(R.top)+'" alt="'+T.name+'のキャラクター">'+
      '<div class="tgl" style="background:'+(R.top==="onri"?"#B87F00":T.color)+'">'+T.tagline+'</div>'+
      '<p class="ds">'+T.desc+'</p></div>';
    h+='<h3 class="sub2">えらんだ5枚</h3><div class="fanr" id="fanr">'+rec.o.map(function(ci,i){return '<div class="fc" style="--i:'+i+';--k:'+Math.abs(i-2)*Math.abs(i-2)*.5+';z-index:'+(i+1)+'"><b>'+(i+1)+'</b><img src="'+cardImg(ci)+'" alt="'+(i+1)+'ばん目 '+CARDS[ci][0]+'"></div>'}).join("")+'</div>';
    h+='<h3 class="sub2">6タイプの ちかさ</h3><div class="bars" id="bars">'+scoreHTML+'</div>';
    if(rec.x!=null||rec.m){
      h+='<h3 class="sub2">この日のこと</h3><div class="cm">';
      if(rec.x!=null)h+='<div><h4>いちばん迷って手放したカード</h4><div class="thumbs">'+thumbs([rec.x])+'</div></div>';
      if(rec.m)h+='<div><h4>心に残った一言</h4><div class="bub">'+esc(rec.m)+'</div></div>';
      h+='</div>';
    }
    h+=diff;
    h+='<p class="note" style="margin-top:20px">タイプは、話すともっと変わります。もう一度あそんで、また入れてみてね。</p>';
    h+='<div class="acts"><button class="btn" id="saveImg">画像を保存</button><button class="btn ghost" id="copyLink">リンクをコピー</button>'+(opt.shared?'<button class="btn pink" id="addRec">この記録を追加</button>':'<button class="btn pink" id="newOne">もう一回入れる</button>')+'</div>';
    $("#vRes").innerHTML=h;$("#vRes").className="rs on";$("#vForm").style.display="none";$(".ah").style.display="none";
    history.replaceState(null,"",location.pathname+toHash(rec));
    scrollTo({top:0,behavior:"instant"in window?"instant":"auto"});
    drawRecs();
    setTimeout(function(){
      [].forEach.call(document.querySelectorAll("#bars .fl"),function(f){f.style.width=f.dataset.w+"%"});
      $("#fanr").classList.add("in");
    },reduce?0:500);
    setTimeout(function(){burst(innerWidth/2,200,14)},reduce?0:900);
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
    var T=TYPES[R.top],W=1080,H=1440;
    Promise.all([document.fonts?document.fonts.load('900 40px "Zen Maru Gothic"'):0,loadImg("assets/logo.png"),loadImg(typeLogo(R.top)),loadImg(charImg(R.top))].concat(rec.o.map(function(ci){return loadImg(cardImg(ci))}))).then(function(a){
      var logo=a[1],nm=a[2],ch=a[3],cards=a.slice(4);
      var cv=document.createElement("canvas");cv.width=W;cv.height=H;var c=cv.getContext("2d");
      c.fillStyle="#F0CBD0";c.fillRect(0,0,W,H);
      c.fillStyle="#E466A8";for(var y=0;y<9;y++)for(var x=0;x<24;x++){c.beginPath();c.arc(x*48+(y%2?24:0),y*48+24,9,0,7);c.globalAlpha=.4*(1-y/9);c.fill()}c.globalAlpha=1;
      if(logo){var lw=600,lh=lw*logo.height/logo.width;c.drawImage(logo,(W-lw)/2,50,lw,lh)}
      var py=330;c.save();c.shadowColor="rgba(54,14,196,.25)";c.shadowOffsetY=14;rr(c,50,py,980,1010,64);c.fillStyle=T.bg;c.fill();c.restore();
      rr(c,50,py,980,1010,64);c.lineWidth=8;c.strokeStyle="#360EC4";c.stroke();
      c.textAlign="center";c.fillStyle="#2A0AA0";c.font='900 40px "Zen Maru Gothic",sans-serif';c.fillText("あなたのタイプは",W/2,py+84);
      if(nm){var nh=112,nw=nh*nm.width/nm.height;c.drawImage(nm,(W-nw)/2,py+110,nw,nh)}
      if(ch){var chh=340*charK(R.top),cw=chh*ch.width/ch.height;c.drawImage(ch,(W-cw)/2,py+240+(340-chh),cw,chh)}
      var tg=T.tagline,tw;c.font='900 38px "Zen Maru Gothic",sans-serif';tw=c.measureText(tg).width+70;
      rr(c,(W-tw)/2,py+592,tw,64,32);c.fillStyle=R.top==="onri"?"#B87F00":(T.color);c.fill();c.fillStyle="#fff";c.fillText(tg,W/2,py+636);
      var cw2=170,ch2=240,gap=22,x0=(W-(cw2*5+gap*4))/2;
      cards.forEach(function(im,i){
        var x=x0+i*(cw2+gap),y=py+676+Math.abs(i-2)*10;
        c.save();c.translate(x+cw2/2,y+ch2/2);c.rotate((i-2)*.06);
        c.shadowColor="rgba(0,0,0,.25)";c.shadowBlur=14;c.shadowOffsetY=6;
        rr(c,-cw2/2,-ch2/2,cw2,ch2,14);c.fillStyle="#fff";c.fill();c.shadowColor="transparent";
        if(im){c.save();rr(c,-cw2/2,-ch2/2,cw2,ch2,14);c.clip();c.drawImage(im,-cw2/2,-ch2/2,cw2,ch2);c.restore()}
        c.restore();
        c.beginPath();c.arc(x+10,y+4,24,0,7);c.fillStyle="#E466A8";c.fill();c.lineWidth=4;c.strokeStyle="#fff";c.stroke();
        c.fillStyle="#fff";c.font='900 26px "Zen Maru Gothic",sans-serif';c.fillText(String(i+1),x+10,y+13);
      });
      c.fillStyle="#2A0AA0";c.font='900 34px "Zen Maru Gothic",sans-serif';c.fillText(rec.d.replace(/-/g,".")+" ・ "+rec.n+"人であそんだ",W/2,py+982);
      c.font='900 30px "Zen Maru Gothic",sans-serif';c.fillStyle="#360EC4";c.fillText("カチカントーク タイワシタイワ",W/2,H-34);
      cv.toBlob(function(b){
        var file=new File([b],"kachikantalk-type.png",{type:"image/png"});
        if(navigator.canShare&&navigator.canShare({files:[file]})){navigator.share({files:[file],title:"カチカントーク"}).catch(function(){})}
        else{var u=URL.createObjectURL(b),l=document.createElement("a");l.href=u;l.download="kachikantalk-type.png";document.body.appendChild(l);l.click();l.remove();setTimeout(function(){URL.revokeObjectURL(u)},4000);toast("画像を保存しました")}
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
