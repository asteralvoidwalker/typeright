
const DEFAULT_ACCENT = "#f2f2f2";
const DEFAULT_THEME = "dark";
const ANALYSIS_DURATION = 2000;

const passages = {
    test: "other his over so like two time work which we after get now first to or also who by well just her on if only in as at think no when have about",
    quotes: "great things are done by a series of small things brought together",
    custom: "type your own words and build your own rhythm one character at a time",
    code: 'const future = build("one line at a time");'
};

const $ = id => document.getElementById(id);

const display = $("text-display");
const typingInput = $("typing-input");
const durationSelect = $("duration-select");
const wpmEl = $("wpm");
const accuracyEl = $("accuracy");
const timeEl = $("time-left");
const resultPanel = $("result-panel");
const settingsPanel = $("settings-panel");
const backdrop = $("panel-backdrop");
const customColorInput = $("custom-color");

let mode = "test";
let duration = Number(durationSelect.value) || 15;
let timeLeft = duration;
let previousDurationValue = durationSelect.value;
let target = passages.test;
let started = false;
let finished = false;
let timerId = null;
let analysisTimer = null;
let startTime = null;
let correctCount = 0;
let typedCount = 0;
let errors = 0;
let performanceHistory = [];
let mistakeHistory = [];
let errorPositions = new Map();

let charSpans = [];
let previousTyped = "";
let lastExpectedKeyElement = null;

const keyboardKeyMap = new Map(
    [...document.querySelectorAll(".key")]
        .filter(key => key.dataset.key)
        .map(key => [key.dataset.key.toLowerCase(), key])
);

const smoothTypingStyles = document.createElement("style");

smoothTypingStyles.textContent = `
    #text-display .char {
        transition:
            color 115ms ease,
            background-color 115ms ease,
            text-shadow 115ms ease,
            opacity 115ms ease !important;
    }

    #text-display .char.correct {
        color: #f2f2f2;
        text-shadow: 0 0 7px rgba(242, 242, 242, 0.10);
    }

    #text-display .char.incorrect {
        color: #ff6464;
        background: rgba(255, 100, 100, 0.09);
        border-radius: 3px;
    }

    #text-display .char.current {
        color: var(--accent, #f2f2f2);
        background: rgba(242, 242, 242, 0.075);
        border-radius: 3px;
        box-shadow: inset 0 -2px 0 var(--accent, #f2f2f2);
    }

    .key {
        transition:
            color 110ms ease,
            background-color 110ms ease,
            border-color 110ms ease,
            transform 110ms ease,
            box-shadow 110ms ease;
    }

    .key.expected {
        box-shadow: 0 0 0 1px var(--accent, #f2f2f2);
    }

    .key:active {
        transform: scale(0.96);
    }

    #typeright-results:not([hidden]) {
        animation: tr-results-enter 380ms cubic-bezier(.2, .75, .25, 1) both;
    }

    @keyframes tr-results-enter {
        from { opacity: 0; transform: translateY(10px); }
        to { opacity: 1; transform: translateY(0); }
    }

    @media (prefers-reduced-motion: reduce) {
        #text-display .char,
        .key,
        #typeright-results:not([hidden]) {
            transition: none !important;
            animation: none !important;
        }
    }
`;

document.head.appendChild(smoothTypingStyles);

let lastSampleSecond = 0;
let lastSampleCorrect = 0;

if (!durationSelect.querySelector('option[value="custom"]')) {
    const customOption = document.createElement("option");
    customOption.value = "custom";
    customOption.textContent = "Custom";
    durationSelect.appendChild(customOption);
}

function chooseCustomDuration() {
    const answer = prompt(
        "Enter your test duration in seconds (1–3600):",
        "45"
    );

    if (answer === null) {
        durationSelect.value = String(previousDurationValue);
        return;
    }

    const value = Number(answer);

    if (!Number.isInteger(value) || value < 1 || value > 3600) {
        showToast("Enter a valid duration from 1 to 3600 seconds");
        durationSelect.value = String(previousDurationValue);
        return;
    }

    duration = value;
    previousDurationValue = "custom";
    restartTest();
}

function savePreference(key, value) {
    try {
        localStorage.setItem(key, value);
    } catch (error) {
        console.warn("Could not save preference:", error);
    }
}

function getPreference(key) {
    try {
        return localStorage.getItem(key);
    } catch {
        return null;
    }
}

