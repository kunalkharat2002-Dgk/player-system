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
  const SOUND_KEY = 'playerSystemSfx';
  let soundEnabled = localStorage.getItem(SOUND_KEY) !== 'off';
  let audioContext;

  function playSound(type){
    if (!soundEnabled) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      audioContext = audioContext || new AudioCtx();
      if (audioContext.state === 'suspended') audioContext.resume();
      const patterns = {
        quest: [[660,0],[880,0.11]],
        bonus: [[523,0],[659,0.12],[784,0.24],[1047,0.36]],
        level: [[440,0],[587,0.12],[784,0.24],[988,0.36],[1175,0.48]],
        update: [[740,0],[988,0.12]],
        toggle: [[600,0]]
      };
      (patterns[type] || patterns.quest).forEach(([frequency, delay]) => {
        const oscillator = audioContext.createOscillator();
        const gain = audioContext.createGain();
        const start = audioContext.currentTime + delay;
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(frequency, start);
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(0.12, start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.16);
        oscillator.connect(gain);
        gain.connect(audioContext.destination);
        oscillator.start(start);
        oscillator.stop(start + 0.18);
      });
    } catch (error) { /* Optional audio: the app remains usable silently. */ }
  }

  const soundToggle = $('soundToggle');
  function renderSoundToggle(){
    soundToggle.textContent = soundEnabled ? 'SFX: ON' : 'SFX: OFF';
    soundToggle.setAttribute('aria-pressed', String(soundEnabled));
  }
  soundToggle.addEventListener('click', () => {
    soundEnabled = !soundEnabled;
    localStorage.setItem(SOUND_KEY, soundEnabled ? 'on' : 'off');
    renderSoundToggle();
    if (soundEnabled) playSound('toggle');
    notify(soundEnabled ? 'SYSTEM SOUNDS ENABLED' : 'SYSTEM SOUNDS MUTED');
  });
  renderSoundToggle();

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
    save(); render(); notify('Player identity updated.'); playSound('update');
  });
  checks.forEach(check => check.addEventListener('change', () => {
    const before = Math.floor(data.xp / 1000);
    if (check.checked && !data.completed.includes(check.value)) {
      data.completed.push(check.value);
      data.xp += 50;
      notify('+50 XP QUEST COMPLETE');
      playSound('quest');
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
      playSound('bonus');
    }
    if (Math.floor(data.xp / 1000) > before) { notify('LEVEL UP! NEW LEVEL UNLOCKED'); playSound('level'); }
    save(); render();
  }));
  save();
  render();
});
