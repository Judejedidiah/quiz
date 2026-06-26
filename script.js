const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
let W, H;

function resize() {
  W = canvas.width = window.innerWidth;
  H = canvas.height = window.innerHeight;
}
resize();
window.addEventListener('resize', resize);

const stars = [];
const NUM_STARS = 380;

class Star {
  constructor() { this.reset(true); }
  reset(init) {
    this.x = Math.random() * W;
    this.y = Math.random() * H;
    this.size = Math.random() * 2.0 + 0.2;
    this.baseOpacity = Math.random() * 0.7 + 0.15;
    this.opacity = this.baseOpacity;
    this.twinkleSpeed = Math.random() * 0.018 + 0.004;
    this.twinklePhase = Math.random() * Math.PI * 2;
    const goldVariants = [0, 5, 10, -5, 15, -10];
    this.hueShift = goldVariants[Math.floor(Math.random() * goldVariants.length)];
    if (!init) { this.x = Math.random() * W; this.y = -2; }
  }
  update() {
    this.twinklePhase += this.twinkleSpeed;
    this.opacity = this.baseOpacity * (0.55 + 0.45 * Math.sin(this.twinklePhase));
    if (this.y > H + 2) this.reset(false);
  }
  draw() {
    const alpha = Math.max(0, Math.min(1, this.opacity));
    const r = 232 + this.hueShift;
    const g = 180 + this.hueShift * 0.5;
    const b = 184;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(' + r + ',' + g + ',' + b + ',' + alpha + ')';
    ctx.fill();
    if (this.size > 1.0) {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size * 3, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(' + r + ',' + g + ',' + b + ',' + (alpha * 0.04) + ')';
      ctx.fill();
    }
  }
}

for (let i = 0; i < NUM_STARS; i++) stars.push(new Star());

class ShootingStar {
  constructor() { this.reset(); }
  reset() { this.active = false; this.timer = Math.random() * 200 + 80; }
  spawn() {
    this.active = true;
    this.x = Math.random() * W * 0.85 + W * 0.05;
    this.y = Math.random() * H * 0.25 + 5;
    const angle = Math.PI / 4 + Math.random() * Math.PI / 7;
    this.speed = 10 + Math.random() * 6;
    this.vx = Math.cos(angle) * this.speed;
    this.vy = Math.sin(angle) * this.speed;
    this.opacity = 0.6 + Math.random() * 0.3;
    this.trail = [];
  }
  update() {
    if (!this.active) { this.timer--; if (this.timer <= 0) this.spawn(); return; }
    this.trail.push({ x: this.x, y: this.y });
    if (this.trail.length > 20) this.trail.shift();
    this.x += this.vx; this.y += this.vy;
    this.opacity -= 0.006;
    if (this.opacity <= 0 || this.x > W + 50 || this.y > H + 50) this.reset();
  }
  draw() {
    if (!this.active) return;
    for (let i = 0; i < this.trail.length; i++) {
      const p = this.trail[i];
      const a = (i / this.trail.length) * this.opacity * 0.3;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 0.6, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(245, 224, 195, ' + a + ')';
      ctx.fill();
    }
    if (this.trail.length > 0) {
      const grad = ctx.createLinearGradient(
        this.x, this.y,
        this.x - this.vx * 0.4, this.y - this.vy * 0.4
      );
      grad.addColorStop(0, 'rgba(232, 180, 184, ' + (this.opacity * 0.9) + ')');
      grad.addColorStop(0.4, 'rgba(245, 224, 195, ' + (this.opacity * 0.4) + ')');
      grad.addColorStop(1, 'rgba(245, 224, 195, 0)');
      ctx.beginPath();
      ctx.moveTo(this.x, this.y);
      ctx.lineTo(this.x - this.vx * 0.4, this.y - this.vy * 0.4);
      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(this.x, this.y, 1.6, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 248, 240, ' + (this.opacity * 0.9) + ')';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(this.x, this.y, 3, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(232, 180, 184, ' + (this.opacity * 0.08) + ')';
    ctx.fill();
  }
}

const shootingStars = [];
for (let i = 0; i < 3; i++) shootingStars.push(new ShootingStar());

function animate() {
  ctx.clearRect(0, 0, W, H);
  const grad = ctx.createRadialGradient(W * 0.5, H * 0.35, 0, W * 0.5, H * 0.35, W * 0.75);
  grad.addColorStop(0, '#1a1510');
  grad.addColorStop(0.35, '#0e0c08');
  grad.addColorStop(1, '#080604');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);
  stars.forEach(function(s) { s.update(); s.draw(); });
  shootingStars.forEach(function(s) { s.update(); s.draw(); });
  requestAnimationFrame(animate);
}
animate();

