'use strict';
const $=id=>document.getElementById(id), C=$('game'), ctx=C.getContext('2d'), H=620,G=535;
let W=1100;
const bg=new Image(),sprites=new Image(),groomMotion=new Image(),brideMotion=new Image(),giftMotion=new Image();
bg.src='assets/world-atlas.png';sprites.src='assets/couple-sprites.png';
const giftAtlas={img:giftMotion,cols:3,rows:2,frames:[],scale:1};
const atlas={groom:{img:groomMotion,cols:4,rows:2,frames:[],scale:1},bride:{img:brideMotion,cols:4,rows:3,frames:[],scale:1}};
function prepareAtlas(a){
 if(!a.img.naturalWidth)return;
 const scan=document.createElement('canvas');scan.width=a.img.naturalWidth;scan.height=a.img.naturalHeight;
 const g=scan.getContext('2d',{willReadFrequently:true});g.drawImage(a.img,0,0);
 const pixels=g.getImageData(0,0,scan.width,scan.height).data;let maxH=1;
 for(let row=0;row<a.rows;row++)for(let col=0;col<a.cols;col++){
  const x0=Math.round(col*scan.width/a.cols),x1=Math.round((col+1)*scan.width/a.cols);
  const y0=Math.round(row*scan.height/a.rows),y1=Math.round((row+1)*scan.height/a.rows);
  let L=x1,R=x0,T=y1,B=y0;
  for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){if(pixels[(y*scan.width+x)*4+3]>165){L=Math.min(L,x);R=Math.max(R,x);T=Math.min(T,y);B=Math.max(B,y)}}
  if(L>R||T>B){L=x0;R=x1-1;T=y0;B=y1-1}
  L=Math.max(x0,L-2);R=Math.min(x1-1,R+2);T=Math.max(y0,T-2);B=Math.min(y1-1,B+2);
  const f={x:L,y:T,w:R-L+1,h:B-T+1};a.frames.push(f);
  if(row<2)maxH=Math.max(maxH,f.h);
 }
 a.scale=1/maxH;
}
groomMotion.onload=()=>prepareAtlas(atlas.groom);brideMotion.onload=()=>prepareAtlas(atlas.bride);giftMotion.onload=()=>prepareAtlas(giftAtlas);giftMotion.src='assets/wedding-gifts.png';
groomMotion.src='assets/groom-motion.png';brideMotion.src='assets/bride-motion.png';
const state={groom:'',bride:'',level:0,score:0,mode:'home',p:null,camera:0,items:[],hazards:[],particles:[],quiz:0,toastUntil:0,levelStartScore:0,ended:false,elapsed:0,runTime:0,assist:false,jumpBuffer:0,gap:185,stunts:0,transitionAt:0,notice:0,demandIndex:0,activeGift:null,nextGiftAt:0,giftSpeech:'',speechUntil:0,stageDuration:0};
const localized=(en,bn)=>({get name(){return tr(en[0],bn[0])},get short(){return tr(en[1],bn[1])},get speech(){return tr(en[2],bn[2])}});
const wishlist=[];
[
 [['Benarasi sari','Sari','I need a new sari!'],['বেনারসি শাড়ি','শাড়ি','আমার নতুন শাড়ি লাগবে!'],'🥻',false],
 [['Diamond ring','Ring','I want a diamond ring!'],['ডায়মন্ড রিং','আংটি','আমার ডায়মন্ড রিং লাগবে!'],'💍',true],
 [['Makeup set','Makeup','I need a makeup set too!'],['মেকআপ সেট','মেকআপ','আমার মেকআপ সেটও লাগবে!'],'💄',false],
 [['Gold necklace','Necklace','I want a gold necklace!'],['সোনার হার','হার','আমার সোনার হার চাই!'],'📿',true],
 [['Matching shoes','Shoes','Buy me matching shoes!'],['ম্যাচিং জুতা','জুতা','আমাকে ম্যাচিং জুতা কিনে দাও!'],'👠',false],
 [['Handbag','Bag','And a new handbag!'],['হ্যান্ডব্যাগ','ব্যাগ','একটা নতুন হ্যান্ডব্যাগও লাগবে!'],'👜',true]
].forEach(([en,bn,icon,high])=>wishlist.push(Object.assign(localized(en,bn),{icon,high})));
const chapter=(cfg,en,bn)=>Object.defineProperties(cfg,{
 title:{get:()=>tr(en[0],bn[0])},item:{get:()=>tr(en[1],bn[1])},mission:{get:()=>tr(en[2],bn[2])},story:{value:(g,b)=>tr(en[3](g,b),bn[3](g,b))}
});
const chapters=[
 chapter({who:0,background:1,icon:'♥',duration:48,speed:5.1,theme:'baskets',chase:true,demand:true},
 ['Jharu Shopping Chase!','GIFTS','Collect every gift on the bride’s wishlist as you run!',(g,b)=>b+' is chasing '+g+' with a broom! “I need a new sari, diamond ring and makeup!” Run, jump and collect all six gifts. Missed gifts come back so everyone can finish.'],
 ['ঝাড়ু হাতে কনের তাড়া!','উপহার','দৌড়াতে দৌড়াতে কনের সব আবদার পূরণ করুন!',(g,b)=>b+' ঝাড়ু হাতে '+g+'-কে তাড়া করছে! “আমার নতুন শাড়ি, ডায়মন্ড রিং আর মেকআপ লাগবে!” দৌড়ান, লাফ দিন আর ছয়টি উপহার সংগ্রহ করুন। বাদ পড়া উপহার আবার আসবে।']),
 chapter({who:1,background:0,icon:'◉',duration:30,speed:4.8,theme:'baskets'},
 ['Bride’s Ready Time','BANGLES','Gather bangles as you run. Jump over baskets!',(g,b)=>b+' has her new gifts! Mischievous cousins have hidden her bangles. She dashes through the courtyard, looking fabulous!'],
 ['কনের সাজগোজ','চুড়ি','দৌড়াতে দৌড়াতে চুড়ি সংগ্রহ করুন। ঝুড়ি টপকে লাফ দিন!',(g,b)=>b+' সব উপহার পেয়েছে! কিন্তু দুষ্টু কাজিনরা চুড়িগুলো লুকিয়ে রেখেছে। এবার উঠানজুড়ে চুড়ি খোঁজার দৌড়!']),
 chapter({who:0,background:2,icon:'♥',duration:30,speed:5.2,theme:'goats'},
 ['Mishti Mission','SWEETS','Collect sweets for the guests and jump over the goats!',(g,b)=>g+' promised everyone delicious wedding sweets. Naughty goats are determined to steal them. Hurry to the wedding!'],
 ['মিষ্টির অভিযান','মিষ্টি','অতিথিদের জন্য মিষ্টি সংগ্রহ করুন, ছাগল টপকে লাফ দিন!',(g,b)=>g+' সবাইকে বিয়ের মিষ্টি খাওয়ানোর কথা দিয়েছে। দুষ্টু ছাগলগুলো মিষ্টি চুরি করতে চায়। তাড়াতাড়ি বিয়েবাড়ি পৌঁছে যান!']),
 chapter({who:1,background:1,icon:'✿',duration:34,speed:5.15,theme:'traffic'},
 ['Rickshaw Rush','FLOWERS','Hop over the bazaar carts. Collect marigolds automatically.',(g,b)=>'Traffic jam! '+b+' dashes through the colorful bazaar while '+g+' saves her a seat at the wedding.'],
 ['রিকশার জ্যাম','ফুল','বাজারের গাড়ি টপকে লাফ দিন, গাঁদা ফুল সংগ্রহ করুন।',(g,b)=>'ভয়ানক জ্যাম! '+b+' রঙিন বাজারের ভেতর দিয়ে দৌড়াচ্ছে আর '+g+' বিয়ের আসনে জায়গা রেখে দিয়েছে।']),
 chapter({who:0,background:3,quiz:true,target:3},
 ['Gate Money Showdown','ANSWERS','Choose three funny replies to get through the wedding gate.',(g,b)=>b+'’s cousins guard the gate. They demand gate money and a quick test of true love!'],
 ['গেট ধরার লড়াই','উত্তর','বিয়ের গেট পার হতে তিনটি মজার উত্তর বেছে নিন।',(g,b)=>b+'-এর কাজিনরা গেট আটকে রেখেছে। তাদের চাই গেটের টাকা আর ভালোবাসার ছোট্ট পরীক্ষা!']),
 chapter({who:0,background:3,icon:'♥',duration:32,speed:4.8,theme:'gifts',together:true},
 ['Together at Last','HEARTS','Run side by side and jump over wedding presents!',(g,b)=>g+' and '+b+' finally reunite. No more chasing! One last laugh-filled run to the wedding stage.'],
 ['অবশেষে একসঙ্গে','হৃদয়','পাশাপাশি দৌড়ান আর বিয়ের উপহারগুলো টপকে লাফ দিন!',(g,b)=>g+' ও '+b+' অবশেষে একসঙ্গে! আর কোনো তাড়া নয়। হাসতে হাসতে বিয়ের মঞ্চে পৌঁছানোর শেষ দৌড়।'])
];
const START=400;
const cap=(v,a,b)=>Math.max(a,Math.min(b,v));
const timeStr=s=>Math.floor(Math.ceil(Math.max(0,s))/60)+':'+String(Math.ceil(Math.max(0,s))%60).padStart(2,'0');
function resizeGame(){const frame=$('gameFrame');if(!frame.clientWidth||!frame.clientHeight)return;const width=Math.max(430,Math.min(1350,Math.round(H*frame.clientWidth/frame.clientHeight)));if(width!==W){W=width;C.width=W;if(state.p)state.camera=state.p.x-W*(chapters[state.level]?.chase||chapters[state.level]?.together? .42:.32)}}
window.addEventListener('resize',resizeGame);
const quizQuestions=[
 {get q(){return tr('The cousins ask for ৳10,000 gate money. What is the best move?','কাজিনরা গেট ধরার টাকা হিসেবে ১০,০০০ টাকা চায়। কী করবেন?')},get a(){return tr(['Negotiate with a smile and offer sweets.','Run away and start a new life.','Pretend your phone has no network.'],['হেসে দরদাম করি আর মিষ্টি দিই।','পালিয়ে নতুন জীবন শুরু করি।','ফোনে নেটওয়ার্ক নেই বলে ভান করি।'])},correct:0,get reply(){return tr('Deal! A smile and mishti always work.','রাজি! হাসি আর মিষ্টিতে সব কাজ হয়।')}},
 {get q(){return tr('The bride asks, “Do I look beautiful?”','কনে জিজ্ঞেস করে, “আমাকে কি সুন্দর লাগছে?”')},get a(){return tr(['Let me check the weather first.','Absolutely! You look like a queen.','Ask the photographer.'],['আগে আবহাওয়াটা দেখি।','অবশ্যই! তোমাকে রানির মতো লাগছে।','ফটোগ্রাফারকে জিজ্ঞেস করো।'])},correct:1,get reply(){return tr('Bravo! A perfect answer.','সাবাশ! একদম সঠিক উত্তর।')}},
 {get q(){return tr('What is the secret to a happy married life?','সুখী দাম্পত্য জীবনের রহস্য কী?')},get a(){return tr(['Win every argument.','Hide all the biryani.','Teamwork, respect and lots of laughter.'],['সব তর্কে জিতে যাওয়া।','সব বিরিয়ানি লুকিয়ে রাখা।','একসঙ্গে কাজ, সম্মান ও প্রচুর হাসি।'])},correct:2,get reply(){return tr('The gate is open! Welcome to the wedding.','গেট খুলে গেছে! বিয়েতে স্বাগতম।')}}
];
const show=id=>{['home','play','ending'].forEach(x=>$(x).classList.toggle('hidden',x!==id))};
function make(tag,cls,txt){let e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e}
function modal({who=0,kicker,title,description,buttons=[],extra=null}){const m=$('modal');m.replaceChildren();if(who!==null)m.append(make('div','sprite '+(who?'bride':'groom')+' celebration'));if(kicker)m.append(make('p','kicker',kicker));m.append(make('h2','',title));if(description)m.append(make('p','',description));if(extra)m.append(extra);for(const b of buttons){let el=make('button',b.secondary?'secondary':'primary',b.text);el.onclick=b.fn;m.append(el)}$('overlay').classList.remove('hidden');}
function closeModal(){$('overlay').classList.add('hidden')}
function toast(text,seconds=1.6){$('toast').textContent=text;$('toast').classList.add('show');state.toastUntil=performance.now()+seconds*1000}
function renderWishlist(){
 const tracker=$('giftTracker'),l=chapters[state.level];tracker.classList.toggle('hidden',!l.demand);
 $('missionText').parentElement.classList.toggle('wishlist',!!l.demand);
 if(!l.demand){tracker.replaceChildren();return}
 tracker.replaceChildren();
 wishlist.forEach((g,i)=>{
  const tile=make('div','gift-tile'+(i<state.demandIndex?' collected':i===state.demandIndex?' active':''));
  tile.title=g.name+(i<state.demandIndex?tr(' — collected',' — সংগ্রহ হয়েছে'):i===state.demandIndex?tr(' — current demand',' — বর্তমান আবদার'):'');
  tile.setAttribute('aria-label',tile.title);
  const art=make('span','gift-icon');art.style.backgroundPosition=(i%3)*50+'% '+(i<3?0:100)+'%';
  tile.append(art,make('span','gift-name',g.short),make('span','gift-check','✓'));tracker.append(tile)
 });
 $('missionText').textContent=getUI('wishlist');
 updateDialogue();
}
function updateDialogue(){
 const l=chapters[state.level];if(!l)return;
 const want=wishlist[state.demandIndex];
 let dialogue=l.mission, hint=l.quiz?tr('Choose an answer','একটি উত্তর বেছে নিন'):tr('Jump: Space / tap','লাফ: Space / ট্যাপ');
 if(l.demand){
  dialogue=state.bride+': “'+(state.elapsed<state.speechUntil&&state.giftSpeech?state.giftSpeech:want?want.speech:tr('All gifts collected! Let’s get married!','সব উপহার পেয়েছি! চলো বিয়ে করি!'))+'”';
  const g=state.activeGift;
  hint=g?tr(g.high?'Jump to collect '+want.short:'Collect '+want.short,g.high?'লাফ দিয়ে '+want.short+' নিন':want.short+' সংগ্রহ করুন'):want?tr('Next gift is coming…','পরের উপহার আসছে…'):tr('All six gifts collected!','ছয়টি উপহারই সংগ্রহ হয়েছে!');
 }
 if(state.mode==='playing'&&state.hazards.some(h=>!h.resolved&&h.x-state.p.x>30&&h.x-state.p.x<205))hint=tr('Jump over the obstacle!','বাধা টপকে লাফ দিন!');
 if($('dialogueText').textContent!==dialogue)$('dialogueText').textContent=dialogue;
 if($('actionHint').textContent!==hint)$('actionHint').textContent=hint;
}
function spawnGift(retry=false){
 if(state.demandIndex>=wishlist.length)return;
 const gift=wishlist[state.demandIndex],p=state.p;
 const ahead=retry?Math.min(210,W*.44):Math.min(370,W*.49);
 // A retry has a bright, low pickup path and forgiving contact.
 const item={x:p.x+ahead,y:G-((gift.high&&!retry)?177:61),got:false,missed:false,icon:gift.icon,giftIndex:state.demandIndex,retry,high:gift.high&&!retry};
 state.activeGift=item;state.items.push(item);
 state.giftSpeech=gift.speech;state.speechUntil=state.elapsed+(retry?2.1:3.3);
 if(retry){state.gap=110;toast(state.bride+': '+tr('Hey! '+gift.short+' is still missing!','এই যে! '+gift.short+' এখনো বাকি!'),1.9)}
 renderWishlist();
}
function collectDemand(item){
 if(item.got||item.missed||item.giftIndex!==state.demandIndex)return;
 const g=wishlist[item.giftIndex];item.got=true;state.activeGift=null;state.demandIndex++;state.score+=150;
 state.gap=225;burst(item.x,item.y,'#ffd476',22);
 state.giftSpeech=state.demandIndex===wishlist.length?tr('Great! I got everything!','বেশ! সব পেয়েছি!'):tr('That’s it! There’s more!','এই তো! আরও আছে!');sfx('collect');
 state.speechUntil=state.elapsed+2;
 toast(state.groom+': '+tr('Here you go, '+state.bride+'! '+g.name+' collected +150','এই নাও, '+state.bride+'! '+g.name+' সংগ্রহ +১৫০'),2.4);
 state.nextGiftAt=Math.max(state.elapsed+1.1,state.demandIndex*7.2);
 renderWishlist();
}
function updateDemand(){
 const p=state.p;
 if(state.demandIndex>=wishlist.length)return;
 if(!state.activeGift){if(state.elapsed>=state.nextGiftAt)spawnGift();return}
 const i=state.activeGift,dx=i.x-p.x;
 // Ground pickups are generous; raised gifts require an actual jump.
 const pickup=Math.abs(dx)<52&&(i.retry||(!i.high)||Math.abs((p.y-65)-i.y)<65);
 if(pickup){collectDemand(i);return}
 if(dx<-60){i.missed=true;spawnGift(true)}
}
function setup(n,restoreScore=true){
 state.level=n;const l=chapters[n];state.mode='intro';state.elapsed=0;state.quiz=0;state.jumpBuffer=0;state.ended=false;state.transitionAt=0;state.gap=185;state.notice=0;state.demandIndex=0;state.activeGift=null;state.nextGiftAt=0;state.giftSpeech='';state.speechUntil=0;state.stageDuration=l.duration||0;
 if(restoreScore){state.levelStartScore=state.score;state.levelStartTime=state.runTime;state.levelStartStunts=state.stunts}else{state.score=state.levelStartScore;state.runTime=state.levelStartTime;state.stunts=state.levelStartStunts}
 state.p={x:START,y:G,vy:0,ground:true,hit:0,air:0};state.camera=START-W*(l.chase||l.together? .42:.32);state.items=[];state.hazards=[];state.particles=[];
 if(!l.quiz){
  l.length=START+l.duration*60*l.speed;
  if(!l.demand)for(let t=1.4;t<l.duration-1.2;t+=1.48){let x=START+t*60*l.speed;state.items.push({x,y:G-51,got:false,icon:l.icon})}
  for(let t=l.demand?3.8:3.8,i=0;t<l.duration-2.1;t+=l.demand?4.7:3.3+(i%3)*.46,i++){let x=START+t*60*l.speed;state.hazards.push({x,base:x,w:l.theme==='traffic'?75:52,h:l.theme==='traffic'?56:48,type:l.theme,resolved:false,bumped:false})}
 }
 $('chapterNumber').textContent=tr('CHAPTER ','অধ্যায় ')+localNum(n+1)+' / '+localNum(6);$('chapterTitle').textContent=l.title;$('hudAvatar').className='sprite '+(l.who?'bride':'groom');$('hudName').textContent=l.together?state.groom+tr(' & ',' ও ')+state.bride:(l.who?state.bride:state.groom);$('missionText').textContent=l.mission;$('collectLabel').textContent=l.item;$('coupleSmall').textContent=state.groom+' ♥ '+state.bride;$('toast').classList.remove('show');
 $('touch').style.visibility='hidden';$('assistBtn').disabled=!!l.quiz;$('assistBtn').style.visibility=l.quiz?'hidden':'visible';
 $('controlHint').textContent=l.quiz?tr('Choose your replies. All answers lead to the wedding.','উত্তর বেছে নিন। সব উত্তরেই বিয়েতে পৌঁছাবেন।'):getUI('controlHint');
 renderWishlist();updateDialogue();updateHUD();resizeGame();
 if(l.demand)spawnGift();
 const desc=l.story(state.groom,state.bride)+(l.quiz?'':n===0?tr(' You only need to jump. Nothing can end your run.',' শুধু লাফ দিতে হবে। কোনো বাধাই খেলা শেষ করতে পারবে না।'):'');
 modal({who:l.who,kicker:tr('CHAPTER ','অধ্যায় ')+localNum(n+1)+' · '+(l.quiz?tr('QUICK QUIZ','ছোট্ট কুইজ'):localNum(l.duration)+tr(' SEC',' সেকেন্ড')),title:l.title,description:desc,buttons:[{text:l.quiz?tr('Let the bargaining begin!','দরদাম শুরু হোক!'):l.demand?tr('Run, Groom, Run!','দৌড়াও বর, দৌড়াও!'):tr('Start running!','দৌড় শুরু করুন!'),fn:()=>{if(l.quiz)showQuiz();else{state.mode='playing';playMusic();$('touch').style.visibility='visible';closeModal();updateDialogue();toast(l.demand?tr('Collect every gift!','সব উপহার সংগ্রহ করুন!'):tr('Let’s go, ','চলো, ')+(l.who?state.bride:state.groom)+'!',2.5)}}}]});
}
function updateHUD(){const l=chapters[state.level],found=l.quiz?state.quiz:l.demand?state.demandIndex:state.items.filter(i=>i.got).length;
 $('hearts').textContent=l.quiz?tr('QUIZ','কুইজ'):localNum(timeStr(Math.max(0,state.stageDuration-state.elapsed)));$('collect').textContent=l.quiz?localNum(found)+' / '+localNum(3):l.demand?localNum(found)+' / '+localNum(wishlist.length):localNum(found);$('score').textContent=localNum(state.score);$('progress').style.width=(l.quiz?state.quiz/3:cap(state.elapsed/state.stageDuration,0,1))*100+'%';
}
$('nameForm').addEventListener('submit',e=>{e.preventDefault();let g=$('groomName').value.trim(),b=$('brideName').value.trim();if(!g||!b)return;state.groom=g;state.bride=b;state.score=0;state.runTime=0;state.stunts=0;state.mode='intro';try{localStorage.setItem('biyeNames',JSON.stringify([g,b]))}catch{}unlockAudio();stopEffects();playMusic(true);show('play');setup(0)});
try{const names=JSON.parse(localStorage.getItem('biyeNames'));if(Array.isArray(names)){$('groomName').value=names[0]||'';$('brideName').value=names[1]||''};state.assist=localStorage.getItem('biyeAssist')==='on'}catch{}
function syncAssist(){$('assistBtn').textContent=tr('Auto-jump: ','অটো-লাফ: ')+(state.assist?tr('ON','চালু'):tr('OFF','বন্ধ'));$('assistBtn').setAttribute('aria-pressed',String(state.assist))}
function syncSoundUI(){
 const label=getUI(soundEnabled?'soundOn':'soundOff');
 for(const id of ['menuSoundBtn','playSoundBtn','endSoundBtn']){const el=$(id);el.textContent=(soundEnabled?'🔊':'🔇')+(id==='menuSoundBtn'?' '+label:'');el.setAttribute('aria-pressed',String(soundEnabled));el.setAttribute('aria-label',label);el.title=label}
}
function toggleSound(){unlockAudio();setSound(!soundEnabled);syncSoundUI();if(soundEnabled&&['intro','playing','quiz','complete'].includes(state.mode))playMusic()}
applyLanguage();syncAssist();syncSoundUI();
document.querySelectorAll('[data-lang]').forEach(el=>el.addEventListener('click',()=>{chooseLanguage(el.dataset.lang);syncAssist();syncSoundUI()}));
for(const id of ['menuSoundBtn','playSoundBtn','endSoundBtn'])$(id).onclick=toggleSound;
$('assistBtn').onclick=()=>{state.assist=!state.assist;syncAssist();try{localStorage.setItem('biyeAssist',state.assist?'on':'off')}catch{}if(state.mode==='playing')toast(state.assist?tr('Easy mode: auto-jump enabled!','সহজ মোড: অটো-লাফ চালু!'):tr('Manual jumping enabled!','নিজে লাফ দেওয়ার মোড চালু!'),2)};
function returnHome(aborted=false){state.mode='home';stopMusic(true);stopEffects();if(aborted)sfx('over');show('home')}
function resume(){state.mode='playing';playMusic();$('touch').style.visibility='visible';closeModal();updateDialogue()}
function pause(){
 if(state.mode==='playing'){state.mode='paused';stopMusic();stopEffects();state.jumpBuffer=0;$('touch').style.visibility='hidden';modal({who:null,kicker:tr('A LITTLE BREAK','একটু বিরতি'),title:tr('Breathe, lovebirds!','একটু শ্বাস নিন, প্রেমের পাখিরা!'),description:tr('The timer is paused. Your wedding adventure is waiting.','সময় থেমে আছে। বিয়ের অভিযান অপেক্ষায় আছে।'),buttons:[{text:tr('Resume adventure','আবার শুরু করুন'),fn:resume},{text:tr('Restart chapter','অধ্যায় আবার খেলুন'),secondary:true,fn:()=>{playMusic();setup(state.level,false)}},{text:tr('Back to names','নাম লেখার মেনুতে ফিরুন'),secondary:true,fn:()=>returnHome(true)}]})}
 else if(state.mode==='paused')resume()
}
function quizPause(){if(state.mode!=='quiz')return;state.mode='quizPause';stopMusic();stopEffects();modal({who:null,kicker:tr('A LITTLE BREAK','একটু বিরতি'),title:tr('Taking a break?','একটু বিরতি নেবেন?'),buttons:[{text:tr('Resume gate challenge','গেটের চ্যালেঞ্জে ফিরুন'),fn:showQuiz},{text:tr('Back to names','নাম লেখার মেনুতে ফিরুন'),secondary:true,fn:()=>returnHome(true)}]})}
$('pauseBtn').onclick=()=>{if(state.mode==='quiz')quizPause();else pause()};
function showQuiz(){state.mode='quiz';playMusic();const q=quizQuestions[state.quiz];if(!q){complete();return}const wrap=make('div');wrap.append(make('div','quiz-progress',tr('QUESTION ','প্রশ্ন ')+localNum(state.quiz+1)+tr(' OF ',' / ')+localNum(3)));const feedback=make('p','feedback','');let answered=false;q.a.forEach((answer,i)=>{const el=make('button','choice',answer);el.onclick=()=>{if(answered||state.mode!=='quiz')return;answered=true;el.classList.add(i===q.correct?'correct':'wrong');feedback.textContent=i===q.correct?q.reply:tr('Haha! The cousins forgive you. Mishti for everyone!','হাহা! কাজিনরা মাফ করে দিল। সবার জন্য মিষ্টি!');state.score+=i===q.correct?150:75;sfx('collect');state.quiz++;updateHUD();const next=make('button','primary',state.quiz===3?tr('Enter the wedding!','বিয়েতে প্রবেশ করুন!'):tr('Next question','পরের প্রশ্ন'));next.onclick=()=>showQuiz();wrap.append(next)};wrap.append(el)});wrap.append(feedback);modal({who:null,kicker:tr('GATE MONEY CHALLENGE','গেট ধরার চ্যালেঞ্জ'),title:q.q,extra:wrap})}
function complete(){if(state.ended||(chapters[state.level].demand&&state.demandIndex<wishlist.length))return;state.ended=true;state.mode='complete';state.score+=200;$('touch').style.visibility='hidden';updateHUD();const l=chapters[state.level];if(state.level===5){endGame();return} sfx('complete');
 modal({who:l.who,kicker:tr('✿ CHAPTER COMPLETE ✿','✿ অধ্যায় সম্পন্ন ✿'),title:tr(['Wishlist complete! Broom retired!','Looking fabulous!','Sweets delivered!','Traffic survived!','Gate money paid!'],['সব আবদার পূরণ! ঝাড়ু বিশ্রামে!','কী সুন্দর সাজ!','মিষ্টি পৌঁছে গেছে!','জ্যাম জয়!','গেটের টাকা দেওয়া হয়েছে!'])[state.level],description:(l.demand?tr(state.bride+' got all six gifts. “Great! Let’s get married!” ',state.bride+' ছয়টি উপহারই পেয়েছে। “বেশ! এবার চলো বিয়ে করি!” '):tr('One step closer to the big day! ','বিয়ের আরও এক ধাপ কাছে! '))+tr('Love score: ','ভালোবাসার স্কোর: ')+localNum(state.score),buttons:[{text:tr('Continue the adventure','অভিযান চালিয়ে যান'),fn:()=>setup(state.level+1)}]});}

