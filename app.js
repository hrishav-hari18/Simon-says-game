let gameSeq = [];
let userSeq = [];

let btns = ["yellow", "red", "purple", "green"];

let started = false;
let level = 0;
let isPlaying = false;
let soundOn = true;

let h2 = document.querySelector("#status");
let scoreDisplay = document.querySelector("#score");
let highScoreDisplay = document.querySelector("#highScore");

// High score
let highScore = localStorage.getItem("highScore") || 0;
highScoreDisplay.innerText = `High Score: ${highScore}`;

// Audio
let audioCtx = new (window.AudioContext || window.webkitAudioContext)();

const freqMap = {
    red: 261.6,
    yellow: 329.6,
    green: 392.0,
    purple: 523.3
};

function playSound(color, duration = 0.25) {
    if (!soundOn) return;

    let osc = audioCtx.createOscillator();
    let gain = audioCtx.createGain();

    osc.frequency.value = freqMap[color];
    osc.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start();
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
    osc.stop(audioCtx.currentTime + duration);
}

function playWrongSound() {
    if (!soundOn) return;

    let osc = audioCtx.createOscillator();
    let gain = audioCtx.createGain();

    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(200, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(50, audioCtx.currentTime + 0.5);

    osc.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start();
    osc.stop(audioCtx.currentTime + 0.5);
}

// Start
document.querySelector("#startBtn").addEventListener("click", () => {
    if (!started) {
        audioCtx.resume();
        started = true;
        levelUp();
    }
});

// Toggle sound
document.querySelector("#soundBtn").addEventListener("click", function(){
    soundOn = !soundOn;
    this.innerText = soundOn ? "Sound: ON" : "Sound: OFF";
});

// Flash
function gameFlash(btn) {
    playSound(btn.id);
    btn.classList.add("flash");
    setTimeout(() => btn.classList.remove("flash"), 200);
}

function userFlash(btn) {
    playSound(btn.id);
    btn.classList.add("userFlash");
    setTimeout(() => btn.classList.remove("userFlash"), 200);
}

// LEVEL LOGIC (HARD RANDOM)
function levelUp() {
    userSeq = [];
    level++;

    h2.innerText = `Level ${level}`;
    scoreDisplay.innerText = `Score: ${level}`;

    let addCount = Math.random() < 0.3 ? 2 : 1;

    for (let k = 0; k < addCount; k++) {
        let randColor;

        do {
            randColor = btns[Math.floor(Math.random() * 4)];
        } while (
            gameSeq.length >= 2 &&
            randColor === gameSeq.at(-1) &&
            randColor === gameSeq.at(-2)
        );

        gameSeq.push(randColor);
    }

    // Partial shuffle
    if (level > 3 && Math.random() < 0.3) {
        let i = Math.floor(Math.random() * gameSeq.length);
        let j = Math.floor(Math.random() * gameSeq.length);
        [gameSeq[i], gameSeq[j]] = [gameSeq[j], gameSeq[i]];
    }

    playSequence();
}

// PLAY SEQUENCE (IRREGULAR TIMING)
function playSequence() {
    isPlaying = true;
    let i = 0;
    let baseSpeed = Math.max(200, 600 - level * 25);

    function playNext() {
        if (i >= gameSeq.length) {
            isPlaying = false;
            return;
        }

        let color = gameSeq[i];
        let btn = document.querySelector(`#${color}`);
        gameFlash(btn);

        i++;
        let delay = baseSpeed + Math.random() * 200;

        setTimeout(playNext, delay);
    }

    playNext();
}

// CHECK
function checkAns(idx) {
    if (userSeq[idx] === gameSeq[idx]) {
        if (userSeq.length === gameSeq.length) {
            setTimeout(levelUp, 800);
        }
    } else {
        gameOver();
    }
}

// CLICK
function btnPress() {
    if (isPlaying) return;

    let btn = this;
    userFlash(btn);

    userSeq.push(btn.id);
    checkAns(userSeq.length - 1);
}

// GAME OVER
function gameOver() {
    playWrongSound();

    document.body.classList.add("game-over");
    setTimeout(() => document.body.classList.remove("game-over"), 200);

    h2.innerHTML = `Game Over! Score: <b>${level}</b><br>Press Start`;

    if (level > highScore) {
        highScore = level;
        localStorage.setItem("highScore", highScore);
        highScoreDisplay.innerText = `High Score: ${highScore}`;
    }

    reset();
}

// EVENTS
document.querySelectorAll(".btn").forEach(btn => {
    btn.addEventListener("click", btnPress);
});

// RESET
function reset() {
    started = false;
    gameSeq = [];
    userSeq = [];
    level = 0;
}