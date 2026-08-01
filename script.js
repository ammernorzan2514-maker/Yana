// Ambient falling petals
const petalField = document.getElementById('petalField');
const petalEmojis = ['🌸', '🌺', '💮', '🏵️'];

for (let i = 0; i < 15; i++) {
  const p = document.createElement('div');
  p.className = 'petal';
  p.textContent = petalEmojis[Math.floor(Math.random() * petalEmojis.length)];
  p.style.left = Math.random() * 100 + 'vw';
  p.style.setProperty('--drift', (Math.random() * 80 - 40) + 'px');
  p.style.animationDuration = (8 + Math.random() * 10) + 's';
  p.style.animationDelay = (Math.random() * 10) + 's';
  p.style.fontSize = (14 + Math.random() * 14) + 'px';
  petalField.appendChild(p);
}

const screens = {
  welcome: document.getElementById('screen-welcome'),
  question: document.getElementById('screen-question'),
  celebrate: document.getElementById('screen-celebrate'),
};

// KESAN KELIPAN / TRANSISI SKRIN CINEMATIC
function showScreen(name) {
  const activeScreen = document.querySelector('.screen.active');
  
  if (activeScreen) {
    // Animasi Zoom Out & Fade Out untuk skrin semasa
    activeScreen.style.opacity = '0';
    activeScreen.style.transform = 'scale(1.1)';
    
    setTimeout(() => {
      activeScreen.classList.remove('active');
      activeScreen.style.transform = ''; // reset transform
      
      // Papar skrin baru dengan animasi Smooth Zoom In
      const targetScreen = screens[name];
      targetScreen.classList.add('active');
    }, 400); // Masa tunggu transisi
  } else {
    screens[name].classList.add('active');
  }
}

document.getElementById('startBtn').addEventListener('click', () => {
  showScreen('question');
});

// Logic Button Yes & No
const yesBtn = document.getElementById('yesBtn');
const noBtn = document.getElementById('noBtn');
const choiceRow = document.getElementById('choiceRow');
const hint = document.getElementById('hint');
const myAudio = document.getElementById('myAudio');
let noClicks = 0;

function dodgeNo() {
  noClicks++;
  hint.classList.add('show');
  
  // Butang Yes membesar dengan pantas & menutupi skrin
  let yesScale = Math.min(25, 1 + noClicks * 1.5);
  let noScale = Math.max(0.2, 1 - noClicks * 0.15);

  yesBtn.style.transform = `scale(${yesScale})`;
  yesBtn.style.zIndex = "100"; 
  noBtn.style.transform = `scale(${noScale})`;

  if (noClicks >= 2) {
    noBtn.classList.add('dodge');
    const rowRect = choiceRow.getBoundingClientRect();
    const maxX = Math.max(20, rowRect.width - 80);
    const maxY = Math.max(20, rowRect.height - 40);
    const randX = Math.random() * maxX - maxX / 2;
    const randY = Math.random() * maxY - maxY / 2;
    noBtn.style.left = `calc(50% + ${randX}px)`;
    noBtn.style.top = `calc(50% + ${randY}px)`;
  }
  if (noClicks >= 6) {
    noBtn.style.opacity = Math.max(0.1, 1 - (noClicks - 6) * 0.2);
  }
}

noBtn.addEventListener('click', dodgeNo);
noBtn.addEventListener('mouseenter', () => { if (noClicks >= 1) dodgeNo(); });

yesBtn.addEventListener('click', () => {
  showScreen('celebrate');
  buildGarden();
  
  if (myAudio) {
    myAudio.play().catch(error => {
      console.log("Autoplay blocked by browser:", error);
    });
  }
});

// ---- 100 FLOWERS GENERATOR ----
let flowerUID = 0;

function petalSVG(cx, cy, angleDeg, gradId) {
  return `
    <g class="petal-shape">
      <ellipse cx="${cx}" cy="${cy}" rx="13" ry="25" fill="url(#${gradId})"/>
    </g>`;
}

