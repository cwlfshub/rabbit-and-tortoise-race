"use strict";
const RACE_SECONDS=30, FINISH_TAPS=100;
const $=id=>document.getElementById(id);
let rabbitTaps=0,tortoiseTaps=0,running=false,musicOn=true,startTime=0,timerId=null,musicTimer=null,noteIndex=0,audioCtx=null;
// Optional: paste your deployed Google Apps Script /exec URL here later.
const SCORE_API="";
// Fast, original arcade-style melody generated in-browser. No external audio file required.
const melody=[523.25,659.25,783.99,1046.5,783.99,880,987.77,783.99,659.25,783.99,987.77,1174.66,1046.5,987.77,783.99,659.25];

function tone(freq,duration=.075,volume=.03,type="square"){
  if(!musicOn)return;
  if(!audioCtx)audioCtx=new(window.AudioContext||window.webkitAudioContext)();
  if(audioCtx.state==="suspended")audioCtx.resume();
  const o=audioCtx.createOscillator(),g=audioCtx.createGain(),now=audioCtx.currentTime;
  o.type=type;o.frequency.value=freq;g.gain.setValueAtTime(volume,now);g.gain.exponentialRampToValueAtTime(.001,now+duration);
  o.connect(g).connect(audioCtx.destination);o.start(now);o.stop(now+duration);
}
function startMusic(){stopMusic();if(!musicOn)return;const beat=()=>{tone(melody[noteIndex++%melody.length],.075,.026);musicTimer=setTimeout(beat,105)};beat()}
function stopMusic(){clearTimeout(musicTimer);musicTimer=null}
function namesValid(){return $("rabbitName").value.trim()&&$("tortoiseName").value.trim()}
function validateNames(){$("joinBtn").disabled=!namesValid()}
function show(id){["joinScreen","raceScreen","resultScreen"].forEach(x=>$(x).classList.toggle("hidden",x!==id))}
function updatePositions(){
  $("rabbitScore").textContent=rabbitTaps;$("tortoiseScore").textContent=tortoiseTaps;
  $("rabbitRacer").style.left=(4+Math.min(rabbitTaps/FINISH_TAPS,1)*88)+"%";
  $("tortoiseRacer").style.left=(4+Math.min(tortoiseTaps/FINISH_TAPS,1)*88)+"%";
}
async function startRace(){
  if(!namesValid())return;
  const rn=$("rabbitName").value.trim(),tn=$("tortoiseName").value.trim();
  $("rabbitHeaderName").textContent=rn;$("tortoiseHeaderName").textContent=tn;
  $("rabbitTapLabel").textContent="TAP "+rn.toUpperCase()+"!";$("tortoiseTapLabel").textContent="TAP "+tn.toUpperCase()+"!";
  rabbitTaps=tortoiseTaps=0;running=false;updatePositions();$("timer").textContent=RACE_SECONDS.toFixed(1);show("raceScreen");
  if(!audioCtx)audioCtx=new(window.AudioContext||window.webkitAudioContext)();
  const c=$("countdown");c.classList.remove("hidden");
  for(const n of [3,2,1]){c.textContent=n;tone(440,.11,.05);await new Promise(r=>setTimeout(r,650))}
  c.textContent="GO!";tone(880,.16,.06);await new Promise(r=>setTimeout(r,450));c.classList.add("hidden");
  startTime=performance.now();running=true;startMusic();timerId=setInterval(updateTimer,50);
}
function updateTimer(){
  if(!running)return;
  const left=Math.max(0,RACE_SECONDS-(performance.now()-startTime)/1000);$("timer").textContent=left.toFixed(1);
  if(left<=0)finishRace();
}
function tap(side){
  if(!running)return;
  if(side==="rabbit"){rabbitTaps++;if(rabbitTaps%10===0)tone(1046.5,.04,.017);}
  else{tortoiseTaps++;if(tortoiseTaps%10===0)tone(880,.04,.017);}
  updatePositions();
  if(rabbitTaps>=FINISH_TAPS)finishRace("rabbit");else if(tortoiseTaps>=FINISH_TAPS)finishRace("tortoise");
}
function finishRace(forced){
  if(!running)return;running=false;clearInterval(timerId);stopMusic();
  const elapsed=Math.min(RACE_SECONDS,(performance.now()-startTime)/1000);
  const winner=forced||(rabbitTaps===tortoiseTaps?"tie":rabbitTaps>tortoiseTaps?"rabbit":"tortoise");
  const rn=$("rabbitName").value.trim(),tn=$("tortoiseName").value.trim();
  $("winnerText").textContent=winner==="tie"?"It's a tie!":winner==="rabbit"?rn+" wins!":tn+" wins!";
  $("resultText").innerHTML="🐇 "+escapeHtml(rn)+": <b>"+rabbitTaps+" taps</b><br>🐢 "+escapeHtml(tn)+": <b>"+tortoiseTaps+" taps</b><br>⏱️ "+elapsed.toFixed(2)+" sec";
  show("resultScreen");victory();confetti();saveResults(winner,elapsed);
}
function escapeHtml(s){return s.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[c]))}
function victory(){[523.25,659.25,783.99,1046.5].forEach((n,i)=>setTimeout(()=>tone(n,.22,.055,"triangle"),i*120))}
function confetti(){const colors=["#fb7185","#facc15","#22c55e","#38bdf8","#a78bfa"];for(let i=0;i<50;i++){const e=document.createElement("i");e.className="confetti";e.style.left=Math.random()*100+"vw";e.style.background=colors[i%colors.length];e.style.animationDelay=Math.random()*.45+"s";document.body.appendChild(e);setTimeout(()=>e.remove(),2400)}}
async function saveScore(data){if(!SCORE_API)return;try{await fetch(SCORE_API,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify(data)})}catch(e){console.error("Score save failed",e)}}
function saveResults(winner,time){
  if(!SCORE_API)return;const rn=$("rabbitName").value.trim(),tn=$("tortoiseName").value.trim();const raceId="RACE-"+Date.now()+"-"+Math.random().toString(36).slice(2,8);
  saveScore({raceId,playerName:rn,character:"Rabbit",score:rabbitTaps,time:Number(time.toFixed(2)),result:winner==="tie"?"Draw":winner==="rabbit"?"Win":"Loss",opponent:tn});
  saveScore({raceId,playerName:tn,character:"Tortoise",score:tortoiseTaps,time:Number(time.toFixed(2)),result:winner==="tie"?"Draw":winner==="tortoise"?"Win":"Loss",opponent:rn});
}
function reset(newPlayers=true){running=false;clearInterval(timerId);stopMusic();rabbitTaps=tortoiseTaps=0;updatePositions();if(newPlayers){$("rabbitName").value="";$("tortoiseName").value="";validateNames();show("joinScreen")}else startRace()}
$("rabbitName").addEventListener("input",validateNames);$("tortoiseName").addEventListener("input",validateNames);$("joinBtn").addEventListener("click",startRace);
$("rabbitTap").addEventListener("pointerdown",e=>{e.preventDefault();tap("rabbit")});$("tortoiseTap").addEventListener("pointerdown",e=>{e.preventDefault();tap("tortoise")});
$("musicBtn").addEventListener("click",()=>{musicOn=!musicOn;$("musicBtn").textContent=musicOn?"🎵 Music On":"🔇 Music Off";if(running)(musicOn?startMusic():stopMusic())});
$("resetBtn").addEventListener("click",()=>reset(true));$("againBtn").addEventListener("click",startRace);$("newPlayersBtn").addEventListener("click",()=>reset(true));
window.addEventListener("keydown",e=>{if(e.code==="KeyA"||e.code==="KeyS")tap("rabbit");if(e.code==="KeyK"||e.code==="KeyL")tap("tortoise")});
validateNames();