const loveMessages = [
  'In a universe full of chaos, you are my constant.\n<span class="subtitle">\u2014 and I will always find my way back to you</span>',
  'I loved you the moment I saw you.\n<span class="subtitle">I\'ve just been spending the rest of my life proving it.</span>',
  'Every star in the sky is just light traveling toward me.\n<span class="subtitle">But you \u2014 you actually arrived.</span>',
  'Some souls just recognize each other.\n<span class="subtitle">I\'d find you in any life, any universe, any time.</span>',
  'You are the kind of beautiful that outshines everything.\n<span class="subtitle">And you don\'t even realize it.</span>',
  'Before you, I thought I knew what love was.\n<span class="subtitle">Then you showed me it was something far greater than I ever imagined.</span>',
  'If I could give you one gift, it would be this:\n<span class="subtitle">to see yourself through my eyes \u2014 and finally know how extraordinary you are.</span>',
  'You\'re not just the person I want to wake up next to.\n<span class="subtitle">You\'re the person I want to dream with, grow with, and build a life with.</span>',
];

const letters = ['A', 'B', 'C', 'D'];

const questions = [
  {
    q: 'What was the exact moment you felt something real between us?',
    options: [
      'The first time we really talked, just the two of us',
      'That moment you caught me looking at you and smiled',
      'When we first laughed together until it hurt',
      'That quiet moment when everything just felt right'
    ],
    response: 'I felt it the moment I saw you. But when I realized you felt it too \u2014 that changed everything.'
  },
  {
    q: 'If you could preserve one memory with me forever, which would it be?',
    options: [
      'Our first real conversation',
      'One of our adventures together',
      'A quiet night just being together',
      'The moment everything changed between us'
    ],
    response: 'Any moment with you is worth preserving. But I\'d choose the one where I knew \u2014 without a doubt \u2014 that I never wanted another moment without you.'
  },
  {
    q: 'What\'s something you\'ve never told anyone, but you\'d trust me with?',
    options: [
      'A secret dream you\'ve never shared',
      'A fear you\'ve never admitted out loud',
      'A memory that shaped who you are',
      'Something you love about yourself that you\'ve never said'
    ],
    response: 'Whatever it is, I\'ll hold it like the most precious thing in the world \u2014 because it\'s yours, and that makes it sacred.'
  },
  {
    q: 'If our love were a constellation in the night sky, what would it be called?',
    options: [
      'The Eternal Embrace',
      'The Two That Became One',
      'The Infinite Us',
      'The Forever Star'
    ],
    response: 'Whatever name you choose, I want it written in gold across the sky for all of eternity.'
  },
  {
    q: 'What do you think is the thing I love most about you?',
    options: [
      'The way you laugh \u2014 completely and without holding back',
      'The way you look at me like I\'m the only one in the world',
      'Your kindness \u2014 the way you care about everything and everyone',
      'How completely, unapologetically real you are with me'
    ],
    response: 'All of you. Every single part. But if I had to choose one \u2014 it\'s the way you make even the quietest moments feel golden.'
  },
  {
    q: 'If we could disappear anywhere in the world together, where would we go?',
    options: [
      'A quiet cabin hidden in the mountains',
      'A beach under a million stars',
      'A city pulsing with life and light',
      'Somewhere we\'ve never been \u2014 just us and the unknown'
    ],
    response: 'As long as your hand is in mine, anywhere is home.'
  },
  {
    q: 'What\'s the smallest thing I do that makes you feel the most loved?',
    options: [
      'The way I say goodnight, like it means more than just words',
      'When I remember the tiny details you think I\'ve forgotten',
      'How I reach for your hand without even thinking',
      'The way I look at you when you\'re not looking back'
    ],
    response: 'I\'ll never stop doing all of them. Every single day. For the rest of our lives.'
  },
  {
    q: 'Close your eyes. Imagine us five years from now \u2014 what do you see?',
    options: [
      'Us laughing in our own little corner of the world',
      'Traveling, exploring, discovering everything together',
      'Building something beautiful with our own hands',
      'Just us \u2014 still looking at each other exactly the same way'
    ],
    response: 'As long as you\'re in that picture, it\'s the most beautiful future I could ever imagine.'
  },
  {
    q: 'If our story had a soundtrack, what song would play over our happiest moments?',
    options: [
      'Something classic and timeless \u2014 like what we have',
      'A song that only we know \u2014 our secret melody',
      'Something that makes us both feel everything at once',
      'A song that takes you right back to the beginning'
    ],
    response: 'Our song would be one that never ends \u2014 just like us.'
  },
  {
    q: 'On a scale from this moment to infinity \u2014 how much do you love me?',
    options: [
      'More than all the stars scattered across the sky',
      'More than every word in every language ever spoken',
      'More than I could ever possibly put into words',
      'More than infinity itself \u2014 and then some'
    ],
    response: 'My answer? Greater than infinity. It always has been. It always will be. You are my forever.'
  }
];

