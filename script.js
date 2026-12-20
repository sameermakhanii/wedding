const opening = document.getElementById("opening");
const openButton = document.getElementById("openInvitation");
const music = document.getElementById("music");
const musicToggle = document.getElementById("musicToggle");

openButton.addEventListener("click", () => {
  opening.classList.add("hidden");
  music.play().catch(() => {});
  setTimeout(() => opening.remove(), 850);
});

musicToggle.addEventListener("click", () => {
  if (music.paused) music.play().catch(() => {});
  else music.pause();
  musicToggle.classList.toggle("paused", music.paused);
});

const canvas = document.getElementById("scratchCanvas");
const ctx = canvas.getContext("2d");
let scratching = false;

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
  if (!scratching) return;
  const rect = canvas.getBoundingClientRect();
  const point = event.touches ? event.touches[0] : event;
  ctx.beginPath();
  ctx.arc(point.clientX - rect.left, point.clientY - rect.top, 26, 0, Math.PI * 2);
  ctx.fill();
}
canvas.addEventListener("pointerdown", () => scratching = true);
canvas.addEventListener("pointerup", () => scratching = false);
canvas.addEventListener("pointerleave", () => scratching = false);
canvas.addEventListener("pointermove", scratch);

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

document.getElementById("rsvpForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const status = document.getElementById("formStatus");
  status.textContent = "Thank you! Your RSVP has been recorded.";
  event.currentTarget.reset();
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
