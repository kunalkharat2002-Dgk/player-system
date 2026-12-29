// AWAKEN V32 voice command module
(()=>{'use strict';
const $=id=>document.getElementById(id);
const SpeechRecognition=window.SpeechRecognition||window.webkitSpeechRecognition;
let recognition=null,listening=false;
const style=document.createElement('style');
style.textContent=`
.voice-button{border:1px solid #35cce9;background:linear-gradient(135deg,#0d3146,#092033);color:#bff7ff;padding:9px 11px;font:700 10px inherit;letter-spacing:1px;cursor:pointer;clip-path:polygon(8px 0,100% 0,100% calc(100% - 8px),calc(100% - 8px) 100%,0 100%,0 8px)}
.voice-button.listening{background:#8b2436;color:#fff;box-shadow:0 0 18px #ff315866}
.voice-panel{position:fixed;z-index:80;left:16px;right:16px;bottom:calc(18px + env(safe-area-inset-bottom));max-width:520px;margin:auto;padding:18px;background:#071725f5;border:1px solid #36cde9;box-shadow:0 0 30px #00c8ff22;clip-path:polygon(12px 0,100% 0,100% calc(100% - 12px),calc(100% - 12px) 100%,0 100%,0 12px)}
.voice-panel[hidden]{display:none}.voice-panel h3{margin:0 0 8px;color:#a8f2ff;font-size:14px;letter-spacing:2px}.voice-panel p{margin:6px 0;color:#b7cbd8;font-size:12px}.voice-status{color:#47e5ff!important;font-weight:800;letter-spacing:1px}.voice-transcript{min-height:22px;color:#fff!important}.voice-actions{display:flex;gap:8px;margin-top:12px}.voice-actions button{flex:1;padding:11px;background:#10344a;border:1px solid #2bbbd7;color:#d9faff;font-weight:800}
`;
document.head.appendChild(style);
const button=document.createElement('button');button.id='voiceButton';button.className='voice-button';button.type='button';button.textContent='◉ VOICE';
const header=document.querySelector('.topbar');if(header){const sound=$('soundToggle');header.insertBefore(button,sound||null)}
const panel=document.createElement('section');panel.className='voice-panel';panel.id='voicePanel';panel.hidden=true;panel.innerHTML='<h3>AWAKEN // VOICE LINK</h3><p class="voice-status" id="voiceStatus">VOICE SYSTEM STANDBY</p><p class="voice-transcript" id="voiceTranscript">Tap the microphone and speak a command.</p><p>Try: “Open training”, “Show my rank”, “How much XP do I have?”, “Complete push-up quest”.</p><div class="voice-actions"><button id="voiceListen" type="button">START LISTENING</button><button id="voiceClose" type="button">CLOSE</button></div>';
document.body.appendChild(panel);
const status=$('voiceStatus'),transcript=$('voiceTranscript');
function speak(message){if(!('speechSynthesis'in window))return;window.speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(message);u.lang='en-IN';u.rate=.96;u.pitch=.88;window.speechSynthesis.speak(u)}
function say(message){status.textContent='SYSTEM RESPONSE';transcript.textContent=message;speak(message)}
function show(){panel.hidden=false;status.textContent=SpeechRecognition?'VOICE SYSTEM READY':'SPEECH RECOGNITION NOT SUPPORTED';}
function stop(){if(recognition){try{recognition.stop()}catch{}}listening=false;button.classList.remove('listening');button.textContent='◉ VOICE';$('voiceListen').textContent='START LISTENING';}
function openTab(name){const b=document.querySelector('[data-tab="'+name+'"]');if(b)b.click();else{const d=document.querySelector('[data-drawer-tab="'+name+'"]');if(d)d.click()}}
function runCommand(raw){const c=raw.toLowerCase().replace(/[.!?,]/g,'').trim();transcript.textContent='HEARD: '+raw;
if(/^(open|show|go to) (my )?(profile|settings)$/.test(c)){openTab('profile');say('Opening your player profile.');return}
if(/^(open|show|go to) (training|training center|workout)$/.test(c)||c.includes('start strength training')){openTab('training');if(c.includes('strength'))document.querySelector('[data-start="strength"]')?.click();say('Training center opened.');return}
if(/^(open|show|go to) (stats|statistics|body stats)$/.test(c)){openTab('stats');say('Player statistics opened.');return}
if(/^(open|show|go to) (home|dashboard)$/.test(c)){openTab('dashboard');say('Dashboard opened.');return}
if(c.includes('how much xp')||c==='show my xp'||c==='read my xp'){const x=document.getElementById('xpText')?.textContent||'XP unavailable';say('Your current progress is '+x+'.');return}
if(c.includes('my rank')||c==='show rank'){say('Your current rank is '+(document.getElementById('rank')?.textContent||'not available')+'.');return}
if(c.includes('what is my level')||c==='show my level'){say('You are level '+(document.getElementById('level')?.textContent||'unknown')+'.');return}
if(c.includes('complete')&&c.includes('push')){const q=document.querySelector('[data-quest="push"]');if(q&&!q.checked){q.click();say('Push-up quest marked complete.');}else say('Push-up quest is already complete.');return}
if(c.includes('complete')&&c.includes('squat')){const q=document.querySelector('[data-quest="squat"]');if(q&&!q.checked){q.click();say('Squat quest marked complete.');}else say('Squat quest is already complete.');return}
if(c.includes('complete')&&c.includes('cardio')){const q=document.querySelector('[data-quest="cardio"]');if(q&&!q.checked){q.click();say('Cardio quest marked complete.');}else say('Cardio quest is already complete.');return}
if(c.includes('start')&&c.includes('cardio')){openTab('training');document.querySelector('[data-start="cardio"]')?.click();say('Cardio training is ready.');return}
say('Command not recognized. Try open training, show my rank, or show my XP.');
}
function start(){if(!SpeechRecognition){say('Speech recognition is not available in this Android WebView or browser.');return}
if(!recognition){recognition=new SpeechRecognition();recognition.lang='en-IN';recognition.interimResults=true;recognition.continuous=false;recognition.maxAlternatives=1;
recognition.onstart=()=>{listening=true;button.classList.add('listening');button.textContent='● LISTENING';$('voiceListen').textContent='LISTENING…';status.textContent='LISTENING FOR COMMAND';transcript.textContent='Speak now.'};
recognition.onresult=e=>{let final='';for(let i=e.resultIndex;i<e.results.length;i++){const t=e.results[i][0].transcript;if(e.results[i].isFinal)final+=t}if(final)runCommand(final)};
recognition.onerror=e=>{status.textContent='VOICE ERROR: '+e.error.toUpperCase();if(e.error==='not-allowed')transcript.textContent='Microphone permission is required.'};
recognition.onend=()=>{listening=false;button.classList.remove('listening');button.textContent='◉ VOICE';$('voiceListen').textContent='START LISTENING'};
}
try{recognition.start()}catch{status.textContent='VOICE SYSTEM BUSY';}
}
button.addEventListener('click',()=>{show();if(!listening)start();else stop()});
$('voiceListen').addEventListener('click',()=>listening?stop():start());
$('voiceClose').addEventListener('click',()=>{stop();panel.hidden=true});
})();