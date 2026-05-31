const words = [...(window.IELTS_WORDS || [])].sort((a, b) =>
  a.word.toLowerCase().localeCompare(b.word.toLowerCase())
);

const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
const chapterSize = 20;

const els = {
  answer: document.querySelector("#answerInput"),
  check: document.querySelector("#checkBtn"),
  prev: document.querySelector("#prevBtn"),
  next: document.querySelector("#skipBtn"),
  speak: document.querySelector("#speakBtn"),
  meaning: document.querySelector("#meaning"),
  hint: document.querySelector("#hint"),
  wordReveal: document.querySelector("#wordReveal"),
  feedback: document.querySelector("#feedback"),
  letterRow: document.querySelector("#letterRow"),
  book: document.querySelector("#bookName"),
  progress: document.querySelector("#progressText"),
  today: document.querySelector("#todayCount"),
  streak: document.querySelector("#streakCount"),
  accuracy: document.querySelector("#accuracy"),
  allMode: document.querySelector("#allModeBtn"),
  reset: document.querySelector("#resetBtn"),
  meaningToggle: document.querySelector("#meaningToggle"),
  audioToggle: document.querySelector("#audioToggle"),
  wordToggle: document.querySelector("#wordToggle"),
  letterTabs: document.querySelector("#letterTabs"),
  chapterTabs: document.querySelector("#chapterTabs"),
  letterSummary: document.querySelector("#letterSummary"),
  chapterSummary: document.querySelector("#chapterSummary")
};

const groupedWords = alphabet.reduce((result, letter) => {
  result[letter] = words.filter((item) => item.word[0]?.toUpperCase() === letter);
  return result;
}, {});

const firstAvailableLetter = alphabet.find((letter) => groupedWords[letter].length) || "A";
const storeKey = "ielts-spelling-state-v2";
const defaultState = {
  letter: firstAvailableLetter,
  chapter: 0,
  offset: 0,
  showMeaning: true,
  audioOn: true,
  showWord: false,
  done: 0,
  attempts: 0,
  correct: 0,
  streak: 0
};

let state = loadState();
normaliseState();
render();

function loadState() {
  try {
    return { ...defaultState, ...JSON.parse(localStorage.getItem(storeKey)) };
  } catch {
    return { ...defaultState };
  }
}

function saveState() {
  localStorage.setItem(storeKey, JSON.stringify(state));
}

function normalize(value) {
  return value.trim().toLowerCase().replace(/[^a-z]/g, "");
}

function normaliseState() {
  if (!groupedWords[state.letter]?.length) state.letter = firstAvailableLetter;
  const maxChapter = chapterCount(state.letter) - 1;
  state.chapter = Math.min(Math.max(0, state.chapter), Math.max(0, maxChapter));
  const wordsInChapter = currentChapterWords();
  state.offset = Math.min(Math.max(0, state.offset), Math.max(0, wordsInChapter.length - 1));
}

function chapterCount(letter) {
  return Math.max(1, Math.ceil(groupedWords[letter].length / chapterSize));
}

function currentChapterWords() {
  const start = state.chapter * chapterSize;
  return groupedWords[state.letter].slice(start, start + chapterSize);
}

function currentWord() {
  return currentChapterWords()[state.offset] || null;
}

function render() {
  normaliseState();
  renderStudyMap();
  renderWord();
  renderStats();
  renderToggles();
  saveState();
}

function renderStudyMap() {
  els.letterTabs.innerHTML = "";
  alphabet.forEach((letter) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = letter;
    button.disabled = !groupedWords[letter].length;
    button.classList.toggle("active", state.letter === letter);
    button.addEventListener("click", () => selectLetter(letter));
    els.letterTabs.appendChild(button);
  });

  const chapters = chapterCount(state.letter);
  els.chapterTabs.innerHTML = "";
  for (let index = 0; index < chapters; index += 1) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = index + 1;
    button.classList.toggle("active", state.chapter === index);
    button.addEventListener("click", () => selectChapter(index));
    els.chapterTabs.appendChild(button);
  }

  const chapterWords = currentChapterWords();
  els.letterSummary.textContent = `${state.letter} · ${groupedWords[state.letter].length}词`;
  els.chapterSummary.textContent = `第 ${state.chapter + 1} 章 / ${chapterWords.length}词`;
}

function renderWord() {
  const item = currentWord();
  if (!item) {
    els.meaning.textContent = "这个字母下还没有单词";
    els.hint.textContent = "请选择其他首字母";
    els.letterRow.innerHTML = "";
    return;
  }

  const target = normalize(item.word);
  const globalIndex = state.chapter * chapterSize + state.offset + 1;
  els.book.textContent = `IELTS · ${state.letter} · 第 ${state.chapter + 1} 章`;
  els.meaning.textContent = state.showMeaning ? item.meaning : "中文释义已隐藏";
  els.meaning.classList.toggle("muted-meaning", !state.showMeaning);
  els.hint.textContent = `${target.length} 个字母 · 本章第 ${state.offset + 1} 个`;
  els.wordReveal.hidden = !state.showWord;
  els.wordReveal.textContent = item.word;
  els.progress.textContent = `${globalIndex} / ${groupedWords[state.letter].length}`;
  els.answer.value = "";
  els.feedback.textContent = "";
  els.feedback.className = "feedback";
  renderLetters("");
  if (state.audioOn) window.setTimeout(speak, 220);
  window.setTimeout(() => els.answer.focus(), 60);
}

