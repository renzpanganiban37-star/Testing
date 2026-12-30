const newYear = new Date("2026-12-30T00:00:00+08:00").getTime();
const daysEl = document.getElementById("days");
const hoursEl = document.getElementById("hours");
const minutesEl = document.getElementById("minutes");
const secondsEl = document.getElementById("seconds");

let midnightStarted = false;

// MIDNIGHT TRANSITION
function activateMidnight() {
  midnightStarted = true;
  document.body.classList.add("midnight");

  console.log("MIDNIGHT ACTIVATED!");

  for (let i = 0; i < 12; i++) {
    setTimeout(() => {
      launchFirework();
    }, i * 250);
  }
}

  // Grand opening fireworks
  for (let i = 0; i < 12; i++) {
    setTimeout(() => {
      launchFirework();
    }, i * 250);
  }
}

// COUNTDOWN
function updateCountdown() {
  const now = Date.now();
  const distance = targetDate - now;

  if (distance <= 0) {
    daysEl.textContent = "00";
    hoursEl.textContent = "00";
    minutesEl.textContent = "00";
    secondsEl.textContent = "00";

    activateMidnight();
    return;
  }

  daysEl.textContent = String(
    Math.floor(distance / (1000 * 60 * 60 * 24))
  ).padStart(2, "0");

  hoursEl.textContent = String(
    Math.floor((distance / (1000 * 60 * 60)) % 24)
  ).padStart(2, "0");

  minutesEl.textContent = String(
    Math.floor((distance / (1000 * 60)) % 60)
  ).padStart(2, "0");

  secondsEl.textContent = String(
    Math.floor((distance / 1000) % 60)
  ).padStart(2, "0");
}

updateCountdown();
setInterval(updateCountdown, 1000);

document.addEventListener("visibilitychange", () => {
  if (!document.hidden) {
    updateCountdown();
  }
});

// MUSIC
const music = document.getElementById("backgroundMusic");
const musicButton = document.getElementById("musicButton");

musicButton.addEventListener("click", async () => {
  try {
    if (music.paused) {
      await music.play();
      musicButton.textContent = "♫ Pause our song";
    } else {
      music.pause();
      musicButton.textContent = "♫ Play our song";
    }
  } catch (error) {
    musicButton.textContent = "♫ Tap to play";
  }
});

// PHOTO MEMORIES
const photoGrid = document.getElementById("photoGrid");

for (let i = 1; i <= 18; i++) {
  const card = document.createElement("div");

  card.className = "photo-card";

  const rotation = (i % 2 === 0 ? 1 : -1) * (i % 3 + 1);

  card.style.setProperty("--rotation", `${rotation}deg`);

  card.innerHTML = `
    <div class="photo-frame">
      <div class="photo-placeholder">
        ♡
        <small>MEMORY ${String(i).padStart(2, "0")}</small>
      </div>
    </div>

    <input
      type="file"
      accept="image/*"
      aria-label="Upload memory ${i}"
    >

    <input
      class="photo-caption"
      type="text"
      placeholder="Write a little memory..."
      aria-label="Caption for memory ${i}"
    >
  `;

  photoGrid.appendChild(card);

  const fileInput = card.querySelector('input[type="file"]');
  const captionInput = card.querySelector(".photo-caption");
  const frame = card.querySelector(".photo-frame");

  // RESTORE CAPTION
  captionInput.value =
    localStorage.getItem(`cassie-caption-${i}`) || "";

  captionInput.addEventListener("input", () => {
    localStorage.setItem(
      `cassie-caption-${i}`,
      captionInput.value
    );
  });

  // RESTORE PHOTO
  const savedImage = localStorage.getItem(`cassie-photo-${i}`);

  if (savedImage) {
    showPhoto(frame, savedImage);
  }

  // UPLOAD PHOTO
  fileInput.addEventListener("change", () => {
    const file = fileInput.files[0];

    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      alert("Please choose a photo smaller than 2MB.");
      fileInput.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      try {
        localStorage.setItem(
          `cassie-photo-${i}`,
          reader.result
        );

        showPhoto(frame, reader.result);

      } catch (error) {
        alert("Storage is full. Try a smaller photo.");
      }
    };

    reader.readAsDataURL(file);
  });
}

function showPhoto(frame, source) {
  frame.innerHTML = "";

  const image = document.createElement("img");
  image.src = source;
  image.alt = "Our memory";

  frame.appendChild(image);
}

// FIREWORKS
const canvas = document.getElementById("fireworks");
const ctx = canvas.getContext("2d");

let width = window.innerWidth;
let height = window.innerHeight;

function resizeCanvas() {
  width = window.innerWidth;
  height = window.innerHeight;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  canvas.width = width * dpr;
  canvas.height = height * dpr;

  canvas.style.width = width + "px";
  canvas.style.height = height + "px";

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

resizeCanvas();
window.addEventListener("resize", resizeCanvas);

const fireworks = [];
const particles = [];

const colors = [
  "#ffb7d5",
  "#ffd98e",
  "#b8d9ff",
  "#ffffff",
  "#e8b8ff",
  "#ff8e9e",
  "#b5f2df"
];

function launchFirework() {
  const x = Math.random() * width * 0.8 + width * 0.1;
  const targetY = Math.random() * height * 0.48 + height * 0.08;

  fireworks.push({
    x: x,
    y: height + 10,
    targetY: targetY,
    speed: 5 + Math.random() * 3,
    color: colors[Math.floor(Math.random() * colors.length)]
  });
}

function explode(firework) {
  const count = 65 + Math.floor(Math.random() * 35);

  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = Math.random() * 5 + 1;

    particles.push({
      x: firework.x,
      y: firework.y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      alpha: 1,
      radius: Math.random() * 2.5 + 1,
      color: firework.color,
      gravity: 0.045 + Math.random() * 0.025
    });
  }
}

function animateFireworks() {
  requestAnimationFrame(animateFireworks);

  ctx.clearRect(0, 0, width, height);

  // No fireworks before midnight
  if (!midnightStarted) return;

  // Continuous fireworks after midnight
  if (Math.random() < 0.035 && fireworks.length < 8) {
    launchFirework();
  }

  // Moving rockets
  for (let i = fireworks.length - 1; i >= 0; i--) {
    const firework = fireworks[i];

    firework.y -= firework.speed;

    ctx.beginPath();
    ctx.arc(firework.x, firework.y, 3, 0, Math.PI * 2);

    ctx.fillStyle = firework.color;
    ctx.shadowBlur = 15;
    ctx.shadowColor = firework.color;
    ctx.fill();

    ctx.shadowBlur = 0;

    if (firework.y <= firework.targetY) {
      explode(firework);
      fireworks.splice(i, 1);
    }
  }

  // Explosion particles
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];

    p.x += p.vx;
    p.y += p.vy;

    p.vy += p.gravity;
    p.vx *= 0.99;
    p.vy *= 0.99;

    p.alpha -= 0.012;

    if (p.alpha <= 0) {
      particles.splice(i, 1);
      continue;
    }

    ctx.globalAlpha = p.alpha;

    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);

    ctx.fillStyle = p.color;
    ctx.shadowBlur = 10;
    ctx.shadowColor = p.color;
    ctx.fill();
  }

  ctx.globalAlpha = 1;
  ctx.shadowBlur = 0;
}

animateFireworks();

// Check immediately in case the website is opened after midnight
updateCountdown();
