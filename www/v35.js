(()=>{'use strict';
const KEY='playerSystemV35Rpg';
const MAIN_KEY='playerSystemV25Fitness';
const $=id=>document.getElementById(id);
const defaults={points:5,stats:{str:10,vit:10,agi:10,int:10,sense:10},spent:0};
let state;
try{state=JSON.parse(localStorage.getItem(KEY))||defaults}catch{state=defaults}
state={...defaults,...state,stats:{...defaults.stats,...(state.stats||{})}};
const statMeta=[
 {id:'str',name:'STRENGTH',short:'STR',desc:'Power & resistance',color:'cyan'},
 {id:'vit',name:'VITALITY',short:'VIT',desc:'Health & recovery',color:'green'},
 {id:'agi',name:'AGILITY',short:'AGI',desc:'Speed & endurance',color:'blue'},
 {id:'int',name:'INTELLIGENCE',short:'INT',desc:'Focus & discipline',color:'purple'},
 {id:'sense',name:'SENSE',short:'SEN',desc:'Awareness & consistency',color:'gold'}
];
function mainData(){try{return JSON.parse(localStorage.getItem(MAIN_KEY))||{}}catch{return {}}}
function level(xp){return Math.floor((Number(xp)||0)/1000)+1}
function rank(lv){return lv>=30?'S':lv>=20?'A':lv>=12?'B':lv>=7?'C':lv>=3?'D':'E'}
function save(){try{localStorage.setItem(KEY,JSON.stringify(state))}catch{}}
function toast(message){const el=$('v35Toast');if(!el)return;el.textContent=message;el.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove('show'),2100)}
function render(){
 const d=mainData(),xp=Number(d.xp)||0,lv=level(xp),rankName=rank(lv),completed=Array.isArray(d.completed)?d.completed.length:0;
 $('v35Name').textContent=d.name||'HUNTER';$('v35Title').textContent=d.title||'AWAKENED HUNTER';
 $('v35Rank').textContent=rankName+' RANK';$('v35Level').textContent=lv;
 $('v35Xp').textContent=(xp%1000)+' / 1000';$('v35XpBar').style.width=(xp%1000)/10+'%';
 $('v35Points').textContent=state.points;$('v35QuestCount').textContent=completed+' / 4';
 $('v35Hp').textContent='100%';$('v35Fatigue').textContent=d.workouts&&d.workouts[0]&&d.workouts[0].date===new Date().toISOString().slice(0,10)?'12%':'0%';
 $('v35FatigueBar').style.width=$('v35Fatigue').textContent;
 $('v35Stats').innerHTML=statMeta.map(s=>{const val=Math.max(1,Number(state.stats[s.id])||10),pct=Math.min(100,val*2);return '<article class="v35-stat"><div class="v35-stat-top"><div><b>'+s.short+'</b><small>'+s.name+'</small></div><strong>'+val+'</strong><button type="button" data-upgrade="'+s.id+'" '+(state.points<1?'disabled':'')+' aria-label="Upgrade '+s.name+'">+</button></div><div class="v35-stat-desc">'+s.desc+'</div><div class="v35-meter"><i class="'+s.color+'" style="width:'+pct+'%"></i></div></article>'}).join('');
 $('v35UpgradeHint').textContent=state.points?'Spend points to permanently improve your hunter attributes.':'No points available. Keep completing training and quests to earn progression rewards.';
}
function build(){
 const nav=document.querySelector('.tabs');if(!nav||$('v35StatusTab'))return;
 const tab=document.createElement('button');tab.className='tab';tab.id='v35StatusTab';tab.dataset.tab='status';tab.innerHTML='◈<span>STATUS</span>';nav.insertBefore(tab,nav.firstChild);
 const screen=document.createElement('section');screen.className='screen';screen.id='screen-status';
 screen.innerHTML='<section class="v35-status-hero"><div class="v35-brandline"><span class="v35-emblem">S</span><div><p class="v35-kicker">THE SYSTEM // V35</p><b>PLAYER STATUS</b><small id="v35Title">AWAKENED HUNTER</small></div><span class="v35-rank" id="v35Rank">E RANK</span></div><div class="v35-playerline"><div><span class="v35-kicker">STATUS WINDOW</span><h2 id="v35Name">HUNTER</h2></div><div class="v35-level"><small>LV.</small><strong id="v35Level">1</strong></div></div><div class="v35-xp-head"><span>EXPERIENCE (XP)</span><b id="v35Xp">0 / 1000</b></div><div class="v35-xp"><i id="v35XpBar"></i></div><div class="v35-vitals"><div><span>HP</span><b id="v35Hp">100%</b><i><em style="width:100%"></em></i></div><div><span>FATIGUE</span><b id="v35Fatigue">0%</b><i><em id="v35FatigueBar" style="width:0%"></em></i></div></div></section><section class="v35-attributes-panel"><div class="v35-section-head"><div><span class="v35-kicker">PLAYER DEVELOPMENT</span><h2>CORE ATTRIBUTES</h2><p>Build a stronger hunter through consistent training.</p></div><div class="v35-points"><small>AVAILABLE<br>POINTS</small><b id="v35Points">5</b></div></div><div id="v35Stats" class="v35-stat-list"></div><p id="v35UpgradeHint" class="v35-hint"></p></section><section class="v35-quick-grid"><button data-v35-go="dashboard"><span>▤</span><b>DAILY QUESTS</b><small id="v35QuestCount">0 / 4</small></button><button data-v35-go="training"><span>⚔</span><b>TRAINING</b><small>ENTER GATE</small></button></section><div class="v35-foot">SYSTEM NOTICE // TRAIN SMART. RECOVER WELL.</div>';
 const dashboard=$('screen-dashboard');dashboard.parentNode.insertBefore(screen,dashboard);dashboard.classList.remove('active');tab.classList.add('active');screen.classList.add('active');
 const toastEl=document.createElement('div');toastEl.id='v35Toast';toastEl.className='v35-toast';toastEl.setAttribute('role','status');document.body.appendChild(toastEl);
 screen.addEventListener('click',e=>{
  const up=e.target.closest('[data-upgrade]');if(up){const id=up.dataset.upgrade;if(state.points<1)return toast('NO ATTRIBUTE POINTS AVAILABLE');state.points--;state.spent=(Number(state.spent)||0)+1;state.stats[id]=(Number(state.stats[id])||10)+1;save();render();toast(id.toUpperCase()+' INCREASED');return}
  const go=e.target.closest('[data-v35-go]');if(go){const target=document.querySelector('[data-tab="'+go.dataset.v35Go+'"]');if(target)target.click()}
 });
 document.querySelector('.tabs').addEventListener('click',e=>{if(e.target.closest('[data-tab="status"]'))render()});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)render()});
 render();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',build);else build();
})();