function renderLetters(input) {
  const item = currentWord();
  if (!item) return;
  const target = normalize(item.word);
  const cleanInput = normalize(input);

  els.letterRow.style.setProperty("--letters", target.length);
  els.letterRow.innerHTML = "";

  [...target].forEach((letter, index) => {
    const typed = cleanInput[index] || "";
    const cell = document.createElement("span");
    cell.className = "letter";

    if (!typed) {
      cell.classList.add("pending");
      cell.textContent = letter;
    } else {
      cell.textContent = typed;
      if (typed !== letter) cell.classList.add("wrong");
    }

    els.letterRow.appendChild(cell);
  });
}

function renderStats() {
  const accuracy = state.attempts ? Math.round((state.correct / state.attempts) * 100) : 100;
  els.today.textContent = state.done;
  els.streak.textContent = state.streak;
  els.accuracy.textContent = `${accuracy}%`;
  els.allMode.textContent = `${words.length}词`;
}

function renderToggles() {
  els.meaningToggle.classList.toggle("active", state.showMeaning);
  els.audioToggle.classList.toggle("active", state.audioOn);
  els.wordToggle.classList.toggle("active", state.showWord);
  els.meaningToggle.textContent = state.showMeaning ? "中文 开" : "中文 关";
  els.audioToggle.textContent = state.audioOn ? "音频 开" : "音频 关";
  els.wordToggle.textContent = state.showWord ? "完整词 开" : "完整词 关";
  els.speak.disabled = !state.audioOn;
}

function selectLetter(letter) {
  state.letter = letter;
  state.chapter = 0;
  state.offset = 0;
  render();
}

function selectChapter(chapter) {
  state.chapter = chapter;
  state.offset = 0;
  render();
}

function checkAnswer() {
  const item = currentWord();
  if (!item) return;

  const typed = normalize(els.answer.value);
  const target = normalize(item.word);
  state.attempts += 1;

  if (typed === target) {
    state.correct += 1;
    state.streak += 1;
    state.done += 1;
    els.feedback.textContent = "正确，继续下一词";
    els.feedback.className = "feedback ok";
    saveState();
    window.setTimeout(nextWord, 520);
    return;
  }

  state.streak = 0;
  els.feedback.textContent = `再试一次：${item.word}`;
  els.feedback.className = "feedback bad";
  els.letterRow.classList.remove("shake");
  void els.letterRow.offsetWidth;
  els.letterRow.classList.add("shake");
  renderStats();
  saveState();
}

function nextWord() {
  const chapterWords = currentChapterWords();
  if (state.offset < chapterWords.length - 1) {
    state.offset += 1;
  } else if (state.chapter < chapterCount(state.letter) - 1) {
    state.chapter += 1;
    state.offset = 0;
  } else {
    const nextLetter = nextAvailableLetter(1);
    state.letter = nextLetter;
    state.chapter = 0;
    state.offset = 0;
  }
  render();
}

function prevWord() {
  if (state.offset > 0) {
    state.offset -= 1;
  } else if (state.chapter > 0) {
    state.chapter -= 1;
    state.offset = currentChapterWords().length - 1;
  } else {
    const prevLetter = nextAvailableLetter(-1);
    state.letter = prevLetter;
    state.chapter = chapterCount(prevLetter) - 1;
    state.offset = currentChapterWords().length - 1;
  }
  render();
}

function nextAvailableLetter(direction) {
  const available = alphabet.filter((letter) => groupedWords[letter].length);
  const current = available.indexOf(state.letter);
  return available[(current + direction + available.length) % available.length];
}

function speak() {
  const item = currentWord();
  if (!state.audioOn || !item || !("speechSynthesis" in window)) return;
  speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(item.word);
  utterance.lang = "en-US";
  utterance.rate = 0.82;
  speechSynthesis.speak(utterance);
}

function toggleSetting(key) {
  state[key] = !state[key];
  render();
}

els.answer.addEventListener("input", (event) => renderLetters(event.target.value));
els.answer.addEventListener("keydown", (event) => {
  if (event.key === "Enter") checkAnswer();
});
els.check.addEventListener("click", checkAnswer);
els.prev.addEventListener("click", prevWord);
els.next.addEventListener("click", nextWord);
els.speak.addEventListener("click", speak);
els.meaningToggle.addEventListener("click", () => toggleSetting("showMeaning"));
els.audioToggle.addEventListener("click", () => toggleSetting("audioOn"));
els.wordToggle.addEventListener("click", () => toggleSetting("showWord"));
els.reset.addEventListener("click", () => {
  state = { ...defaultState };
  render();
});
