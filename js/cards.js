/* v30: FVの下に流れるカードの列で、ランダムに選んだカードをときどき裏返す(PC幅だけ) */
(function(){
  var row=document.getElementById("cards");if(!row)return;
  var wide=window.matchMedia("(min-width:1200px)"),calm=window.matchMedia("(prefers-reduced-motion:reduce)");
  var cards=row.querySelectorAll(".fc"),last=null;
  function tick(){
    if(wide.matches&&!calm.matches&&!document.hidden){
      var vw=window.innerWidth,pick=[];
      for(var i=0;i<cards.length;i++){var r=cards[i].getBoundingClientRect();if(r.right>40&&r.left<vw-40&&!cards[i].classList.contains("turn")&&cards[i]!==last)pick.push(cards[i]);}
      if(pick.length){var c=pick[Math.floor(Math.random()*pick.length)];last=c;c.classList.add("turn");setTimeout(function(){c.classList.remove("turn")},2900);}
    }
    setTimeout(tick,900+Math.random()*1300);
  }
  setTimeout(tick,1200);
})();