function makeFlower(leftPct, bottomPos, delay, scale, palette, petalCount, zIndex) {
  const [petalOuter, petalInner, centerColor, stemColor] = palette;
  const uid = 'g' + (flowerUID++);
  const angles = Array.from({ length: petalCount }, (_, i) => i * (360 / petalCount));
  
  const svg = `
  <svg width="150" height="230" viewBox="0 0 150 230" style="position:absolute;left:0;bottom:0;overflow:visible;">
    <defs>
      <radialGradient id="${uid}" cx="50%" cy="30%" r="75%">
        <stop offset="0%" stop-color="${petalInner}"/>
        <stop offset="100%" stop-color="${petalOuter}"/>
      </radialGradient>
    </defs>
    <line x1="75" y1="230" x2="75" y2="125" stroke="${stemColor}" stroke-width="4" stroke-linecap="round"/>
    <path d="M75 195 C58 184, 47 168, 58 157" stroke="${stemColor}" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M75 172 C92 161, 101 148, 93 137" stroke="${stemColor}" stroke-width="3" fill="none" stroke-linecap="round"/>
    <g transform="translate(75,98)">
      ${angles.map(angle => `
        <g transform="rotate(${angle})">
          ${petalSVG(0, -26, angle, uid)}
        </g>`).join('')}
      <circle cx="0" cy="0" r="12" fill="${centerColor}"/>
      <circle cx="0" cy="0" r="12" fill="none" stroke="#ffffff55" stroke-width="1"/>
    </g>
  </svg>`;
  
  const wrap = document.createElement('div');
  wrap.className = 'flower';
  wrap.style.left = `calc(${leftPct}% - 75px)`;
  wrap.style.bottom = bottomPos;
  wrap.style.zIndex = zIndex;
  wrap.style.setProperty('--final-scale', scale);
  wrap.style.animationDelay = delay + 's';
  wrap.innerHTML = svg;
  
  return wrap;
}

function buildGarden() {
  const garden = document.getElementById('garden');
  garden.innerHTML = '';

  const palettes = [
    ['#D9607A', '#FCE3E8', '#C79A5B', '#5F8259'],
    ['#7A2E45', '#E8879C', '#F4E7C9', '#4F7350'],
    ['#EFA8C4', '#FFF6EE', '#B8763F', '#6B9068'],
    ['#C79A5B', '#FDF1DA', '#7A2E45', '#57784F'],
    ['#B04C63', '#F6D3D9', '#FBEFD9', '#3F6B44'],
    ['#F2C6D6', '#FFFFFF', '#D9607A', '#5F8259'],
    ['#8E3B57', '#F0A6BE', '#FCE3E8', '#496B4C'],
  ];

  const rows = 10;
  const cols = 10;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cellWidth = 100 / cols;
      const cellHeight = 100 / rows;

      const leftPct = (c * cellWidth) + (Math.random() * (cellWidth * 0.9));
      const bottomPct = (r * cellHeight) + (Math.random() * (cellHeight * 0.9));

      const depth = 1 - (bottomPct / 100); 
      const scale = 0.3 + (depth * 0.7) + (Math.random() * 0.15); 
      const zIndex = Math.floor(depth * 1000); 

      const petals = [5, 6, 7, 8][Math.floor(Math.random() * 4)];
      const palette = palettes[Math.floor(Math.random() * palettes.length)];
      const delay = Math.random() * 2.2; 

      const flower = makeFlower(leftPct, bottomPct + 'vh', delay, scale, palette, petals, zIndex);

      if (bottomPct > 60) {
        flower.style.opacity = (0.75 + depth * 0.25).toString();
      }

      garden.appendChild(flower);
    }
  }

  // Sparkles
  for (let i = 0; i < 25; i++) {
    const s = document.createElement('div');
    s.className = 'sparkle';
    s.textContent = Math.random() > 0.5 ? '✨' : '💗';
    s.style.left = Math.random() * 100 + 'vw';
    s.style.top = Math.random() * 100 + 'vh';
    s.style.fontSize = (10 + Math.random() * 14) + 'px';
    s.style.animationDelay = (Math.random() * 2) + 's';
    garden.appendChild(s);
  }

  // Butterflies
  const butterflies = ['🦋', '🦋', '🦋', '🦋'];
  butterflies.forEach((b, i) => {
    const bf = document.createElement('div');
    bf.textContent = b;
    bf.style.position = 'absolute';
    bf.style.left = (10 + Math.random() * 80) + 'vw';
    bf.style.top = (10 + Math.random() * 80) + 'vh';
    bf.style.fontSize = '22px';
    bf.style.zIndex = 2000;
    bf.style.animation = `sway ${2.5 + Math.random()}s ease-in-out infinite`;
    bf.style.animationDelay = (i * 0.4) + 's';
    garden.appendChild(bf);
  });

  launchConfetti();
}

function launchConfetti() {
  const stageScreen = document.querySelector('.celebrate');
  const items = ['🎀', '💕', '🌸', '✨', '💗', '🎉'];
  for (let i = 0; i < 35; i++) {
    const c = document.createElement('div');
    c.className = 'confetti';
    c.textContent = items[Math.floor(Math.random() * items.length)];
    c.style.left = Math.random() * 100 + 'vw';
    c.style.fontSize = (12 + Math.random() * 14) + 'px';
    c.style.animationDuration = (2.5 + Math.random() * 2) + 's';
    c.style.animationDelay = (Math.random() * 1) + 's';
    stageScreen.appendChild(c);
    setTimeout(() => c.remove(), 6000);
  }
}