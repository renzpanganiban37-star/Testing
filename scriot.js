
// ==========================================
// NEW YEAR TEST VERSION
// This version starts the fireworks immediately.
// No countdown required.
// ==========================================

const canvas = document.getElementById("fireworks");
const ctx = canvas ? canvas.getContext("2d") : null;

let canvasWidth = window.innerWidth;
let canvasHeight = window.innerHeight;

let fireworks = [];
let particles = [];
let lastAutomaticLaunch = 0;

function resizeCanvas() {
  if (!canvas || !ctx) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  canvasWidth = window.innerWidth;
  canvasHeight = window.innerHeight;

  canvas.width = Math.floor(canvasWidth * dpr);
  canvas.height = Math.floor(canvasHeight * dpr);

  canvas.style.width = canvasWidth + "px";
  canvas.style.height = canvasHeight + "px";

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

window.addEventListener("resize", resizeCanvas);
resizeCanvas();

// ==========================================
// FIREWORKS
// ==========================================

const colors = [
  "#ffb6c8",
  "#ffe6a7",
  "#ffffff",
  "#c7b8ff",
  "#a9e6e6",
  "#ffd1a8"
];

function launchFirework() {
  if (!ctx) return;

  const x = Math.random() * canvasWidth * 0.85 + canvasWidth * 0.075;
  const targetY = Math.random() * canvasHeight * 0.48 + canvasHeight * 0.08;

  fireworks.push({
    x,
    y: canvasHeight + 10,
    targetY,
    speed: 5 + Math.random() * 3,
    color: colors[Math.floor(Math.random() * colors.length)]
  });
}

function explode(x, y, color) {
  const particleCount = 65 + Math.floor(Math.random() * 35);

  for (let i = 0; i < particleCount; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = Math.random() * 5 + 1;

    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      alpha: 1,
      radius: Math.random() * 2.5 + 1,
      color,
      gravity: 0.045 + Math.random() * 0.035,
      decay: 0.008 + Math.random() * 0.009
    });
  }
}

function animateFireworks(timestamp) {
  requestAnimationFrame(animateFireworks);

  if (!ctx || !canvas) return;

  ctx.clearRect(0, 0, canvasWidth, canvasHeight);

  // Launch fireworks automatically
  if (timestamp - lastAutomaticLaunch > 850) {
    launchFirework();
    lastAutomaticLaunch = timestamp;
  }

  // Rockets
  for (let i = fireworks.length - 1; i >= 0; i--) {
    const rocket = fireworks[i];

    rocket.y -= rocket.speed;

    ctx.beginPath();
    ctx.arc(rocket.x, rocket.y, 3, 0, Math.PI * 2);
    ctx.fillStyle = rocket.color;
    ctx.shadowBlur = 12;
    ctx.shadowColor = rocket.color;
    ctx.fill();
    ctx.shadowBlur = 0;

    if (rocket.y <= rocket.targetY) {
      explode(rocket.x, rocket.y, rocket.color);
      fireworks.splice(i, 1);
    }
  }

  // Explosion particles
  for (let i = particles.length - 1; i >= 0; i--) {
    const particle = particles[i];

    particle.x += particle.vx;
    particle.y += particle.vy;
    particle.vy += particle.gravity;
    particle.vx *= 0.99;
    particle.vy *= 0.99;
    particle.alpha -= particle.decay;

    if (particle.alpha <= 0) {
      particles.splice(i, 1);
      continue;
    }

    ctx.globalAlpha = particle.alpha;
    ctx.beginPath();
    ctx.arc(
      particle.x,
      particle.y,
      particle.radius,
      0,
      Math.PI * 2
    );

    ctx.fillStyle = particle.color;
    ctx.shadowBlur = 10;
    ctx.shadowColor = particle.color;
    ctx.fill();
    ctx.shadowBlur = 0;
  }

  ctx.globalAlpha = 1;
}

// ==========================================
// INITIAL FIREWORK BURST
// ==========================================

for (let i = 0; i < 15; i++) {
  setTimeout(() => {
    launchFirework();
  }, i * 250);
}

// ==========================================
// MUSIC
// ==========================================

