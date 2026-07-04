/* ============================================
   TubeCraft
   ============================================ */

// ⚠️ Client-side API keys are visible to anyone who opens dev tools.
// Restrict this key in Google Cloud Console: lock it to the YouTube
// Data API v3 only, and add an HTTP referrer restriction for the
// domain(s) this is actually deployed on, before this goes anywhere
// public.
const API_KEY = "AIzaSyCk76UZzn3f5_1G86Sq8n8-ywcJx0Gk6nA";

const input = document.getElementById("videoInput");
const results = document.getElementById("results");
const status = document.getElementById("status");
const inlineError = document.getElementById("inlineError");

const urlText = document.getElementById("urlText");
const titleText = document.getElementById("titleText");
const sheetText = document.getElementById("sheetText");

const generateBtn = document.getElementById("generateBtn");

let currentUrl = "";
let currentTitle = "";
let currentId = "";
let isBusy = false;

input.focus();

generateBtn.addEventListener("click", generate);

input.addEventListener("keydown", (e) => {
  if (e.key === "Enter") generate();
});

document.querySelectorAll(".copy-btn").forEach((btn) => {
  btn.addEventListener("click", () => handleCopyClick(btn));
});

/* ---------- ID extraction ---------- */
// Accepts a bare ID, a full watch URL, a youtu.be short link,
// a /shorts/ link, or an /embed/ link.
function extractVideoId(raw) {
  const value = raw.trim();
  if (!value) return null;

  const patterns = [
    /[?&]v=([a-zA-Z0-9_-]{11})/,        // watch?v=ID
    /youtu\.be\/([a-zA-Z0-9_-]{11})/,   // youtu.be/ID
    /\/shorts\/([a-zA-Z0-9_-]{11})/,    // /shorts/ID
    /\/embed\/([a-zA-Z0-9_-]{11})/,     // /embed/ID
  ];

  for (const pattern of patterns) {
    const match = value.match(pattern);
    if (match) return match[1];
  }

  // Bare ID — YouTube IDs are 11 chars of [A-Za-z0-9_-]
  if (/^[a-zA-Z0-9_-]{11}$/.test(value)) return value;

  return null;
}

/* ---------- Main flow ---------- */

async function generate() {
  if (isBusy) return;

  const raw = input.value;
  const id = extractVideoId(raw);

  hideInlineError();

  if (!raw.trim()) return;

  if (!id) {
    showInlineError("That doesn't look like a YouTube ID or URL.");
    return;
  }

  currentId = id;
  currentUrl = `https://www.youtube.com/watch?v=${id}`;

  setBusy(true);
  bounceButton();

  urlText.textContent = currentUrl;
  setLine(titleText, "Fetching title…", "loading");
  setLine(sheetText, "…", "loading");

  results.classList.remove("hidden");

  try {
    const res = await fetch(
      `https://www.googleapis.com/youtube/v3/videos?part=snippet&id=${encodeURIComponent(id)}&key=${API_KEY}`
    );

    if (!res.ok) {
      throw new Error(`API responded with ${res.status}`);
    }

    const data = await res.json();
    const video = data.items?.[0];

    if (!video) {
      setLine(titleText, "No video found for that ID", "error");
      setLine(sheetText, "—", "error");
      setBusy(false);
      return;
    }

    currentTitle = video.snippet.title;

    setLine(titleText, currentTitle, "ok");
    setLine(sheetText, buildSheetFormula(), "ok");
  } catch (err) {
    setLine(titleText, "Couldn't fetch the title — check your connection", "error");
    setLine(sheetText, "—", "error");
  } finally {
    setBusy(false);
  }
}

function buildSheetFormula() {
  const safeTitle = currentTitle.replace(/"/g, '""');
  return `=HYPERLINK("${currentUrl}","${safeTitle}")`;
}

function setLine(el, text, state) {
  el.textContent = text;
  el.classList.remove("is-loading", "is-error");
  if (state === "loading") el.classList.add("is-loading");
  if (state === "error") el.classList.add("is-error");
}

function setBusy(busy) {
  isBusy = busy;
  status.classList.toggle("busy", busy);
  status.innerHTML = busy
    ? `<span class="status-dot"></span>WORKING`
    : `<span class="status-dot"></span>READY`;
}

function bounceButton() {
  generateBtn.classList.remove("firing");
  // restart animation
  void generateBtn.offsetWidth;
  generateBtn.classList.add("firing");
}

function showInlineError(msg) {
  inlineError.textContent = msg;
  inlineError.classList.remove("hidden");
}

function hideInlineError() {
  inlineError.classList.add("hidden");
}

/* ---------- Copy + toast ---------- */

function handleCopyClick(btn) {
  const kind = btn.dataset.copy;
  let text = "";
  let label = "";

  if (kind === "url") {
    text = currentUrl;
    label = "URL copied";
  } else if (kind === "title") {
    text = currentTitle;
    label = "Title copied";
  } else if (kind === "sheet") {
    text = buildSheetFormula();
    label = "Sheets formula copied";
  }

  if (!text) return;
  copy(text, label, btn);
}

async function copy(text, msg, btn) {
  try {
    await navigator.clipboard.writeText(text);
    toast(msg);
    if (btn) flashCopied(btn);
  } catch {
    toast("Couldn't copy — your browser blocked clipboard access", true);
  }
}

function flashCopied(btn) {
  btn.classList.add("copied");
  setTimeout(() => btn.classList.remove("copied"), 1200);
}

function toast(msg, isError) {
  const el = document.createElement("div");
  el.className = "toast" + (isError ? " error" : "");
  el.textContent = msg;
  document.getElementById("toastRoot").appendChild(el);
  setTimeout(() => el.remove(), 1500);
}
