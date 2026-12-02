"use strict";
const DURATION=30, FINISH_TAPS=100;
const el=id=>document.getElementById(id);
const rabbit={taps:0,racer:el("rabbitRacer"),score:el("rabbitTaps"),button:el("rabbitTap")};
const tortoise={taps:0,racer:el("tortoiseRacer"),score:el("tortoiseTaps"),button:el("tortoiseTap")};
let running=false,startTime=0,rafId=null,musicOn=true,audioCtx=null,musicTimer=null,noteIndex=0;
const melody=[261.63,329.63,392,523.25,392,440,392,329.63,293.66,349.23,440,587.33,523.25,440,392,329.63];

function ensureAudio(){if(!audioCtx) audioCtx=new (window.AudioContext||window.webkitAudioContext)(); if(audioCtx.state==="suspended") audioCtx.resume()}
function playTone(freq,duration=.13,type="triangle",volume=.055){if(!musicOn)return;ensureAudio();const now=audioCtx.currentTime,osc=audioCtx.createOscillator(),gain=audioCtx.createGain();osc.type=type;osc.frequency.value=freq;gain.gain.setValueAtTime(volume,now);gain.gain.exponentialRampToValueAtTime(.001,now+duration);osc.connect(gain).connect(audioCtx.destination);osc.start(now);osc.stop(now+duration)}
function startMusic(){stopMusic();if(!musicOn)return;const tick=()=>{playTone(melody[noteIndex++%melody.length],.16,"triangle",.045);musicTimer=setTimeout(tick,180)};tick()}
function stopMusic(){clearTimeout(musicTimer);musicTimer=null}
function position(player){player.racer.style.left=`${4+Math.min(player.taps/FINISH_TAPS,1)*88}%`;player.score.textContent=`${player.taps} taps`}
function tap(player){if(!running)return;player.taps++;position(player);player.button.classList.add("active");setTimeout(()=>player.button.classList.remove("active"),55);if(player.taps%8===0)playTone(player===rabbit?659.25:523.25,.07,"sine",.025);if(player.taps>=FINISH_TAPS)endRace(player)}
function reset(){running=false;cancelAnimationFrame(rafId);stopMusic();rabbit.taps=tortoise.taps=0;position(rabbit);position(tortoise);el("timer").textContent="30.0";rabbit.button.disabled=tortoise.button.disabled=true;el("startBtn").disabled=false;el("resultModal").hidden=true}
async function startRace(){if(running)return;reset();ensureAudio();el("startBtn").disabled=true;const c=el("countdown");c.hidden=false;for(const value of ["3","2","1","GO!"]){c.textContent=value;playTone(value==="GO!"?784:440,.16,"square",.04);await new Promise(r=>setTimeout(r,value==="GO!"?500:700))}c.hidden=true;running=true;rabbit.button.disabled=tortoise.button.disabled=false;startTime=performance.now();startMusic();tick()}
function tick(){if(!running)return;const remaining=Math.max(0,DURATION-(performance.now()-startTime)/1000);el("timer").textContent=remaining.toFixed(1);if(remaining<=0){endRace();return}rafId=requestAnimationFrame(tick)}
function endRace(instantWinner=null){if(!running)return;running=false;cancelAnimationFrame(rafId);stopMusic();rabbit.button.disabled=tortoise.button.disabled=true;let winner=instantWinner;if(!winner&&rabbit.taps!==tortoise.taps)winner=rabbit.taps>tortoise.taps?rabbit:tortoise;const name=winner===rabbit?"Rabbit":winner===tortoise?"Tortoise":"It's a tie";el("winnerEmoji").textContent=winner===rabbit?"🐇🏆":winner===tortoise?"🐢🏆":"🤝🏆";el("winnerText").textContent=winner?`${name} wins!`:name;el("resultText").textContent=`Rabbit: ${rabbit.taps} taps • Tortoise: ${tortoise.taps} taps`;el("resultModal").hidden=false;victoryJingle();confetti()}
function victoryJingle(){[523.25,659.25,783.99,1046.5].forEach((n,i)=>setTimeout(()=>playTone(n,.3,"triangle",.08),i*150))}
function confetti(){const colors=["#fb7185","#facc15","#22c55e","#38bdf8","#a78bfa"];for(let i=0;i<55;i++){const p=document.createElement("i");p.className="confetti";p.style.left=Math.random()*100+"vw";p.style.background=colors[i%colors.length];p.style.animationDelay=Math.random()*.5+"s";p.style.transform=`rotate(${Math.random()*180}deg)`;document.body.appendChild(p);setTimeout(()=>p.remove(),2500)}}
rabbit.button.addEventListener("pointerdown",e=>{e.preventDefault();tap(rabbit)});tortoise.button.addEventListener("pointerdown",e=>{e.preventDefault();tap(tortoise)});
el("startBtn").addEventListener("click",startRace);el("resetBtn").addEventListener("click",reset);el("playAgainBtn").addEventListener("click",startRace);
el("musicBtn").addEventListener("click",()=>{musicOn=!musicOn;el("musicBtn").textContent=`🎵 Music: ${musicOn?"On":"Off"}`;el("musicBtn").setAttribute("aria-pressed",musicOn);if(running)(musicOn?startMusic():stopMusic())});
window.addEventListener("keydown",e=>{if(e.code==="KeyA"||e.code==="KeyS")tap(rabbit);if(e.code==="KeyK"||e.code==="KeyL")tap(tortoise)});
reset();
