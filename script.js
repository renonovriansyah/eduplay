// ===== script.js (final, lengkap) =====

// elemen DOM utama
const gameArea = document.getElementById('game-area');
const popup = document.getElementById('popup');
const popupMessage = document.getElementById('popup-message');
const popupAnimation = document.getElementById('popup-animation');
const popupHome = document.getElementById('popup-home');
const popupNext = document.getElementById('popup-next');
const popupRetry = document.getElementById('popup-retry');
const toggleSoundBtn = document.getElementById('toggle-sound');
const correctSound = document.getElementById('correct-sound');
const wrongSound = document.getElementById('wrong-sound');
const levelsUl = document.getElementById('levels');

let currentLevel = 1;
let starsEarned = Array(101).fill(0);
let levelUnlocked = Array(101).fill(false);
levelUnlocked[1] = true;
let soundOn = true;
let startTime;

// emoji pool (digunakan untuk generate soal)
const EMOJIS = ['🍎','🍊','🍌','🍇','🍓','🐶','🐱','🚗','🚀','🛵'];

// ===== util =====
function getRandomInt(min,max){ return Math.floor(Math.random()*(max-min+1))+min; }
function shuffleArray(array){ return array.sort(()=>Math.random()-0.5); }

// ===== generate soal (tetap fungsi asli) =====
function generateQuestion(level){
  const numItems = Math.min(2 + Math.floor(level/10), 4);
  const items = shuffleArray(EMOJIS).slice(0,numItems);
  const values = {};
  items.forEach(i => values[i] = getRandomInt(1,10));

  const equations = items.map(i=>{
    const qty = getRandomInt(2,6);
    const total = qty * values[i];
    return {emoji:i, qty, total};
  });

  const selectedItems = shuffleArray(items).slice(0, Math.min(items.length,3));
  const mainQuestion = selectedItems.map(i=>{
    const qty = getRandomInt(1,3);
    return {emoji:i, qty};
  });

  let correctAnswer = mainQuestion.reduce((sum,obj)=>{
    return sum + obj.qty * values[obj.emoji];
  },0);

  let options = [correctAnswer];
  while(options.length<4){
    let fake = correctAnswer + getRandomInt(-5,5);
    if(fake!==correctAnswer && !options.includes(fake)){
      options.push(fake);
    }
  }
  options = shuffleArray(options);

  return {equations, mainQuestion, correctAnswer, options};
}

// ===== render level (tetap sesuai fungsi) =====
function renderLevel(level){
  // clear
  gameArea.innerHTML='';

  // Timer
  const timerP = document.createElement('p');
  timerP.id = 'timer';
  timerP.textContent = 'Waktu: 60s';
  gameArea.appendChild(timerP);

  let timeLeft = 60;
  startTime = Date.now();
  const q = generateQuestion(level);

  const timerInterval = setInterval(()=>{
    timeLeft--;
    timerP.textContent = `Waktu: ${timeLeft}s`;
    if(timeLeft<=0){
      clearInterval(timerInterval);
      showPopup(false);
    }
  },1000);

  // Persamaan (tampilkan sebagai icon berulang untuk bagian kiri)
  const eqDiv = document.createElement('div');
  eqDiv.classList.add('equations');
  q.equations.forEach(eq=>{
    const p = document.createElement('p');
    // contoh: 3 jeruk = 12 -> tampil sebagai 🍊🍊🍊 = 12
    const icons = eq.emoji.repeat(eq.qty);
    p.textContent = `${icons} = ${eq.total}`;
    eqDiv.appendChild(p);
  });
  gameArea.appendChild(eqDiv);

  // Soal utama tetap format awal, tapi tampilkan icon berulang (bukan "3 🍊")
  const questionP = document.createElement('p');
  // gabungkan icon berulang dengan ' + ' mis. 🍊🍊 + 🚗
  const questionText = q.mainQuestion.map(obj=> obj.emoji.repeat(obj.qty) ).join(' + ');
  questionP.textContent = `Berapa ${questionText} ?`;
  gameArea.appendChild(questionP);

  // Pilihan ganda
  const optionsDiv = document.createElement('div');
  optionsDiv.classList.add('options');
  q.options.forEach(opt=>{
    const btn = document.createElement('div');
    btn.classList.add('option');
    btn.textContent = opt;
    btn.onclick = ()=>{
      clearInterval(timerInterval);
      checkAnswer(opt,q.correctAnswer);
    };
    optionsDiv.appendChild(btn);
  });
  gameArea.appendChild(optionsDiv);
}

// ===== check answer (tetap) =====
function checkAnswer(selected,correct){
  const timeTaken = (Date.now()-startTime)/1000;
  if(selected === correct){
    let stars = timeTaken<15?3: timeTaken<30?2:1;
    starsEarned[currentLevel] = stars;
    levelUnlocked[currentLevel+1]=true;
    saveProgress();
    showPopup(true,stars);
  } else {
    showPopup(false);
  }
}

