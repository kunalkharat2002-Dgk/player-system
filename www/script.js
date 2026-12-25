document.addEventListener('DOMContentLoaded', () => {
  const KEY = 'playerSystemV24';
  const today = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  };
  const fresh = () => ({name:'PLAYER', xp:0, completed:[], date:today(), bonusDate:''});
  let data;
  try { data = JSON.parse(localStorage.getItem(KEY)) || fresh(); } catch { data = fresh(); }
  if (data.date !== today()) {
    data.completed = [];
    data.date = today();
  }
  const $ = id => document.getElementById(id);
  const checks = [...document.querySelectorAll('.quest-check')];
  let toastTimer;

  function save(){ localStorage.setItem(KEY, JSON.stringify(data)); }
  function notify(message){
    $('toast').textContent = message;
    $('toast').classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => $('toast').classList.remove('show'), 2200);
  }
  function render(){
    $('playerName').textContent = data.name || 'PLAYER';
    $('nameInput').value = data.name || '';
    const level = Math.floor(data.xp / 1000) + 1;
    const within = data.xp % 1000;
    $('level').textContent = String(level).padStart(2,'0');
    $('rank').textContent = level >= 10 ? 'S-RANK' : level >= 5 ? 'C-RANK' : 'E-RANK';
    $('xpText').textContent = `${within} / 1000 XP`;
    $('xpBar').style.width = `${within / 10}%`;
    $('questCount').textContent = `${data.completed.length} / 4`;
    checks.forEach(check => {
      check.checked = data.completed.includes(check.value);
      check.closest('.quest').classList.toggle('done', check.checked);
    });
  }
  $('saveName').addEventListener('click', () => {
    const name = $('nameInput').value.trim();
    if (!name) return notify('Enter a player name first.');
    data.name = name;
    save(); render(); notify('Player identity updated.');
  });
  checks.forEach(check => check.addEventListener('change', () => {
    const before = Math.floor(data.xp / 1000);
    if (check.checked && !data.completed.includes(check.value)) {
      data.completed.push(check.value);
      data.xp += 50;
      notify('+50 XP QUEST COMPLETE');
    } else if (!check.checked && data.completed.includes(check.value)) {
      data.completed = data.completed.filter(x => x !== check.value);
      data.xp = Math.max(0, data.xp - 50);
      if (data.bonusDate === today()) data.bonusDate = '';
      notify('Quest unchecked. 50 XP removed.');
    }
    if (data.completed.length === 4 && data.bonusDate !== today()) {
      data.xp += 200;
      data.bonusDate = today();
      notify('DAILY MISSION COMPLETE: +200 BONUS XP');
    }
    if (Math.floor(data.xp / 1000) > before) notify('LEVEL UP! NEW LEVEL UNLOCKED');
    save(); render();
  }));
  save();
  render();
});