const musicButton = document.getElementById("musicButton");
const backgroundMusic = document.getElementById("backgroundMusic");

if (musicButton && backgroundMusic) {
  musicButton.addEventListener("click", async () => {
    if (backgroundMusic.paused) {
      try {
        await backgroundMusic.play();
        musicButton.textContent = "♫ Pause our song";
      } catch (error) {
        console.error("Music could not be played:", error);
        musicButton.textContent = "Tap to play our song";
      }
    } else {
      backgroundMusic.pause();
      musicButton.textContent = "♫ Play our song";
    }
  });
}

// ==========================================
// PHOTO MEMORIES - 18 SLOTS
// ==========================================

const photoGrid = document.getElementById("photoGrid");

function readSavedItem(key) {
  try {
    return localStorage.getItem(key);
  } catch (error) {
    console.warn("Could not read saved memory:", error);
    return null;
  }
}

function saveItem(key, value) {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch (error) {
    alert("Hindi na-save ang photo. Try a smaller image.");
    console.error(error);
    return false;
  }
}

function createPhotoCard(number) {
  const card = document.createElement("div");
  card.className = "photo-card";
  card.style.setProperty(
    "--tilt",
    (Math.random() * 4 - 2).toFixed(1) + "deg"
  );

  const photoKey = `cassie-test-photo-${number}`;
  const captionKey = `cassie-test-caption-${number}`;

  const savedPhoto = readSavedItem(photoKey);
  const savedCaption = readSavedItem(captionKey) || "";

  const placeholder = document.createElement("label");
  placeholder.className = "photo-placeholder";
  placeholder.htmlFor = `photo-upload-${number}`;

  const icon = document.createElement("span");
  icon.textContent = "♡";

  const text = document.createElement("span");
  text.textContent = "Add a memory";

  placeholder.append(icon, text);

  const image = document.createElement("img");
  image.alt = `Memory ${number}`;
  image.style.display = "none";

  if (savedPhoto) {
    image.src = savedPhoto;
    image.style.display = "block";
    placeholder.style.display = "none";
  }

  const caption = document.createElement("input");
  caption.className = "photo-caption";
  caption.type = "text";
  caption.placeholder = "Write a little memory...";
  caption.value = savedCaption;
  caption.maxLength = 100;

  caption.addEventListener("input", () => {
    saveItem(captionKey, caption.value);
  });

  const upload = document.createElement("input");
  upload.type = "file";
  upload.accept = "image/*";
  upload.id = `photo-upload-${number}`;
  upload.style.display = "none";

  upload.addEventListener("change", () => {
    const file = upload.files && upload.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select an image file.");
      upload.value = "";
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      alert("Please choose a photo smaller than 2 MB.");
      upload.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      const imageData = reader.result;

      if (typeof imageData !== "string") {
        alert("Could not read this image.");
        return;
      }

      if (saveItem(photoKey, imageData)) {
        image.src = imageData;
        image.style.display = "block";
        placeholder.style.display = "none";
      }
    };

    reader.onerror = () => {
      alert("Could not open this image.");
    };

    reader.readAsDataURL(file);
  });

  const actions = document.createElement("div");
  actions.className = "photo-actions";

  const changeLabel = document.createElement("label");
  changeLabel.htmlFor = upload.id;
  changeLabel.textContent = savedPhoto ? "Change photo" : "Choose photo";

  const removeButton = document.createElement("button");
  removeButton.type = "button";
  removeButton.textContent = "Remove";

  removeButton.addEventListener("click", () => {
    try {
      localStorage.removeItem(photoKey);
      localStorage.removeItem(captionKey);
    } catch (error) {
      console.warn(error);
    }

    image.removeAttribute("src");
    image.style.display = "none";
    placeholder.style.display = "flex";
    caption.value = "";
    upload.value = "";
  });

  actions.append(changeLabel, removeButton);
  card.append(placeholder, image, caption, upload, actions);

  return card;
}

if (photoGrid) {
  for (let i = 1; i <= 18; i++) {
    photoGrid.appendChild(createPhotoCard(i));
  }
}

// ==========================================
// START FIREWORK ANIMATION
// ==========================================

requestAnimationFrame(animateFireworks);