// ===== show popup (revisi tampilan saja) =====
function showPopup(correct,stars=0){
  popup.classList.remove('hidden');
  // kontrol tombol tampil
  const popupNext = document.getElementById('popup-next');
  const popupRetry = document.getElementById('popup-retry');
  popupNext.style.display = correct ? 'inline-block' : 'none';
  popupRetry.style.display = correct ? 'none' : 'inline-block';

  popupMessage.textContent = correct ? `Hebat!` : 'Yah, coba lagi 😢';
  popupAnimation.innerHTML = ''; // bersihkan area animasi

  if(correct){
    // tampilkan bintang icon (visual), tepuk tangan, dan jalankan confetti meledak
    const clap = document.createElement('div');
    clap.className = 'clap';
    clap.textContent = '👏';
    clap.style.fontSize = '2rem';
    popupAnimation.appendChild(clap);

    const starsDiv = document.createElement('div');
    starsDiv.style.marginTop = '8px';
    starsDiv.style.fontSize = '1.8rem';
    starsDiv.textContent = '⭐'.repeat(stars);
    popupAnimation.appendChild(starsDiv);

    // jalankan confetti explode
    launchConfetti();

    // play sound dengan reset posisi supaya dapat diputar berulang
    if(soundOn){ correctSound.currentTime = 0; correctSound.play().catch(()=>{}); }
  } else {
  // visual sedih: wajah sedih + air mata animasi
  const sad = document.createElement('div');
  sad.textContent = '😢';
  sad.style.fontSize = '2.6rem';
  popupAnimation.appendChild(sad);

  // beberapa tetes air animasi
  for(let i=0;i<3;i++){
    const drop = document.createElement('div');
    drop.className = 'sad-drop';
    drop.textContent = '💧';
    drop.style.animationDelay = `${i*0.3}s`;
    popupAnimation.appendChild(drop);
  }

  if(soundOn){ wrongSound.currentTime = 0; wrongSound.play().catch(()=>{}); }
}


  renderLevelList();
}

// ===== confetti explode (DOM-based pieces) =====
function launchConfetti(){
  // remove any existing pieces first
  // create pieces inside popupAnimation, positioned absolute relative to popup-content
  const container = popupAnimation;
  // create each piece and animate using CSS custom properties + keyframes
  for(let i=0;i<40;i++){
    const piece = document.createElement('div');
    piece.className = 'confetti-piece';
    // random color
    piece.style.background = `hsl(${Math.random()*360},70%,60%)`;
    // set random end translation via CSS variables
    const x = (Math.random()-0.5) * (Math.random()*300);
    const y = (Math.random()-0.2) * (Math.random()*300) * -1; // bias upward
    piece.style.setProperty('--x', `${x}px`);
    piece.style.setProperty('--y', `${y}px`);
    // position at center of popupAnimation
    piece.style.left = '50%';
    piece.style.top = '50%';
    piece.style.position = 'absolute';
    container.appendChild(piece);
    // remove after animation completes (1s)
    setTimeout(()=> {
      piece.remove();
    }, 1000 + Math.random()*300);
  }
}

// ===== render daftar level (tetap) =====
function renderLevelList(){
  levelsUl.innerHTML='';
  for(let i=1;i<=100;i++){
    const li = document.createElement('li');
    li.textContent = `Level ${i} ${starsEarned[i]? '⭐'.repeat(starsEarned[i]): ''}`;
    li.style.color = levelUnlocked[i] ? 'black':'gray';
    li.style.cursor = levelUnlocked[i] ? 'pointer':'not-allowed';
    li.onclick = ()=>{
      if(levelUnlocked[i]){
        currentLevel = i;
        popup.classList.add('hidden');
        renderLevel(currentLevel);
      }
    };
    levelsUl.appendChild(li);
  }
}

// ===== event listeners popup hasil (tetap) =====
popupHome.onclick = ()=>{
  popup.classList.add('hidden');
  currentLevel=1;
  renderLevel(currentLevel);
};
popupNext.onclick = ()=>{
  currentLevel++;
  popup.classList.add('hidden');
  renderLevel(currentLevel);
};
popupRetry.onclick = ()=>{
  popup.classList.add('hidden');
  renderLevel(currentLevel);
};
toggleSoundBtn.onclick = ()=>{
  soundOn = !soundOn;
  toggleSoundBtn.textContent = soundOn? '🔊 ON':'🔇 OFF';
  // make text/icon color black so visible per request
  toggleSoundBtn.style.color = 'black';
};

// ===== LocalStorage (tetap) =====
function saveProgress(){
  localStorage.setItem('starsEarned', JSON.stringify(starsEarned));
  localStorage.setItem('levelUnlocked', JSON.stringify(levelUnlocked));
}
function loadProgress(){
  const stars = localStorage.getItem('starsEarned');
  const unlocked = localStorage.getItem('levelUnlocked');
  if(stars) starsEarned = JSON.parse(stars);
  if(unlocked) levelUnlocked = JSON.parse(unlocked);
}

// ===== Reset confirm handlers (tetap) =====
const resetOverlay = document.getElementById('reset-overlay');
const confirmResetBtn = document.getElementById('confirm-reset');
const cancelResetBtn = document.getElementById('cancel-reset');
const resetProgressBtn = document.getElementById('reset-progress');

resetProgressBtn.onclick = () => { resetOverlay.classList.remove('hidden'); };
cancelResetBtn.onclick = () => { resetOverlay.classList.add('hidden'); };
confirmResetBtn.onclick = () => {
  localStorage.removeItem('starsEarned');
  localStorage.removeItem('levelUnlocked');
  starsEarned = Array(101).fill(0);
  levelUnlocked = Array(101).fill(false);
  levelUnlocked[1] = true;
  currentLevel = 1;
  renderLevelList();
  renderLevel(currentLevel);
  resetOverlay.classList.add('hidden');
};

// ===== Init =====
loadProgress();
renderLevelList();
renderLevel(currentLevel);

// ensure lucide icons (if used) render
if(typeof lucide !== 'undefined' && typeof lucide.createIcons === 'function'){
  try{ lucide.createIcons(); }catch(e){}
}