function generateWords() {
    const bank = `
        other his over so like two time work which we after get now
        first to or also who by well just her on if only in as at
        think no when have about people world learn create build focus
        practice progress every small idea future skill improve
    `.trim().split(/\s+/);

    const words = [];

    for (let i = 0; i < 90; i++) {
        words.push(bank[Math.floor(Math.random() * bank.length)]);
    }

    return words.join(" ");
}

function renderPassage() {
    const fragment = document.createDocumentFragment();
    charSpans = [];

    for (let index = 0; index < target.length; index++) {
        const span = document.createElement("span");
        span.className = index === 0 ? "char current" : "char";
        span.textContent = target[index];

        charSpans.push(span);
        fragment.appendChild(span);
    }

    display.replaceChildren(fragment);
    previousTyped = "";
    lastExpectedKeyElement = null;

    updateExpectedKey();
}

function updateExpectedKey() {
    const next = target[typingInput.value.length];

    const nextKey = next === undefined
        ? null
        : keyboardKeyMap.get(next.toLowerCase()) || null;

    if (lastExpectedKeyElement === nextKey) return;

    if (lastExpectedKeyElement) {
        lastExpectedKeyElement.classList.remove("expected");
    }

    if (nextKey) {
        nextKey.classList.add("expected");
    }

    lastExpectedKeyElement = nextKey;
}

function getElapsedSeconds() {
    if (!started || !startTime) return 0;

    return Math.min(
        duration,
        Math.max(0, (Date.now() - startTime) / 1000)
    );
}

function samplePerformance() {
    if (!started || finished) return;

    const elapsed = getElapsedSeconds();
    const currentSecond = Math.floor(elapsed);

    if (currentSecond <= lastSampleSecond) return;

    const intervalCorrect = correctCount - lastSampleCorrect;
    const secondsPassed = currentSecond - lastSampleSecond;

    const intervalWpm = Math.round(
        (intervalCorrect / 5) * (60 / secondsPassed)
    );

    performanceHistory.push({
        second: currentSecond,
        wpm: intervalWpm,
        correct: correctCount,
        mistakes: errorPositions.size
    });

    lastSampleSecond = currentSecond;
    lastSampleCorrect = correctCount;
}

function beginTimer() {
    if (started || finished) return;

    started = true;
    startTime = Date.now();

    timerId = setInterval(() => {
        const elapsed = getElapsedSeconds();

        timeLeft = Math.max(
            0,
            duration - Math.floor(elapsed)
        );

        timeEl.textContent = timeLeft;

        samplePerformance();
        updateStats();

        if (elapsed >= duration) {
            finishTest();
        }
    }, 100);
}

function updateStats() {
    const elapsed = getElapsedSeconds();

    const averageWpm = elapsed > 0
        ? Math.round((correctCount / 5) / (elapsed / 60))
        : 0;

    const accuracy = typedCount > 0
        ? Math.round((correctCount / typedCount) * 100)
        : 100;

    wpmEl.textContent = started ? averageWpm : "—";
    accuracyEl.textContent = started ? `${accuracy}%` : "—";
}

function handleTyping() {
    if (finished) return;

    let typed = typingInput.value;

    if (typed.length > target.length) {
        typed = typed.slice(0, target.length);
        typingInput.value = typed;
    }

    if (typed.length > 0) beginTimer();
    if (typed === previousTyped) return;

    let changedFrom = 0;

    while (
        changedFrom < previousTyped.length &&
        changedFrom < typed.length &&
        previousTyped[changedFrom] === typed[changedFrom]
    ) {
        changedFrom++;
    }

    for (let index = changedFrom; index < previousTyped.length; index++) {
        if (previousTyped[index] === target[index]) {
            correctCount--;
        }

        errorPositions.delete(index);
    }

    for (let index = changedFrom; index < typed.length; index++) {
        const span = charSpans[index];
        if (!span) continue;

        if (typed[index] === target[index]) {
            span.className = "char correct";
            correctCount++;
        } else {
            span.className = "char incorrect";

            errorPositions.set(index, {
                position: index + 1,
                expected: target[index],
                entered: typed[index]
            });
        }
    }

    for (let index = typed.length; index < previousTyped.length; index++) {
        const span = charSpans[index];
        if (span) span.className = "char";
    }

    if (previousTyped.length < charSpans.length) {
        charSpans[previousTyped.length]?.classList.remove("current");
    }

    if (typed.length < charSpans.length) {
        charSpans[typed.length]?.classList.add("current");
    }

    previousTyped = typed;
    typedCount = typed.length;
    errors = errorPositions.size;

    updateStats();
    updateExpectedKey();

    if (typed.length === target.length) {
        finishTest();
    }
}

typingInput.addEventListener("input", handleTyping);
