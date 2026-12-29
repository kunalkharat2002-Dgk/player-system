document.addEventListener('DOMContentLoaded',()=>{
 const KEY='playerSystemV25', SOUND='playerSystemSfx';
 const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
 const gear=[
  {id:'iron_blade',name:'IRON BLADE',slot:'weapon',cost:50,bonus:'STR +5',stat:'str',value:5},
  {id:'hunter_vest',name:'HUNTER VEST',slot:'armor',cost:60,bonus:'VIT +5',stat:'vit',value:5},
  {id:'swift_boots',name:'SWIFT BOOTS',slot:'boots',cost:60,bonus:'AGI +5',stat:'agi',value:5},
  {id:'arcane_ring',name:'ARCANE RING',slot:'accessory',cost:70,bonus:'INT +5',stat:'int',value:5}
 ];
 const quests=[{id:'push',name:'Push-up training',detail:'Complete 20 push-ups',xp:50,stat:'str'},{id:'sit',name:'Core training',detail:'Complete 20 sit-ups',xp:50,stat:'str'},{id:'squat',name:'Squat training',detail:'Complete 20 squats',xp:50,stat:'vit'},{id:'cardio',name:'Cardio session',detail:'Walk or run for 15 minutes',xp:75,stat:'agi'},{id:'learn',name:'Mind training',detail:'Learn something for 15 minutes',xp:50,stat:'int'}];
 const fresh=()=>({name:'PLAYER',xp:0,completed:[],date:today(),bonusDate:'',stats:{str:10,agi:10,vit:10,int:10},skillPoints:0,skills:[],height:'',weight:'',photos:[],hp:150,mp:80,stamina:120,coins:0,dungeon:{status:'idle',enemyHp:0,enemyMax:0,enemyName:'SHADOW BEAST'},dungeonClearDate:'',inventory:[],equipment:{weapon:null,armor:null,boots:null,accessory:null}});
 let data;try{data=JSON.parse(localStorage.getItem(KEY))||fresh()}catch{data=fresh()}
 data={...fresh(),...data,stats:{...fresh().stats,...(data?.stats||{})},photos:Array.isArray(data?.photos)?data.photos:[],dungeon:{...fresh().dungeon,...(data?.dungeon||{})},inventory:Array.isArray(data?.inventory)?data.inventory:[]};
 if(data.date!==today()){data.completed=[];data.date=today()}
 if(data.dungeonClearDate!==today()&&data.dungeon?.status==='won'){data.dungeon={status:'idle',enemyHp:0,enemyMax:0,enemyName:'SHADOW BEAST'}}
 const $=id=>document.getElementById(id);let toastTimer,audio;
 let sound=localStorage.getItem(SOUND)!=='off';
 function save(){try{localStorage.setItem(KEY,JSON.stringify(data))}catch(e){notify('Storage full. Remove some progress photos.')}renderStorage()}
 function notify(s){$('toast').textContent=s;$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),2300)}
 function beep(kind='tap'){if(!sound)return;try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return;audio=audio||new C();if(audio.state==='suspended')audio.resume();const notes=kind==='level'?[523,659,784,1047]:kind==='clear'?[440,554,659,880]:[660,880];notes.forEach((n,i)=>{const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+i*.11;o.type='sine';o.frequency.setValueAtTime(n,t);g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.1,t+.02);g.gain.exponentialRampToValueAtTime(.001,t+.16);o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+.18)})}catch(e){}}
 function renderSound(){$('soundToggle').textContent='SFX: '+(sound?'ON':'OFF');$('soundToggle').setAttribute('aria-pressed',String(sound))}
 $('soundToggle').addEventListener('click',()=>{sound=!sound;localStorage.setItem(SOUND,sound?'on':'off');renderSound();beep();notify(sound?'SYSTEM SOUNDS ENABLED':'SYSTEM SOUNDS MUTED')});renderSound();
 function level(){return Math.floor(data.xp/1000)+1}
 function renderQuests(){$('questList').innerHTML=quests.map(q=>'<label class="quest '+(data.completed.includes(q.id)?'done':'')+'"><input type="checkbox" data-quest="'+q.id+'" '+(data.completed.includes(q.id)?'checked':'')+'><span><b>'+q.name+'</b><small>'+q.detail+'</small></span><em>+'+q.xp+' XP</em></label>').join('');$('questCount').textContent=data.completed.length+' / '+quests.length}
 function renderSkills(){const list=[{id:'focus',name:'FOCUS MODE',desc:'Unlock at level 2 · +1 INT',at:2,stat:'int'},{id:'iron',name:'IRON BODY',desc:'Unlock at level 3 · +1 VIT',at:3,stat:'vit'},{id:'swift',name:'QUICK STEP',desc:'Unlock at level 4 · +1 AGI',at:4,stat:'agi'}];$('skills').innerHTML=list.map(s=>{const owned=data.skills.includes(s.id),ready=level()>=s.at;return '<div class="skill"><div><b>'+s.name+'</b><small>'+s.desc+'</small></div><button data-skill="'+s.id+'" '+(!ready||owned||data.skillPoints<1?'disabled':'')+'>'+(owned?'UNLOCKED':ready?'UNLOCK · 1 SP':'LOCKED')+'</button></div>'}).join('');$('skillPoints').textContent=data.skillPoints+' SKILL POINTS'}
 function renderHealth(){$('height').value=data.height||'';$('weight').value=data.weight||'';if(data.height>0&&data.weight>0){const bmi=data.weight/((data.height/100)**2);$('bmi').textContent='BMI '+bmi.toFixed(1);$('bmiNote').textContent=bmi<18.5?'Below 18.5 · BMI screening range':bmi<25?'18.5–24.9 · BMI screening range':bmi<30?'25–29.9 · BMI screening range':'30+ · BMI screening range'}else{$('bmi').textContent='BMI --';$('bmiNote').textContent='Enter height and weight to calculate BMI. This is a basic screening measure, not a diagnosis.'}}
 function renderGallery(){$('photoCount').textContent=data.photos.length+' PHOTOS';$('gallery').innerHTML=data.photos.map((p,i)=>'<figure><img src="'+p.data+'" alt="Progress photo '+(i+1)+'"><figcaption>'+p.date+' <button data-delete-photo="'+i+'" aria-label="Delete photo">×</button></figcaption></figure>').join('')}
 function renderStorage(){let bytes=0;try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);bytes+=(k.length+localStorage.getItem(k).length)*2}}catch(e){}$('storageUsage').textContent=bytes<1024?bytes+' B':(bytes/1024).toFixed(1)+' KB'}
 function render(){const lv=level(),xp=data.xp%1000;$('playerName').textContent=data.name||'PLAYER';$('nameInput').value=data.name||'';$('level').textContent=String(lv).padStart(2,'0');$('rank').textContent=lv>=10?'S-RANK':lv>=5?'C-RANK':'E-RANK';$('xpText').textContent=xp+' / 1000 XP';$('xpBar').style.width=(xp/10)+'%';const maxHp=100+data.stats.vit*5,maxMp=50+data.stats.int*3,maxStamina=100+data.stats.agi*2;[['hp',maxHp],['mp',maxMp],['stamina',maxStamina]].forEach(([k,max])=>{data[k]=Math.max(0,Math.min(max,Number(data[k]??max)));$(''+k+'Text').textContent=data[k]+' / '+max;$(''+k+'Bar').style.width=(data[k]/max*100)+'%'});Object.keys(data.stats).forEach(k=>$(k).textContent=data.stats[k]);renderQuests();renderSkills();renderDungeon();renderInventory();renderHealth();renderGallery();renderStorage()}
 $('saveName').addEventListener('click',()=>{const n=$('nameInput').value.trim();if(!n)return notify('Enter a player name first.');data.name=n;save();render();notify('PLAYER IDENTITY UPDATED');beep()});
 $('questList').addEventListener('change',e=>{const id=e.target.dataset.quest;if(!id)return;const q=quests.find(x=>x.id===id),before=level();if(e.target.checked&&!data.completed.includes(id)){data.completed.push(id);data.xp+=q.xp;data.stats[q.stat]++;notify('QUEST CLEAR · +'+q.xp+' XP');beep('quest')}else if(!e.target.checked&&data.completed.includes(id)){data.completed=data.completed.filter(x=>x!==id);data.xp=Math.max(0,data.xp-q.xp);data.stats[q.stat]=Math.max(10,data.stats[q.stat]-1);if(data.bonusDate===today()){data.xp=Math.max(0,data.xp-200);data.bonusDate=''}notify('QUEST REVERSED · XP REMOVED')}if(data.completed.length===quests.length&&data.bonusDate!==today()){data.xp+=200;data.bonusDate=today();data.skillPoints++;notify('DAILY CLEAR · +200 XP · +1 SP');beep('clear')}if(level()>before){data.skillPoints++;notify('LEVEL UP · SKILL POINT EARNED');beep('level')}save();render()});
 $('skills').addEventListener('click',e=>{const id=e.target.dataset.skill;if(!id||data.skills.includes(id)||data.skillPoints<1)return;const map={focus:'int',iron:'vit',swift:'agi'},req={focus:2,iron:3,swift:4};if(level()<req[id])return;data.skills.push(id);data.skillPoints--;data.stats[map[id]]++;save();render();notify('SKILL ACQUIRED · '+id.toUpperCase());beep('level')});


 function gearById(id){return gear.find(g=>g.id===id)}
 function renderInventory(){
  $('coinCount').textContent=data.coins+' COINS';
  const equipped=data.equipment||{};
  const slots=[['weapon','WEAPON'],['armor','ARMOR'],['boots','BOOTS'],['accessory','ACCESSORY']];
  $('equipmentSlots').innerHTML=slots.map(([slot,label])=>{
   const item=gearById(equipped[slot]);
   return '<div class="equipment-slot"><small>'+label+'</small><b>'+(item?item.name:'EMPTY')+'</b><em>'+(item?item.bonus:'NO BONUS')+'</em></div>';
  }).join('');
  const cores=data.inventory.filter(x=>x.name==='DUNGEON CORE').length;
  const owned=data.inventory.filter(x=>x.type==='gear');
  $('inventoryCount').textContent=(owned.length+cores)+' ITEMS';
  $('inventoryList').innerHTML=(cores?'<div class="inventory-item"><div><b>DUNGEON CORE × '+cores+'</b><small>Dungeon loot · material</small></div><span>COLLECTED</span></div>':'')+
   (owned.length?owned.map(x=>{const g=gearById(x.id),isEquipped=g&&equipped[g.slot]===g.id;return g?'<div class="inventory-item"><div><b>'+g.name+'</b><small>'+g.slot.toUpperCase()+' · '+g.bonus+'</small></div><button data-equip="'+g.id+'" '+(isEquipped?'disabled':'')+'>'+(isEquipped?'EQUIPPED':'EQUIP')+'</button></div>':''}).join(''):'')+
   (!cores&&!owned.length?'<p class="empty-inventory">INVENTORY EMPTY · CLEAR A DUNGEON OR BUY GEAR</p>':'');
  $('shopList').innerHTML=gear.map(g=>{
   const ownedItem=data.inventory.some(x=>x.type==='gear'&&x.id===g.id);
   return '<div class="inventory-item"><div><b>'+g.name+'</b><small>'+g.slot.toUpperCase()+' · '+g.bonus+'</small></div><button data-buy="'+g.id+'" '+(ownedItem||data.coins<g.cost?'disabled':'')+'>'+(ownedItem?'OWNED':'BUY · '+g.cost+' C')+'</button></div>';
  }).join('');
 }
 $('inventoryList').addEventListener('click',e=>{
  const id=e.target.dataset.equip;if(!id)return;
  const item=gearById(id);if(!item||!data.inventory.some(x=>x.type==='gear'&&x.id===id))return;
  data.equipment[item.slot]=id;save();render();notify(item.name+' EQUIPPED');beep('level');
 });
 $('shopList').addEventListener('click',e=>{
  const id=e.target.dataset.buy;if(!id)return;
  const item=gearById(id);if(!item||data.inventory.some(x=>x.type==='gear'&&x.id===id))return;
  if(data.coins<item.cost)return notify('NOT ENOUGH COINS');
  data.coins-=item.cost;data.inventory.push({type:'gear',id:item.id,date:today()});
  save();render();notify(item.name+' ACQUIRED');beep('clear');
 });

 function renderDungeon(){
  const d=data.dungeon||{status:'idle',enemyHp:0,enemyMax:0,enemyName:'SHADOW BEAST'};
  $('dungeonStatus').textContent=d.status==='active'?'COMBAT ACTIVE':d.status==='won'?'GATE CLEARED':d.status==='lost'?'PLAYER DOWN':'NOT ENTERED';
  $('enemyName').textContent=d.enemyName||'SHADOW BEAST';
  $('enemyHpText').textContent=d.status==='idle'?'ENEMY HP: -- / --':'ENEMY HP: '+d.enemyHp+' / '+d.enemyMax;
  $('enemyHpBar').style.width=d.enemyMax?Math.max(0,d.enemyHp/d.enemyMax*100)+'%':'100%';
  $('enterDungeon').disabled=d.status==='active'||(d.status==='won'&&data.dungeonClearDate===today());
  $('enterDungeon').textContent=d.status==='won'?'CLEARED TODAY':d.status==='active'?'DUNGEON IN PROGRESS':d.status==='lost'?'RETRY DUNGEON':'ENTER DUNGEON';
  $('playerAttack').disabled=d.status!=='active'||data.stamina<10;
  $('playerSkill').disabled=d.status!=='active'||data.mp<15;
  $('recoverPlayer').disabled=d.status!=='won'&&d.status!=='lost';
  $('retreatDungeon').disabled=d.status!=='active';
  $('dungeonRewards').textContent='COINS: '+data.coins+' · INVENTORY: '+(data.inventory?.length||0)+' ITEMS · DAILY CLEAR REWARD: '+(data.dungeonClearDate===today()?'CLAIMED':'AVAILABLE');
 }
 function dungeonLog(message){$('combatLog').textContent='SYSTEM: '+message}
 function enterDungeon(){
  if(data.dungeonClearDate===today())return notify('DAILY DUNGEON CLEAR ALREADY CLAIMED');
  if(data.dungeon?.status==='active')return;
  if(data.hp<=0)data.hp=100+data.stats.vit*5;
  const max=100+level()*25;
  data.dungeon={status:'active',enemyHp:max,enemyMax:max,enemyName:level()>=5?'ELITE SHADOW KNIGHT':'SHADOW BEAST'};
  dungeonLog('GATE OPENED. '+data.dungeon.enemyName+' detected. Combat initiated.');
  save();render();
 }
 function enemyTurn(){
  const base=8+level()*2;
  const armor=Math.floor(data.stats.vit/3)+(data.skills.includes('iron')?5:0);
  const armorGear=gearById(data.equipment?.armor);\n  const damage=Math.max(3,base-armor-(armorGear?.value||0));
  data.hp=Math.max(0,data.hp-damage);
  dungeonLog('Enemy counterattacks for '+damage+' damage. PLAYER HP: '+data.hp+'.');
  if(data.hp<=0){data.dungeon.status='lost';dungeonLog('PLAYER DEFEATED. Recover before retrying.');notify('DUNGEON FAILED');}
 }
 function playerMove(skill){
  const d=data.dungeon;if(d.status!=='active')return;
  let damage;
  if(skill){
   if(data.mp<15)return notify('NOT ENOUGH MP');
   data.mp-=15;damage=20+data.stats.int*3+Math.floor(data.stats.agi/2)+(data.skills.includes('focus')?10:0)+(gearById(data.equipment?.accessory)?.value||0)*2;
  }else{
   if(data.stamina<10)return notify('NOT ENOUGH STAMINA');
   data.stamina-=10;damage=8+data.stats.str*2+data.stats.agi+(data.skills.includes('swift')?5:0)+(gearById(data.equipment?.weapon)?.value||0)*2+(gearById(data.equipment?.boots)?.value||0);
  }
  d.enemyHp=Math.max(0,d.enemyHp-damage);
  if(d.enemyHp<=0){
   d.status='won';const rewardXp=150+level()*25,rewardCoins=25+level()*5;
   data.xp+=rewardXp;data.coins+=rewardCoins;data.inventory=data.inventory||[];data.inventory.push({name:'DUNGEON CORE',date:today()});data.dungeonClearDate=today();
   data.hp=Math.min(100+data.stats.vit*5,data.hp+15);
   dungeonLog('VICTORY. '+damage+' damage dealt. Reward: '+rewardXp+' XP, '+rewardCoins+' coins and 1 Dungeon Core.');
   notify('DUNGEON CLEARED · REWARDS ACQUIRED');beep('clear');
  }else{
   dungeonLog((skill?'SKILL':'ATTACK')+' dealt '+damage+' damage. Enemy HP: '+d.enemyHp+'/'+d.enemyMax+'.');
   enemyTurn();
  }
  save();render();
 }
 $('enterDungeon').addEventListener('click',enterDungeon);
 $('playerAttack').addEventListener('click',()=>playerMove(false));
 $('playerSkill').addEventListener('click',()=>playerMove(true));
 $('retreatDungeon').addEventListener('click',()=>{data.dungeon.status='lost';data.hp=0;dungeonLog('RETREAT CONFIRMED. Recover before entering another gate.');save();render();notify('DUNGEON RETREATED')});
 $('recoverPlayer').addEventListener('click',()=>{
  const maxHp=100+data.stats.vit*5,maxMp=50+data.stats.int*3,maxStamina=100+data.stats.agi*2;
  data.hp=maxHp;data.mp=maxMp;data.stamina=maxStamina;
  if(data.dungeon.status==='lost')data.dungeon={status:'idle',enemyHp:0,enemyMax:0,enemyName:'SHADOW BEAST'};
  dungeonLog('RECOVERY COMPLETE. HP, MP AND STAMINA RESTORED.');
  save();render();notify('PLAYER RECOVERED');
 });
 $('saveHealth').addEventListener('click',()=>{const h=Number($('height').value),w=Number($('weight').value);if(h<80||h>250||w<20||w>300)return notify('Enter valid height and weight.');data.height=h;data.weight=w;save();render();notify('HEALTH DATA UPDATED')});
 $('photoInput').addEventListener('change',e=>{const f=e.target.files[0];if(!f)return;if(!f.type.startsWith('image/'))return notify('Choose an image file.');if(f.size>2*1024*1024)return notify('Photo must be 2 MB or smaller.');const reader=new FileReader();reader.onload=()=>{data.photos.unshift({data:reader.result,date:today()});save();render();notify('PROGRESS PHOTO SAVED LOCALLY')};reader.readAsDataURL(f);e.target.value=''});
 $('gallery').addEventListener('click',e=>{const i=e.target.dataset.deletePhoto;if(i===undefined)return;data.photos.splice(Number(i),1);save();render();notify('PHOTO DELETED')});
 save();render();
});