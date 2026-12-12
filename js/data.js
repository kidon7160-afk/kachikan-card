/* カチカントーク データ(アプリと同じ内容) */
/* desc=診断結果(あなたは〜) / intro=6タイプのなかまのキャラ紹介 */
var TYPES = {
  onri:   {name:"オンリ",   tagline:"自分らしさ・希少性タイプ", category:"自分らしさ・希少性", color:"#FFD016", bg:"#FFF7DD",
           desc:"あなたは「自分だけの特別」を大事にするオンリタイプ。1点ものや個性が光るものに惹かれ、人と同じであることよりも自分らしさを選ぶ理由にします。",
           intro:"オンリは「自分だけの特別」を大事にする星人。1点ものや個性が光るものに惹かれ、人と同じであることよりも自分らしさを選ぶ理由にしています。"},
  earth:  {name:"アース",   tagline:"社会的価値タイプ",         category:"社会的価値",         color:"#04BF77", bg:"#E3FAF0",
           desc:"あなたは社会とのつながりを大事にするアースタイプ。環境にやさしいことや地域への貢献、労働環境への配慮など、その先にある社会への影響を選ぶ理由にします。",
           intro:"アースは社会とのつながりを大事にする星人。環境にやさしいことや地域への貢献、労働環境への配慮など、その先にある社会への影響を、選ぶ理由にしています。"},
  logica: {name:"ロジカ",   tagline:"実用性・機能性タイプ",     category:"実用性・機能性",     color:"#E466A8", bg:"#FBE6F1",
           desc:"あなたは使いやすさを大事にするロジカタイプ。耐久性や機能性、安さなど「ちゃんと機能するか」を基準に、頭の中を整理しながら選びます。",
           intro:"ロジカは使いやすさを大事にする星人。耐久性や機能性、安さなど「ちゃんと機能するか」を基準に、頭の中を整理しながら選びます。"},
  chroni: {name:"クロニ",   tagline:"ストーリー・背景タイプ",   category:"背景・ストーリー",   color:"#EB786F", bg:"#FDEAE7",
           desc:"あなたは背景にある物語を大事にするクロニタイプ。誰が、どうやって、どんな想いで作ったかを知ることが、選ぶ理由そのものになります。",
           intro:"クロニは背景にある物語を大事にする星人。誰が、どうやって、どんな想いで作ったかを知ることが、選ぶ理由そのものになっています。"},
  link:   {name:"リンク",   tagline:"関係性・信頼タイプ",       category:"関係性・信頼",       color:"#34BCDE", bg:"#E4F6FA",
           desc:"あなたは人とのつながりを大事にするリンクタイプ。評判や信頼など「誰から買うか」が選ぶ理由になります。",
           intro:"リンクは人とのつながりを大事にする星人。評判や信頼など「誰から買うか」を、選ぶ理由にしています。"},
  move:   {name:"ムーブ",   tagline:"感情・体験タイプ",         category:"感情・体験",         color:"#A179E9", bg:"#F0E9FC",
           desc:"あなたは心が動く瞬間を大事にするムーブタイプ。ワクワクや冒険心、選ぶ時間そのものを楽しみながら、感情の動きを選ぶ理由にします。",
           intro:"ムーブは心が動く瞬間を大事にする星人。ワクワクや冒険心、選ぶ時間そのものを楽しみながら、感情の動きを選ぶ理由にしています。"},
};
var CARDS = [ /* カード版(39枚)と同じ内容・名前 */
  ["どうやって作られたか","chroni"],
  ["どこで作られたか","chroni"],
  ["歴史","chroni"],
  ["素材","chroni"],
  ["込められた思い","chroni"],
  ["つながり","link"],
  ["応援したい","link"],
  ["信頼","link"],
  ["評判","link"],
  ["ブランド","link"],
  ["耐久性","logica"],
  ["機能性","logica"],
  ["実用性","logica"],
  ["汎用性","logica"],
  ["資産価値","logica"],
  ["持ち運びやすさ","logica"],
  ["すぐ手に入る","logica"],
  ["安さ","logica"],
  ["シンプルさ","logica"],
  ["量","logica"],
  ["期間限定","onri"],
  ["場所限定","onri"],
  ["希少性","onri"],
  ["一点もの","onri"],
  ["自分らしさ","onri"],
  ["個性","onri"],
  ["カスタム性","onri"],
  ["あこがれ","move"],
  ["ワクワク","move"],
  ["冒険","move"],
  ["体験","move"],
  ["思い出","move"],
  ["選ぶ時間","move"],
  ["見た目","move"],
  ["愛着","move"],
  ["流行","move"],
  ["環境にやさしい","earth"],
  ["ちいきへの貢献","earth"],
  ["フェアトレード","earth"]
];

var TYPE_ORDER=["onri","earth","logica","chroni","link","move"];
var RW=[5,4,3,2,1];
var CARD_DIR="assets/card/";
function cardImg(i){return CARD_DIR+"c"+(i<10?"0":"")+i+".webp?v=29"}
/* キャラの大きさの比(参考イラストの高さから。ムーブがいちばん大きい) */
var CHAR_S={onri:1,earth:.726,logica:1.007,chroni:.70,link:.666,move:1.11};
function charK(t){return Math.pow(CHAR_S[t]/1.11,.8)}
function charImg(t){return "assets/char/char_"+t+".webp"}
function typeLogo(t){return "assets/char/logo_"+t+".webp"}
function typeIcon(t){return "assets/char/icon_"+t+".webp"}
/* 5枚(順位順のカード番号)からタイプを出す。アプリと同じ計算 */
function computeType(order){
  var scores={onri:0,earth:0,logica:0,chroni:0,link:0,move:0};
  order.forEach(function(ci,r){scores[CARDS[ci][1]]+=RW[r]});
  function best(t){var b=99;order.forEach(function(ci,r){if(CARDS[ci][1]===t&&r<b)b=r});return b}
  var ranked=TYPE_ORDER.slice().sort(function(a,b){return scores[b]-scores[a]||best(a)-best(b)});
  return {scores:scores,ranked:ranked,top:ranked[0]};
}
