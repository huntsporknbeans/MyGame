const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
canvas.width = 800;
canvas.height = 600;

// Load assets
const janImg = new Image();
janImg.src = "jan_sprite.png";

const chewieImg = new Image();
chewieImg.src = "chewie_sprite.png";

const heartImg = new Image();
heartImg.src = "heart.png";

// Sounds
const bgMusic = document.getElementById("bgMusic");
const catchSound = document.getElementById("catchSound");
const winSound = document.getElementById("winSound");

// Start music
bgMusic.volume = 0.5;
bgMusic.play().catch(() => { /* Safari autoplay block */ });

// Game state
let jan = { x: 370, y: 500, width: 64, height: 64, speed: 5 };
let chewie = { x: 600, y: 500, width: 80, height: 80, wagging: false, rollover: false };
let hearts = [];
let score = 0;
let gameWon = false;

// Controls
let keys = {};
window.addEventListener("keydown", e => keys[e.key] = true);
window.addEventListener("keyup", e => keys[e.key] = false);

// Click Chewie for belly rub
canvas.addEventListener("click", (e) => {
const rect = canvas.getBoundingClientRect();
const mx = e.clientX - rect.left;
const my = e.clientY - rect.top;
if (mx > chewie.x && mx < chewie.x + chewie.width &&
my > chewie.y && my < chewie.y + chewie.height) {
chewie.rollover = true;
setTimeout(() => {
chewie.rollover = false;
chewie.wagging = true;
setTimeout(() => chewie.wagging = false, 2000);
}, 1000);
}
});

// Spawn falling hearts
function spawnHeart() {
const x = Math.random() * (canvas.width - 40);
hearts.push({ x, y: -40, speed: 2 + Math.random() * 3 });
}
setInterval(spawnHeart, 1000);

// Game loop
function update() {
if (gameWon) return;

// Move Jan
if (keys["ArrowLeft"]) jan.x -= jan.speed;
if (keys["ArrowRight"]) jan.x += jan.speed;
jan.x = Math.max(0, Math.min(canvas.width - jan.width, jan.x));

// Update hearts
for (let h of hearts) {
h.y += h.speed;

// Collision check
if (h.x < jan.x + jan.width &&
h.x + 32 > jan.x &&
h.y < jan.y + jan.height &&
h.y + 32 > jan.y) {
score++;
document.getElementById("scoreText").textContent = "Score: " + score;
catchSound.currentTime = 0;
catchSound.play();

hearts.splice(hearts.indexOf(h), 1);

if (score >= 10) {
gameWon = true;
winSound.play();
setTimeout(() => alert("💖 I LOVE YOU 💖"), 200);
}
}
}
}

// Draw everything
function draw() {
ctx.clearRect(0, 0, canvas.width, canvas.height);

// Jan
ctx.drawImage(janImg, jan.x, jan.y, jan.width, jan.height);

// Chewie animations
if (chewie.rollover) {
ctx.save();
ctx.translate(chewie.x + chewie.width/2, chewie.y + chewie.height/2);
ctx.rotate(Math.PI / 2); // roll over sideways
ctx.drawImage(chewieImg, -chewie.width/2, -chewie.height/2, chewie.width, chewie.height);
ctx.restore();
} else {
ctx.drawImage(chewieImg, chewie.x, chewie.y, chewie.width, chewie.height);

if (chewie.wagging) {
ctx.beginPath();
ctx.moveTo(chewie.x + chewie.width - 10, chewie.y + 20);
ctx.lineTo(chewie.x + chewie.width + (Math.sin(Date.now()/100) * 15), chewie.y + 40);
ctx.strokeStyle = "brown";
ctx.lineWidth = 4;
ctx.stroke();
}
}

// Hearts
for (let h of hearts) {
ctx.drawImage(heartImg, h.x, h.y, 32, 32);
}
}

// Loop
function loop() {
update();
draw();
requestAnimationFrame(loop);
}
loop();