function requestJump(){if(state.mode==='playing'){state.jumpBuffer=15;return true}return false}
function jump(){const p=state.p;p.vy=-16.8;p.ground=false;p.air=0;state.jumpBuffer=0;burst(p.x,G,'#d7aa74',8)}
function hit(h){const p=state.p;if(h.bumped)return;h.bumped=true;h.resolved=true;p.hit=38;sfx('hit');if(p.ground){p.vy=-7.5;p.ground=false;p.air=0};let l=chapters[state.level];if(l.chase){state.gap=97;toast(state.bride+': '+tr('Caught you! Just kidding! 😂','ধরা পড়েছ! মজা করলাম! 😂'),2.0)}else toast(tr(['Oops! Ma won’t be happy!','Oops! Mind the sari!','A little wedding chaos!','Rickshaw mama says “Careful!”','','The wedding gifts are safe!'],['ওহ! মা রাগ করবে!','ও মা! শাড়ি সামলাও!','বিয়েবাড়িতে একটু হইচই!','রিকশা মামা বলছে “সাবধান!”','','বিয়ের উপহারগুলো ঠিক আছে!'])[state.level],1.8);burst(p.x,p.y-55,'#ffb36b',12)}
let last=performance.now(),clock=0;
function update(dt){const l=chapters[state.level],p=state.p;if(!p)return;clock+=dt/60;
 if(state.mode==='playing'){
  let actual=Math.min(dt,Math.max(0,(state.stageDuration-state.elapsed)*60));state.elapsed+=actual/60;state.runTime+=actual/60;dt=actual;
  if(state.assist&&p.ground&&(state.hazards.some(h=>!h.resolved&&h.x-p.x>70&&h.x-p.x<150)||(l.demand&&state.activeGift?.high&&state.activeGift.x-p.x>75&&state.activeGift.x-p.x<150)))state.jumpBuffer=15;
  if(state.jumpBuffer>0&&p.ground)jump();
  state.jumpBuffer=Math.max(0,state.jumpBuffer-dt);
  p.x+=l.speed*dt;p.vy+=.69*dt;p.y+=p.vy*dt;if(!p.ground)p.air+=dt;if(p.y>=G){p.y=G;p.vy=0;p.ground=true;p.air=0;}p.hit=Math.max(0,p.hit-dt);
  if(l.demand)updateDemand();else for(const item of state.items){if(!item.got&&p.x>item.x-35){item.got=true;state.score+=30;sfx('collect');burst(item.x,item.y,'#ffd476',9)}}
  for(const h of state.hazards){if(h.resolved)continue;let distance=h.x-p.x;if(Math.abs(distance)<h.w*.5+19&&p.y>G-h.h+10){hit(h)}else if(distance<-(h.w*.5+22)){h.resolved=true;state.score+=75;state.stunts++;sfx('collect');burst(h.x,G-30,'#ffe3a1',8);toast(tr('✦ Beautiful jump! +75','✦ দারুণ লাফ! +৭৫'),.9)}}
  if(l.chase){const target=l.demand&&state.demandIndex===wishlist.length?105:185;state.gap+=(target-state.gap)*.012*dt;}
  state.camera=p.x-W*(l.chase||l.together? .42:.32);
  updateDialogue();updateHUD();if(state.elapsed>=state.stageDuration-.001){if(l.demand&&state.demandIndex<wishlist.length){state.stageDuration+=4;l.length=START+state.stageDuration*60*l.speed;}else complete();}
 }
 for(let q of state.particles){q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=.13*dt;q.life-=dt}state.particles=state.particles.filter(q=>q.life>0);
 if(performance.now()>state.toastUntil)$('toast').classList.remove('show');
}
function burst(x,y,color,n){for(let i=0;i<n;i++)state.particles.push({x,y,vx:(Math.random()-.5)*8,vy:-Math.random()*6,life:30+Math.random()*24,color,r:2+Math.random()*4})}
function rounded(x,y,w,h,r,fill,stroke){ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.lineWidth=2;ctx.strokeStyle=stroke;ctx.stroke()}}
function ellipse(x,y,rx,ry,fill){ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill()}
function sprite(ctx2,who,pose,x,y,size,flip=false){if(!sprites.complete||!sprites.naturalWidth)return;const sw=sprites.width/4,sh=sprites.height/2;ctx2.save();ctx2.translate(x,y);if(flip)ctx2.scale(-1,1);ctx2.drawImage(sprites,pose*sw,who*sh,sw,sh,-size/2,-size,size,size);ctx2.restore()}
function background(index,camera=0){if(bg.complete&&bg.naturalWidth){const sw=bg.width/2,sh=bg.height/2,sx=(index%2)*sw,sy=Math.floor(index/2)*sh;const tile=H*sw/sh,shift=camera*.65;let start=Math.floor(shift/tile);for(let k=start;k<=start+2;k++){let x=k*tile-shift;ctx.save();if(k%2){ctx.translate(x+tile,0);ctx.scale(-1,1);ctx.drawImage(bg,sx,sy,sw,sh,0,0,tile,H)}else ctx.drawImage(bg,sx,sy,sw,sh,x,0,tile,H);ctx.restore()}}else{ctx.fillStyle='#e7ab77';ctx.fillRect(0,0,W,H)}}
function ground(){ctx.fillStyle='#a66b3d';ctx.globalAlpha=.21;ctx.fillRect(0,G+1,W,12);ctx.globalAlpha=1;ctx.strokeStyle='#f3c386aa';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,G);ctx.lineTo(W,G);ctx.stroke()}
function hazard(h,x){let y=G;ellipse(x,y+2,h.w*.57,7,'#503b2e55');ctx.save();ctx.translate(x,y);let t=h.type;if(t==='pots'){rounded(-25,-46,50,45,16,'#bd653d','#673822');ellipse(0,-45,26,9,'#e29b64');ellipse(0,-46,17,5,'#77412d');ctx.strokeStyle='#f9c587';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-23,-23);ctx.quadraticCurveTo(0,-14,23,-23);ctx.stroke()}
else if(t==='baskets'){rounded(-27,-42,54,43,8,'#b77d3b','#634225');for(let i=-22;i<26;i+=9){ctx.strokeStyle='#eac27a';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(i,-40);ctx.lineTo(i+7,-2);ctx.stroke()}ellipse(0,-42,28,7,'#79512c');ellipse(-10,-45,12,11,'#d66b38');ellipse(8,-47,13,12,'#6ba05d')}
else if(t==='goats'){ellipse(-6,-24,26,18,'#f4e6c7');ellipse(17,-40,14,18,'#fff3d5');ellipse(25,-38,8,8,'#d3ac7f');ctx.strokeStyle='#795f49';ctx.lineWidth=4;ctx.lineCap='round';for(let x of [-24,-7,13]){ctx.beginPath();ctx.moveTo(x,-15);ctx.lineTo(x+2,-1);ctx.stroke()}for(let x of [9,21]){ctx.beginPath();ctx.moveTo(x,-53);ctx.lineTo(x-4,-65);ctx.stroke()}ellipse(22,-45,2.8,3.2,'#312420');ellipse(7,-42,9,5,'#dbcaa8');}
else if(t==='traffic'){rounded(-41,-49,82,35,8,'#bc473c','#733931');rounded(-34,-57,50,20,8,'#f4b74f','#835830');ctx.strokeStyle='#e8c779';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(-34,-18);ctx.lineTo(37,-18);ctx.stroke();for(let x of [-27,28]){ellipse(x,-12,12,12,'#3a3234');ellipse(x,-12,6,6,'#e6b86e')}ellipse(33,-37,7,6,'#fff2af')}
else {rounded(-25,-43,50,43,4,'#b6424c','#783244');ctx.fillStyle='#f0bb69';ctx.fillRect(-5,-43,10,43);ctx.fillRect(-25,-27,50,8);ellipse(-8,-48,13,5,'#f8d377');ellipse(8,-48,13,5,'#f8d377')}
ctx.restore()}
function itemDraw(i,x){const y=i.y+Math.sin(clock*4+i.x)*5;ellipse(x,y,22,22,'#f9be5550');ellipse(x,y,18,18,'#fff3b0');ctx.lineWidth=2;ctx.strokeStyle='#e9a844';ctx.beginPath();ctx.arc(x,y,18,0,Math.PI*2);ctx.stroke();ctx.fillStyle='#aa522e';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 23px system-ui';ctx.fillText(i.icon,x,y+1)}
function drawGift(i,x){
 const y=i.y+Math.sin(clock*4+i.x)*4;
 ellipse(x,y,34,34,'#ffe39a65');ellipse(x,y,28,28,'#fff4ccdb');
 ctx.beginPath();ctx.arc(x,y,29,0,Math.PI*2);ctx.strokeStyle='#f6ae44';ctx.lineWidth=3;ctx.stroke();
 const f=giftAtlas.frames[i.giftIndex];
 if(f&&giftMotion.complete&&giftMotion.naturalWidth){const sc=51/Math.max(f.w,f.h);ctx.drawImage(giftMotion,f.x,f.y,f.w,f.h,x-f.w*sc/2,y-f.h*sc/2,f.w*sc,f.h*sc)}
 else{ctx.fillStyle='#9c5135';ctx.font='bold 31px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(i.icon,x,y)}
 if(i.high){ctx.fillStyle='#f6ae44';ctx.beginPath();ctx.moveTo(x,y-44);ctx.lineTo(x-8,y-34);ctx.lineTo(x+8,y-34);ctx.closePath();ctx.fill()}
}
function exitDraw(x,l){let y=G;ctx.save();ctx.translate(x,y);ellipse(0,0,64,9,'#4b2e2040');rounded(-64,-124,10,124,3,'#a45e36','#763a2a');rounded(54,-124,10,124,3,'#a45e36','#763a2a');rounded(-72,-132,144,24,8,'#af413e','#6c3029');ctx.fillStyle='#fff3c8';ctx.font='bold 14px system-ui';ctx.textAlign='center';ctx.fillText(l===chapters[5]?tr('WEDDING STAGE','বিয়ের মঞ্চ'):tr('NEXT STOP','পরের ধাপ'),0,-115);for(let i=-58;i<=58;i+=15){ellipse(i,-104,8,8,i%2===0?'#ed9d38':'#ffcc65')}ctx.restore()}
function motionSprite(who,action,p,x,y,size,opts={}){
 const a=who?atlas.bride:atlas.groom, runFrame=Math.floor(state.elapsed*11+(opts.offset||0))%4;
 let row=0,col=runFrame;
 if(action==='jump'){row=1;col=p.air<3?0:p.vy<-5?1:p.vy<9?2:3}
 if(action==='broom'){row=2;col=runFrame}
 if(action==='idle'||!a.frames.length||(row===2&&a.rows<3)){sprite(ctx,who,action==='idle'?0:action==='jump'?2:1,x,y,size);return}
 const f=a.frames[row*a.cols+col];if(!f){sprite(ctx,who,action==='jump'?2:1,x,y,size);return}
 const sc=size*a.scale, dw=f.w*sc,dh=f.h*sc;
 ctx.save();ctx.translate(x,y);
 if(opts.stumble&&p.hit>0)ctx.rotate(Math.sin(p.hit*.19)*.09);
 ctx.drawImage(a.img,f.x,f.y,f.w,f.h,-dw*.5,-dh,dw,dh);ctx.restore();
}

function draw(){const l=chapters[state.level];if(!l||!state.p)return;background(l.background,state.camera);ground();const p=state.p;
 if(!l.quiz){
  for(let h of state.hazards){let x=h.x-state.camera;if(x>-100&&x<W+100){hazard(h,x);}}
  for(let item of state.items){let x=item.x-state.camera;if(!item.got&&!item.missed&&x>-75&&x<W+75){if(l.demand)drawGift(item,x);else itemDraw(item,x)}}
  const gate=l.length-state.camera;if(gate>-150&&gate<W+150)exitDraw(gate,l);
  const x=p.x-state.camera,running=state.mode==='playing'||state.mode==='paused';ellipse(x,G+2,32,7,'#3f282052');
  if(l.chase){const bx=x-Math.min(state.gap,W*.26),by=G+(p.ground?0:(p.y-G)*.34);ellipse(bx,G+2,31,7,'#3f282050');const satisfied=l.demand&&state.demandIndex===wishlist.length;motionSprite(1,running?(satisfied?'run':'broom'):'idle',p,bx,by,148,{offset:2});}
  if(l.together){let bx=x-100;ellipse(bx,G+2,30,7,'#3f282050');motionSprite(1,running?(p.ground?'run':'jump'):'idle',p,bx,p.y,148,{offset:2})}
  motionSprite(l.who,running?(p.ground?'run':'jump'):'idle',p,x,p.y,155,{stumble:true});
  if(p.hit>0&&running){ctx.fillStyle='#ffda72';ctx.font='24px system-ui';ctx.textAlign='center';ctx.fillText('✦ ✦ ✦',x,p.y-166)}
 }else{sprite(ctx,0,0,W*.27,G,205);sprite(ctx,1,0,W*.77,G,205,true)}
 for(const q of state.particles){ctx.globalAlpha=cap(q.life/25,0,1);ellipse(q.x-state.camera,q.y,q.r,q.r,q.color)}ctx.globalAlpha=1;
}
window.addEventListener('keydown',e=>{if($('play').classList.contains('hidden'))return;if(e.key==='Escape'){e.preventDefault();if(state.mode==='quiz')quizPause();else pause();return}if(['ArrowUp','w','W',' '].includes(e.key)&&state.mode==='playing'){e.preventDefault();if(!e.repeat)requestJump()}});
window.addEventListener('blur',()=>{if(state.mode==='playing')pause();else if(state.mode==='quiz')quizPause();else stopMusic()});
window.addEventListener('focus',()=>{if(['intro','complete'].includes(state.mode))playMusic()});
$('jumpBtn').addEventListener('pointerdown',e=>{e.preventDefault();requestJump()});
$('jumpBtn').addEventListener('click',e=>{if(e.detail===0)requestJump()});
C.addEventListener('pointerdown',e=>{e.preventDefault();requestJump()});
function loop(now){const dt=Math.min(4,(now-last)/16.666);last=now;if(!$('play').classList.contains('hidden')){update(dt);draw()}if(state.mode==='ending')celebrate(dt);requestAnimationFrame(loop)}requestAnimationFrame(loop);
const CE=$('celebration'),cc=CE.getContext('2d');let fireworks=[],petals=[],endClock=0;
function endGame(){state.mode='ending';stopMusic(true);stopEffects();sfx('over');show('ending');$('endQuests').textContent=localNum(6)+' / '+localNum(6);$('endNames').textContent=state.groom+tr(' & ',' ও ')+state.bride;$('endScore').textContent=localNum(state.score);$('endMessage').textContent=tr(state.groom+' and '+state.bride+' completed the broom shopping chase, collected every gift, survived traffic and won the gate money challenge. Now all that’s left is a lifetime of laughter, sweets and love.',state.groom+' ও '+state.bride+' ঝাড়ুর তাড়া, সব উপহার, রিকশার জ্যাম আর গেটের চ্যালেঞ্জ জয় করেছে। এবার সারাজীবন হাসি, মিষ্টি আর ভালোবাসা!');endClock=0;fireworks=[];petals=[];for(let i=0;i<100;i++)petals.push({x:Math.random()*CE.width,y:Math.random()*CE.height,vy:.5+Math.random()*2,vx:(Math.random()-.5)*1.2,r:4+Math.random()*5,c:['#f9c562','#ffc4bb','#fff0bd','#e45360'][i%4],angle:Math.random()*6.28})}
function fire(){let x=120+Math.random()*860,y=70+Math.random()*210,color=['#ffdf91','#ffc0bf','#ff8e8e','#ffe4d2','#f4c29c'][Math.floor(Math.random()*5)];for(let i=0;i<65;i++){let a=i/65*Math.PI*2,sp=1+Math.random()*4;fireworks.push({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,life:70+Math.random()*35,color})}}
function celebrate(dt){endClock+=dt;cc.clearRect(0,0,CE.width,CE.height);if(Math.floor(endClock/45)!==Math.floor((endClock-dt)/45))fire();for(let p of petals){p.y+=p.vy*dt;p.x+=p.vx*dt;p.angle+=.03*dt;if(p.y>CE.height+10){p.y=-10;p.x=Math.random()*CE.width}cc.save();cc.translate(p.x,p.y);cc.rotate(p.angle);cc.fillStyle=p.c;cc.beginPath();cc.ellipse(0,0,p.r,p.r*.45,0,0,Math.PI*2);cc.fill();cc.restore()}for(let p of fireworks){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=.035*dt;p.life-=dt;cc.globalAlpha=cap(p.life/35,0,1);cc.fillStyle=p.color;cc.shadowBlur=8;cc.shadowColor=p.color;cc.beginPath();cc.arc(p.x,p.y,2.4,0,Math.PI*2);cc.fill()}cc.globalAlpha=1;cc.shadowBlur=0;fireworks=fireworks.filter(p=>p.life>0)}
$('replayBtn').onclick=()=>{state.score=0;state.runTime=0;state.stunts=0;returnHome()};
$('saveCard').onclick=()=>{const c=document.createElement('canvas');c.width=1200;c.height=800;const x=c.getContext('2d');if(bg.complete&&bg.naturalWidth)x.drawImage(bg,bg.width/2,bg.height/2,bg.width/2,bg.height/2,0,0,1200,800);else{x.fillStyle='#713a36';x.fillRect(0,0,1200,800)}const gradient=x.createLinearGradient(0,0,0,800);gradient.addColorStop(0,'#341426d9');gradient.addColorStop(.55,'#4e263444');gradient.addColorStop(1,'#321323e8');x.fillStyle=gradient;x.fillRect(0,0,1200,800);x.strokeStyle='#f5cb87';x.lineWidth=4;x.strokeRect(30,30,1140,740);x.textAlign='center';x.fillStyle='#ffe1a3';const family=tr('Georgia','Noto Sans Bengali, Nirmala UI, system-ui');x.font='bold 26px '+family;x.fillText(tr('✿  HAPPY WEDDING  ✿','✿  শুভ বিবাহ  ✿'),600,90);x.font='bold 63px '+family;let name=state.groom+tr(' & ',' ও ')+state.bride;for(let size=63;size>20&&x.measureText(name).width>1080;size-=2)x.font='bold '+size+'px '+family;x.fillText(name,600,165);x.font='32px '+family;x.fillText(getUI('forever'),600,217);sprite(x,0,3,425,653,410);sprite(x,1,3,775,653,410);x.font='31px '+family;x.fillText(tr('♥  Wedding Quest Complete  ♥','♥  বিয়ের অভিযান সম্পন্ন  ♥'),600,703);x.font='19px '+family;x.fillText(tr('Love score: ','ভালোবাসার স্কোর: ')+localNum(state.score)+tr('   •   6 adventures, one beautiful beginning.','   •   ৬টি অভিযান, একটি সুন্দর সূচনা।'),600,741);const a=document.createElement('a');a.download='Biye-Bari-Wedding-Card.png';a.href=c.toDataURL('image/png');a.click()};
