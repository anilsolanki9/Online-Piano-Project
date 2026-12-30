const box = document.querySelector(".all-keys");
const keys = box.querySelectorAll(".part [data-key]");

//-------------------------------------------------
// AUDIO ENGINE - To Generate Audios Accoring to Our Need
const keyOrder = "qwertyuiopasdfghjklmn1234567890zxcvb";

// All Sounds Object,
const pianoAudios = {};
keyOrder.split("").forEach((key, index) => {
  const audio = new Audio(`./assets/sounds/${index}.mp3`);
  audio.preload = "auto";
  pianoAudios[key] = audio;
});

function playSound(keyName) {
  const audio = pianoAudios[keyName];
  if (!audio) return;
  audio.currentTime = 0;
  // Ye .play() audio ko play krne ka try krta hai and promise return krta hai, catch() error handle ke liye
  audio.play().catch((err) => {
    console.error("Audio playback failed:", err);
  });
}

//-------------------------------------------------
// ANIMATION ENGINE
const animationTimers = new WeakMap(); // WeakMap is a storage to store timer id for every key, key must be an object

// here key = key DOM node
function animateKey(key) {
  const animationClass = key.classList.contains("sharpKey") ? "animateSharpKey" : "animateKey";

  // agar pahle ka koi timer hai to use clear kr dega
  clearTimeout(animationTimers.get(key));

  key.classList.remove(animationClass); // remove animation class
  void key.offsetWidth; // reset transform
  key.classList.add(animationClass); // add the animation class again

  // create timer
  const timer = setTimeout(() => {
    // after 250 ms, automatically ye timer chal jaega and
    key.classList.remove(animationClass); // animation class remove ho jaegi and
    animationTimers.delete(key); // WeakMap me se is key ki timer entry bhi remove ho jaegi.
  }, 250);

  // current key ko is timer ke sath store krdiya.
  animationTimers.set(key, timer);
}

//-------------------------------------------------
// PIANO ENGINE
// Map stores all the keys nodes with there key code.
const keyMap = new Map([...keys].map((key) => [key.dataset.key, key]));

function playKey(key) {
  if (!key) return;

  const keyName = key.dataset.key;

  if (!pianoAudios[keyName]) return;

  playSound(keyName); // play sound
  animateKey(key); // animate key
}

//-------------------------------------------------
// KEYBOARD CONTROLLER
function isTyping(target) {
  return target instanceof HTMLElement && (target.matches("input, textarea, select") || target.isContentEditable);
}

window.addEventListener("keydown", (e) => {
  if (e.repeat || isTyping(e.target)) return;

  // get keynode using Map
  const key = keyMap.get(e.key.toLowerCase());

  if (key) playKey(key);
});

//-------------------------------------------------
// POINTER CONTROLLER
// Mouse + Touch + Pen
let isPressed = false;
let lastPlayedKey = null;

function playAtPosition(x, y) {
  const element = document.elementFromPoint(x, y);
  const key = element?.closest("[data-key]");

  // key should be valid, and box should contain that key
  if (!key || !box.contains(key)) {
    lastPlayedKey = null;
    return;
  }

  const keyName = key.dataset.key;
  if (lastPlayedKey === keyName) return;
  // otherwise
  lastPlayedKey = keyName;
  playKey(key);
}

box.addEventListener("pointerdown", (e) => {
  // left mouse click e.button = 0
  if (e.pointerType === "mouse" && e.button !== 0) return;

  isPressed = true;
  lastPlayedKey = null;

  playAtPosition(e.clientX, e.clientY);
});

document.addEventListener("pointermove", (e) => {
  if (!isPressed) return;

  playAtPosition(e.clientX, e.clientY);
});

function stopPlaying() {
  isPressed = false;
  lastPlayedKey = null;
}

document.addEventListener("pointerup", stopPlaying);
document.addEventListener("pointercancel", stopPlaying);

document.addEventListener("contextmenu", (e) => {
  e.preventDefault();
});

//-------------------------------------------------
// FullScren FUnctionality
const fullscreenBtn = document.querySelector("#fullscreenBtn");
const fullscreenIcon = fullscreenBtn.querySelector("i");

fullscreenBtn.addEventListener("click", async () => {
  try {
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen();
    } else {
      await document.exitFullscreen();
    }
  } catch (error) {
    console.error("Fullscreen error:", error);
  }
});

document.addEventListener("fullscreenchange", () => {
  const isFullscreen = Boolean(document.fullscreenElement);

  fullscreenIcon.className = isFullscreen ? "ri-fullscreen-exit-line" : "ri-fullscreen-line";

  fullscreenBtn.setAttribute("aria-label", isFullscreen ? "Exit fullscreen" : "Enter fullscreen");
});