const musicTracks = [
  {
    title: 'Perfect \u2014 Ed Sheeran',
    desc: 'A modern love ballad about finding the one',
    src: 'music/Ed Sheeran - Perfect.mp3',
    img: 'https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?w=600&h=400&fit=crop&auto=format'
  },
  {
    title: 'All of Me \u2014 John Legend',
    desc: 'A heartfelt declaration of unconditional love',
    src: 'music/John Legend - All of Me (Official Video).mp3',
    img: 'https://images.unsplash.com/photo-1518199266791-5375a83190b7?w=600&h=400&fit=crop&auto=format'
  },
  {
    title: "Can't Help Falling in Love \u2014 Elvis Presley",
    desc: 'One of the most iconic romantic songs ever recorded',
    src: 'music/Elvis Presley - Can t Help Falling in Love (Lyrics).mp3',
    img: 'https://images.unsplash.com/photo-1464692382104-7a422dbb109a?w=600&h=400&fit=crop&auto=format'
  },
  {
    title: 'A Thousand Years \u2014 Christina Perri',
    desc: 'A deeply emotional song about enduring love',
    src: 'music/Christina Perri - A Thousand Years Official Music Video.mp3',
    img: 'https://images.unsplash.com/photo-1504893524553-b855bce32c67?w=600&h=400&fit=crop&auto=format'
  }
];

let msgIndex = 0;
const msgEl = document.getElementById('love-message');
let msgInterval;

function showMessage(index) {
  msgEl.classList.remove('visible');
  setTimeout(function() {
    msgEl.innerHTML = loveMessages[index];
    msgEl.classList.add('visible');
  }, 300);
}


function startMessageRotation() {
  msgEl.style.transition = 'opacity 0.8s ease';
  showMessage(0);
  msgIndex = 1;
  msgInterval = setInterval(function() {
    if (!document.getElementById('landing').classList.contains('hidden')) {
      showMessage(msgIndex % loveMessages.length);
      msgIndex++;
    }
  }, 5000);
}
startMessageRotation();

