
// Elements
const happyBirthdayScreen = document.getElementById('happy-birthday-screen');
const birthdayText = document.getElementById('birthday-text');
const confettiCanvas = document.getElementById('confetti-canvas');
const envelopeScreen = document.getElementById('envelope-screen');
const envelope = document.getElementById('envelope');
const letter = document.getElementById('letter');
const letterText = document.getElementById('letter-text');
const galleryContainer = document.getElementById('gallery-container');
const photoGallery = document.getElementById('photo-gallery');
const backMessage = document.getElementById('backMessage');
const heart = document.getElementById('heart');
const heartPrompt = document.getElementById('heart-tap-prompt');
const voiceMessage = document.getElementById('voice-message');

let step = 0;
let typedIndex = 0;
let typingInterval;
let galleryPosition = 0;
let isDragging = false;
let startX;
let currentTranslate = 0;
let prevTranslate = 0;

// Placeholder letter text - replace later
const letterContent = `Dear love,

Wishing you the happiest birthday filled with all my love and joy.

You mean the world to me.

Always yours,
[Your Name]`;

// Placeholder photos - replace with your own URLs
const photos = [
  'photo1.jpg',
  'photo2.jpg',
  'photo3.jpg',
  'photo4.jpg',
  'photo5.jpg'
];

// Background piano music
const pianoMusic = new Audio('piano.mp3');
pianoMusic.loop = true;
pianoMusic.volume = 0.15; // Soft volume

// Confetti setup (simple confetti)
const confettiCtx = confettiCanvas.getContext('2d');
let confettiPieces = [];

function setupConfetti() {
  confettiCanvas.width = window.innerWidth;
  confettiCanvas.height = window.innerHeight;
  confettiPieces = [];
  const count = 150;
  for (let i = 0; i < count; i++) {
    confettiPieces.push({
      x: Math.random() * confettiCanvas.width,
      y: Math.random() * confettiCanvas.height,
      r: (Math.random() * 6) + 4,
      d: Math.random() * count,
      color: `hsl(${Math.random() * 360}, 70%, 60%)`,
      tilt: Math.floor(Math.random() * 10) - 10,
      tiltAngle: 0,
      tiltAngleIncrement: (Math.random() * 0.07) + 0.05
    });
  }
}

function drawConfetti() {
  confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
  confettiPieces.forEach(p => {
    confettiCtx.beginPath();
    confettiCtx.lineWidth = p.r;
    confettiCtx.strokeStyle = p.color;
    confettiCtx.moveTo(p.x + p.tilt + (p.r / 2), p.y);
    confettiCtx.lineTo(p.x + p.tilt, p.y + p.tilt + (p.r / 2));
    confettiCtx.stroke();
  });
  updateConfetti();
}

function updateConfetti() {
  confettiPieces.forEach(p => {
    p.tiltAngle += p.tiltAngleIncrement;
    p.y += (Math.cos(p.d) + 3 + p.r / 2) / 2;
    p.x += Math.sin(p.d);
    p.tilt = Math.sin(p.tiltAngle) * 15;

    if (p.y > confettiCanvas.height) {
      p.x = Math.random() * confettiCanvas.width;
      p.y = -10;
    }
  });
}

function confettiLoop() {
  drawConfetti();
  requestAnimationFrame(confettiLoop);
}

// Typed out effect for letter
function typeLetter(text, callback) {
  typedIndex = 0;
  letterText.textContent = '';
  letter.classList.add('typed');
  clearInterval(typingInterval);
  typingInterval = setInterval(() => {
    letterText.textContent += text.charAt(typedIndex);
    typedIndex++;
    if (typedIndex >= text.length) {
      clearInterval(typingInterval);
      if (callback) callback();
    }
  }, 50);
}

// Setup photo gallery
function setupGallery() {
  photoGallery.innerHTML = '';
  photos.forEach(src => {
    const img = document.createElement('img');
    img.src = src;
    photoGallery.appendChild(img);
  });
  galleryContainer.classList.remove('hidden');
  currentTranslate = 0;
  prevTranslate = 0;
  photoGallery.style.transform = `translateX(${currentTranslate}px)`;
}

// Swipe gallery touch handlers
photoGallery.addEventListener('touchstart', (e) => {
  isDragging = true;
  startX = e.touches[0].clientX;
});
photoGallery.addEventListener('touchmove', (e) => {
  if (!isDragging) return;
  const currentX = e.touches[0].clientX;
  const diffX = currentX - startX;
  currentTranslate = prevTranslate + diffX;
  // Limit swipe bounds
  const maxTranslate = 0;
  const minTranslate = -((photos.length - 2) * 150);
  if (currentTranslate > maxTranslate) currentTranslate = maxTranslate;
  if (currentTranslate < minTranslate) currentTranslate = minTranslate;
  photoGallery.style.transform = `translateX(${currentTranslate}px)`;
});
photoGallery.addEventListener('touchend', () => {
  isDragging = false;
  prevTranslate = currentTranslate;
});

// Main interaction handler
envelopeScreen.addEventListener('click', () => {
  step++;
  if (step === 1) {
    // Hide birthday, show envelope
    happyBirthdayScreen.classList.add('hidden');
    envelopeScreen.classList.remove('hidden');

    // Start piano music
    pianoMusic.play().catch(() => {}); // play may be blocked, ignore error

    // Show envelope front only
    envelope.style.transform = 'rotateY(0deg)';
    backMessage.style.opacity = '0';

    // Show letter typed out
    letter.style.opacity = '1';
    typeLetter(letterContent);
  }
  else if (step === 2) {
    // Show gallery photos
    setupGallery();
  }
  else if (step === 3) {
    // Magic disappear letter and flip envelope
    letter.classList.add('magic-disappear');
    setTimeout(() => {
      envelope.classList.add('flipped');
      backMessage.style.opacity = '1';

      // Show tap heart prompt after 1 second
      setTimeout(() => {
        heartPrompt.classList.remove('hidden');
      }, 1000);
    }, 1000);
  }
});

// Heart tap plays voice message
heart.addEventListener('click', (e) => {
  e.stopPropagation();
  if (voiceMessage.paused) {
    voiceMessage.play();
  } else {
    voiceMessage.pause();
  }
});

// Initial setup
window.onload = () => {
  setupConfetti();
  confettiLoop();

  // After Happy Birthday text animation (1.5s), fade to black, then wait 1.5s then show envelope screen on tap
  setTimeout(() => {
    // Fade out happy birthday + confetti after 3s total
    happyBirthdayScreen.style.transition = 'opacity 2s ease';
    happyBirthdayScreen.style.opacity = '0';

    setTimeout(() => {
      happyBirthdayScreen.classList.add('hidden');
      envelopeScreen.classList.remove('hidden');
      // Show envelope front only initially
      envelope.style.transform = 'rotateY(0deg)';
      backMessage.style.opacity = '0';
    }, 2000);
  }, 3500);
};
