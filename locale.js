'use strict';
let language='en';
try{language=localStorage.getItem('biyeLanguage')==='bn'?'bn':'en'}catch{}
const tr=(en,bn)=>language==='bn'?bn:en;
const localNum=value=>language==='bn'?String(value).replace(/[0-9]/g,d=>'০১২৩৪৫৬৭৮৯'[Number(d)]):String(value);
const uiText={
 greeting:['HAPPY WEDDING ♥','শুভ বিবাহ ♥'], tagline:['A DESHI WEDDING ADVENTURE','একটি দেশি বিয়ের অ্যাডভেঞ্চার'],
 brandFirst:['Biye','বিয়ে'],brandSecond:['Bari','বাড়ি'],subtitle:['THE WEDDING QUEST','বিয়ের অভিযান'],
 lead:['One wedding. One broom. Six demands. A whole lot of craziness!','একটা বিয়ে, একটা ঝাড়ু, ছয়টা আবদার আর একরাশ পাগলামি!'],
 groomLabel:["Groom’s name",'বরের নাম'],brideLabel:["Bride’s name",'কনের নাম'],
 groomPlaceholder:["Enter groom’s name",'বরের নাম লিখুন'],bridePlaceholder:["Enter bride’s name",'কনের নাম লিখুন'],
 begin:['Begin our love story ♥','আমাদের ভালোবাসার গল্প শুরু করি ♥'],
 duration:['✦ 3–4 minute adventure','✦ ৩–৪ মিনিটের অভিযান'],controls:['🎮 One-button play','🎮 একটি বোতামেই খেলা'],
 privacy:['Your names stay in your browser.','আপনাদের নাম শুধু এই ব্রাউজারেই থাকবে।'],
 language:['Game language','খেলার ভাষা'],pause:['Pause game','খেলা বিরতি দিন'],playing:['PLAYING AS','খেলছেন'],
 timeLeft:['TIME LEFT','বাকি সময়'],collect:['COLLECT','সংগ্রহ'],score:['LOVE SCORE','ভালোবাসার স্কোর'],
 wishlist:['Bride’s gift wishlist','কনের উপহারের তালিকা'],canvas:['Wedding adventure game','বিয়ের অ্যাডভেঞ্চার গেম'],
 autoRun:['AUTO-RUN','স্বয়ংক্রিয় দৌড়'],tapJump:['Tap the screen or press Space','স্ক্রিনে ট্যাপ করুন অথবা Space চাপুন'],
 jump:['JUMP','লাফ দিন'],jumpControl:['Space / tap','Space / ট্যাপ'],
 controlHint:['Auto-run · Jump: Space / ↑ / W or tap · Pause: Esc','স্বয়ংক্রিয় দৌড় · লাফ: Space / ↑ / W বা ট্যাপ · বিরতি: Esc'],
 dialogue:['Dialogue','সংলাপ'],action:['Action hint','করণীয়'],soundOn:['Sound: ON','সাউন্ড: চালু'],soundOff:['Sound: OFF','সাউন্ড: বন্ধ'],
 missionComplete:['MISSION COMPLETE · HAPPY WEDDING','অভিযান সম্পন্ন · শুভ বিবাহ'],
 forever:['Together, forever.','চিরকাল একসঙ্গে।'],quests:['QUESTS','অভিযান'],
 ending:['ENDING','সমাপ্তি'],trueLove:['True Love ♥','সত্যিকারের ভালোবাসা ♥'],
 saveCard:['Save wedding card','বিয়ের কার্ড সেভ করুন'],playAgain:['Play again','আবার খেলুন'],
 endCaption:['The end of the game. The beginning of forever.','খেলার শেষ, চিরদিনের ভালোবাসার শুরু।'],
};
function getUI(k){const v=uiText[k];return v?tr(v[0],v[1]):k}
function applyLanguage(){
 document.documentElement.lang=language;document.title=tr('Biye Bari — The Wedding Quest','বিয়ে বাড়ি — বিয়ের অভিযান');
 document.querySelectorAll('[data-i18n]').forEach(el=>el.textContent=getUI(el.dataset.i18n));
 document.querySelectorAll('[data-i18n-placeholder]').forEach(el=>el.placeholder=getUI(el.dataset.i18nPlaceholder));
 document.querySelectorAll('[data-i18n-aria]').forEach(el=>el.setAttribute('aria-label',getUI(el.dataset.i18nAria)));
 document.querySelectorAll('[data-lang]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.lang===language)));
}
function chooseLanguage(code){language=code==='bn'?'bn':'en';try{localStorage.setItem('biyeLanguage',language)}catch{}applyLanguage()}
