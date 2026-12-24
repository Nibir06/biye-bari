'use strict';
const soundFiles={
 background:['background-loop.mp3',.34,true],
 collect:['point-collect.mp3',.65,false],
 hit:['hit.mp3',.58,false],
 complete:['level-complete.mp3',.73,false],
 over:['game-over.mp3',.73,false]
};
let soundEnabled=true;
try{soundEnabled=localStorage.getItem('biyeSound')!=='off'}catch{}
let soundReady=false;
const soundTracks={};
for(const [key,[file,volume,loop]] of Object.entries(soundFiles)){
 const a=new Audio('assets/audio/'+file);a.loop=loop;a.volume=volume;a.preload=key==='background'?'metadata':'auto';soundTracks[key]=a;
}
function safePlay(track){if(!track||!soundEnabled||!soundReady)return;try{const promise=track.play();if(promise?.catch)promise.catch(()=>{})}catch{}}
function unlockAudio(){soundReady=true}
function playMusic(reset=false){const a=soundTracks.background;if(reset){try{a.currentTime=0}catch{}}if(a.paused)safePlay(a)}
function stopMusic(reset=false){const a=soundTracks.background;a.pause();if(reset){try{a.currentTime=0}catch{}}}
function sfx(key){const a=soundTracks[key];if(!a||!soundReady||!soundEnabled)return;try{a.currentTime=0}catch{}safePlay(a)}
function stopEffects(){for(const [k,a] of Object.entries(soundTracks)){if(k==='background')continue;a.pause();try{a.currentTime=0}catch{}}}
function setSound(on){soundEnabled=!!on;try{localStorage.setItem('biyeSound',soundEnabled?'on':'off')}catch{}if(!soundEnabled){stopMusic();stopEffects()}}
