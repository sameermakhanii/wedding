const opening = document.getElementById("opening");
const openButton = document.getElementById("openInvitation");
const hero = document.querySelector(".hero");
const music = document.getElementById("music");
const musicToggle = document.getElementById("musicToggle");

openButton.addEventListener("click", () => {
  opening.classList.add("is-opening");
  hero.classList.add("is-entering");
  music.play().catch(() => {});
  setTimeout(() => {
    opening.classList.add("hidden");
    setTimeout(() => opening.remove(), 850);
  }, 1350);
});

musicToggle.addEventListener("click", () => {
  if (music.paused) music.play().catch(() => {});
  else music.pause();
  musicToggle.classList.toggle("paused", music.paused);
});

const canvas = document.getElementById("scratchCanvas");
const ctx = canvas.getContext("2d", { willReadFrequently: true });
let activePointerId = null;
let lastScratchPoint = null;
let scratchCheckScheduled = false;

function sizeCanvas() {
  const rect = canvas.getBoundingClientRect();
  canvas.width = rect.width * devicePixelRatio;
  canvas.height = rect.height * devicePixelRatio;
  ctx.scale(devicePixelRatio, devicePixelRatio);
  ctx.fillStyle = "#d98a31";
  ctx.fillRect(0, 0, rect.width, rect.height);
  ctx.fillStyle = "rgba(255, 244, 218, .72)";
  ctx.font = '38px "Cormorant Garamond", serif';
  ctx.textAlign = "center";
  ctx.fillText("♥", rect.width / 2, rect.height / 2 + 12);
  ctx.globalCompositeOperation = "destination-out";
}
sizeCanvas();
window.addEventListener("resize", sizeCanvas);

function scratch(event) {
  if (canvas.dataset.revealed) return;
  event.preventDefault();
  const rect = canvas.getBoundingClientRect();
  const x = event.clientX - rect.left;
  const y = event.clientY - rect.top;
  ctx.lineWidth = 52;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(lastScratchPoint ? lastScratchPoint.x : x, lastScratchPoint ? lastScratchPoint.y : y);
  ctx.lineTo(x, y);
  ctx.stroke();
  lastScratchPoint = { x, y };
  if (!scratchCheckScheduled) {
    scratchCheckScheduled = true;
    requestAnimationFrame(checkScratchProgress);
  }
}

function checkScratchProgress() {
  scratchCheckScheduled = false;
  if (canvas.dataset.revealed) return;

  const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
  let transparent = 0;
  let samples = 0;
  for (let i = 3; i < pixels.length; i += 64) {
    samples++;
    if (pixels[i] === 0) transparent++;
  }

  if (transparent / samples >= 0.48) {
    canvas.dataset.revealed = "true";
    canvas.setAttribute("aria-hidden", "true");
    canvas.closest(".scratch-wrap").classList.add("is-revealed");
  }
}

canvas.addEventListener("pointerdown", (event) => {
  if (!event.isPrimary) return;
  event.preventDefault();
  activePointerId = event.pointerId;
  lastScratchPoint = null;
  canvas.setPointerCapture(event.pointerId);
  scratch(event);
});
canvas.addEventListener("pointermove", (event) => {
  if (event.pointerId === activePointerId) scratch(event);
});
function stopScratching(event) {
  if (event.pointerId === activePointerId) {
    event.preventDefault();
    activePointerId = null;
    lastScratchPoint = null;
  }
}
canvas.addEventListener("pointerup", stopScratching);
canvas.addEventListener("pointercancel", stopScratching);
canvas.addEventListener("lostpointercapture", stopScratching);

const eventDate = new Date("2026-11-22T21:00:00+05:00").getTime();
function updateCountdown() {
  let remaining = eventDate - Date.now();
  if (remaining < 0) remaining = 0;
  const day = 86400000;
  const hour = 3600000;
  const minute = 60000;
  document.getElementById("days").textContent = String(Math.floor(remaining / day)).padStart(2, "0");
  document.getElementById("hours").textContent = String(Math.floor((remaining % day) / hour)).padStart(2, "0");
  document.getElementById("minutes").textContent = String(Math.floor((remaining % hour) / minute)).padStart(2, "0");
  document.getElementById("seconds").textContent = String(Math.floor((remaining % minute) / 1000)).padStart(2, "0");
}
updateCountdown();
setInterval(updateCountdown, 1000);

document.getElementById("downloadCalendar").addEventListener("click", () => {
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "BEGIN:VEVENT",
    "DTSTART:20261122T210000",
    "DTEND:20261123T010000",
    "SUMMARY:Arsalan ki Pithi",
    "LOCATION:Nizari Society Ground",
    "END:VEVENT",
    "END:VCALENDAR"
  ].join("\r\n");
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
  link.download = "arsalan-pithi.ics";
  link.click();
  URL.revokeObjectURL(link.href);
});

document.getElementById("shareButton").addEventListener("click", async () => {
  const shareData = {
    title: "Arsalan ki Pithi",
    text: "You are warmly invited to Arsalan ki Pithi.",
    url: window.location.href
  };
  if (navigator.share) await navigator.share(shareData).catch(() => {});
  else {
    await navigator.clipboard?.writeText(window.location.href);
  }
});