let currentAudio = null;
let selectedTrackIndex = -1;

function showMusicSelect() {
  document.getElementById('landing').classList.add('hidden');
  document.getElementById('music-select').classList.remove('hidden');
  const grid = document.getElementById('music-grid');
  grid.innerHTML = '';

  musicTracks.forEach(function(track, i) {
    const card = document.createElement('div');
    card.className = 'music-card';
    card.style.backgroundImage = 'url(' + track.img + ')';
    card.innerHTML =
      '<div class="mc-overlay"></div>' +
      '<div class="mc-content">' +
      '<div class="mc-title">' + track.title + '</div>' +
      '<div class="mc-desc">' + track.desc + '</div>' +
      '<div class="mc-bar"></div>' +
      '</div>';
    card.dataset.index = i;
    card.addEventListener('click', function() { selectTrack(i); });
    grid.appendChild(card);
    setTimeout(function() { card.classList.add('visible'); }, 100 + i * 80);
  });
}

function selectTrack(index) {
  selectedTrackIndex = index;
  const cards = document.querySelectorAll('.music-card');
  cards.forEach(function(c) { c.classList.remove('selected'); });
  cards[index].classList.add('selected');

  if (currentAudio) {
    currentAudio.pause();
    currentAudio = null;
  }

  currentAudio = new Audio(musicTracks[index].src);
  currentAudio.loop = true;
  currentAudio.volume = 0.4;
  currentAudio.play().catch(function() {});

  document.getElementById('start-quiz-btn').disabled = false;

  document.getElementById('np-text').textContent = musicTracks[index].title;
  document.getElementById('now-playing').classList.add('visible');
}

document.getElementById('begin-btn').addEventListener('click', function() {
  clearInterval(msgInterval);
  showMusicSelect();
});

document.getElementById('start-quiz-btn').addEventListener('click', function() {
  document.getElementById('music-select').classList.add('hidden');
  document.getElementById('quiz').classList.remove('hidden');
  showQuestion(0);
});

document.getElementById('proposal-yes').addEventListener('click', function() {
  document.getElementById('proposal').classList.add('hidden');
  document.getElementById('celebration').classList.remove('hidden');
  startCelebration();
});

document.getElementById('proposal-no').addEventListener('click', function() {
  document.getElementById('proposal').classList.add('hidden');
  document.getElementById('sad').classList.remove('hidden');
  startSad();
});

let questionIndex = 0;
let answered = false;
const qTextEl = document.getElementById('question-text');
const qCounterEl = document.getElementById('question-counter');
const optionsEl = document.getElementById('options-container');
const responseEl = document.getElementById('response-text');
const nextBtn = document.getElementById('next-btn');

function showQuestion(index) {
  answered = false;
  nextBtn.disabled = true;
  nextBtn.textContent = 'Choose an answer';
  responseEl.classList.remove('visible');
  responseEl.textContent = '';
  qTextEl.classList.remove('visible');
  optionsEl.innerHTML = '';

  setTimeout(function() {
    const q = questions[index];
    qTextEl.textContent = q.q;
    qCounterEl.textContent = 'Question ' + (index + 1) + ' of ' + questions.length;
    qTextEl.classList.add('visible');

    q.options.forEach(function(opt, i) {
      const div = document.createElement('div');
      div.className = 'option';
      div.innerHTML = '<span class="letter">' + letters[i] + '</span>' + opt;
      div.dataset.index = i;
      div.addEventListener('click', function() { selectOption(index, i); });
      optionsEl.appendChild(div);
      setTimeout(function() { div.classList.add('visible'); }, 150 + i * 60);
    });

    questionIndex = index;
  }, 300);
}

function selectOption(qIdx, optIdx) {
  if (answered) return;
  answered = true;

  const allOptions = optionsEl.querySelectorAll('.option');
  allOptions.forEach(function(el) { el.classList.remove('selected'); });
  allOptions[optIdx].classList.add('selected');

  setTimeout(function() {
    responseEl.textContent = questions[qIdx].response;
    responseEl.classList.add('visible');
    nextBtn.disabled = false;
    if (qIdx === questions.length - 1) {
      nextBtn.textContent = 'One More Thing\u2026';
    } else {
      nextBtn.textContent = 'Continue';
    }
  }, 400);
}

nextBtn.addEventListener('click', function() {
  if (questionIndex < questions.length - 1) {
    showQuestion(questionIndex + 1);
  } else {
    document.getElementById('quiz').classList.add('hidden');
    showProposal();
  }
});

function showProposal() {
  document.getElementById('proposal').classList.remove('hidden');
  document.getElementById('proposal-text').innerHTML =
    "You've already got my heart.<br>Would you make me the happiest guy<br>and be my girlfriend?";
}

let celebrationInterval = null;
let celebrationSparkleInterval = null;

function startCelebration() {
  document.getElementById('celebration-text').innerHTML =
    'She said yes\u2026\u2764\uFE0F';
  document.getElementById('celebration-sub').innerHTML =
    'This is the beginning of our forever.';
  document.getElementById('celebration-sub').classList.add('visible');

  setTimeout(function() {
    document.getElementById('celebration-text').classList.add('visible');
  }, 300);

  const container = document.getElementById('hearts-container');
  container.innerHTML = '';

  celebrationInterval = setInterval(function() {
    const heart = document.createElement('div');
    heart.className = 'heart-particle';
    heart.textContent = ['\u2764\uFE0F', '\uD83D\uDC9B', '\uD83D\uDC9A', '\uD83D\uDC99', '\uD83E\uDE78'][Math.floor(Math.random() * 4)];
    heart.style.left = (Math.random() * 90 + 5) + '%';
    heart.style.fontSize = (Math.random() * 1.5 + 1) + 'rem';
    heart.style.animationDuration = (Math.random() * 3 + 3) + 's';
    heart.style.animationDelay = '0s';
    container.appendChild(heart);
    setTimeout(function() { heart.remove(); }, 6000);
  }, 200);

  celebrationSparkleInterval = setInterval(function() {
    const sparkle = document.createElement('div');
    sparkle.className = 'sparkle-particle';
    sparkle.style.left = (Math.random() * 100) + '%';
    sparkle.style.top = (Math.random() * 100) + '%';
    sparkle.style.width = (Math.random() * 4 + 2) + 'px';
    sparkle.style.height = sparkle.style.width;
    sparkle.style.animationDuration = (Math.random() * 1 + 0.5) + 's';
    sparkle.style.boxShadow = '0 0 6px rgba(232,180,184,0.6)';
    container.appendChild(sparkle);
    setTimeout(function() { sparkle.remove(); }, 1500);
  }, 100);
}

let rainInterval = null;

function startSad() {
  document.getElementById('sad-text').innerHTML =
    "I understand\u2026";
  document.getElementById('sad-sub').innerHTML =
    'Some stars just aren\'t meant to align in this lifetime. I\'ll always cherish what we had. \uD83C\uDF1A';

  setTimeout(function() {
    document.getElementById('sad-text').classList.add('visible');
  }, 300);
  setTimeout(function() {
    document.getElementById('sad-sub').classList.add('visible');
  }, 1100);

  const container = document.getElementById('rain-container');
  container.innerHTML = '';

  rainInterval = setInterval(function() {
    const drop = document.createElement('div');
    drop.className = 'rain-drop';
    drop.style.left = (Math.random() * 100) + '%';
    drop.style.height = (Math.random() * 20 + 10) + 'px';
    drop.style.animationDuration = (Math.random() * 1 + 0.8) + 's';
    drop.style.animationDelay = '0s';
    container.appendChild(drop);
    setTimeout(function() { drop.remove(); }, 2500);
  }, 50);
}
