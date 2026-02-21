// ==== Elements ====
let box = document.getElementById("box");
let scoreDisplay = document.getElementById("score");
let highScoreDisplay = document.getElementById("highScore");
let levelDisplay = document.getElementById("level");
let timeDisplay = document.getElementById("time");
let comboDisplay = document.getElementById("combo");
let overlay = document.getElementById("overlay");
let startBtn = document.getElementById("startBtn");
let restartBtn = document.getElementById("restartBtn");
let countdown = document.getElementById("countdown");
let leaderboardBtn = document.getElementById("leaderboardBtn");
let leaderboardScreen = document.getElementById("leaderboardScreen");
let leaderboardList = document.getElementById("leaderboardList");
let backBtn = document.getElementById("backBtn");

// ==== Game Variables ====
let score = 0;
let combo = 1;
let level = 1;
let timeLeft = 10;
let boxSize = 60;
let timer;
let moveInterval;
let speed = 1000;
let highScore = localStorage.getItem("highScore") || 0;

// ==== Initialize ====
highScoreDisplay.textContent = highScore;
levelDisplay.textContent = level;

// ==== Leaderboard Functions ====
function saveScore(newScore) {
  let scores = JSON.parse(localStorage.getItem("leaderboard")) || [];
  scores.push({ score: newScore, level: level });
  scores.sort((a, b) => b.score - a.score);
  scores = scores.slice(0, 5);
  localStorage.setItem("leaderboard", JSON.stringify(scores));
}

function displayLeaderboard() {
  let scores = JSON.parse(localStorage.getItem("leaderboard")) || [];
  leaderboardList.innerHTML = "";
  scores.forEach((item, index) => {
    let li = document.createElement("li");
    li.textContent = `#${index+1} - Score: ${item.score}, Level: ${item.level}`;
    leaderboardList.appendChild(li);
  });
}

// ==== Box Movement ====
function moveBox() {
  let max = 400 - boxSize;
  let x = Math.random() * max;
  let y = Math.random() * max;

  box.style.left = x + "px";
  box.style.top = y + "px";

  box.style.transform = "scale(0)";
  setTimeout(() => box.style.transform = "scale(1)", 50);
}

// ==== Countdown ====
function startCountdown(callback) {
  let count = 3;
  countdown.textContent = count;

  let cd = setInterval(() => {
    count--;
    if (count > 0) countdown.textContent = count;
    else {
      clearInterval(cd);
      countdown.textContent = "GO!";
      setTimeout(() => { countdown.textContent = ""; callback(); }, 500);
    }
  }, 1000);
}

// ==== Level-Up Function ====
function levelUp() {
  level++;
  levelDisplay.textContent = level;

  // Increase difficulty
  if (speed > 300) speed -= 100;
  if (boxSize > 30) boxSize -= 5;

  // Optional: flash level up
  countdown.textContent = `LEVEL ${level}`;
  setTimeout(() => { countdown.textContent = ""; }, 800);

  clearInterval(moveInterval);
  moveInterval = setInterval(moveBox, speed);
}

// ==== Start Game ====
function startGame() {
  score = 0;
  combo = 1;
  level = 1;
  timeLeft = 10;
  boxSize = 60;
  speed = 1000;

  scoreDisplay.textContent = score;
  comboDisplay.textContent = "x" + combo;
  timeDisplay.textContent = timeLeft;
  levelDisplay.textContent = level;
  scoreDisplay.classList.add("flash");
setTimeout(() => {
  scoreDisplay.classList.remove("flash");
}, 300);

  overlay.style.display = "none";
  restartBtn.style.display = "none";

  startCountdown(() => {
    box.style.display = "block";
    moveBox();
    moveInterval = setInterval(moveBox, speed);

    timer = setInterval(() => {
      timeLeft--;
      timeDisplay.textContent = timeLeft;

      // Level up every 10 points
      if (score > 0 && score % 10 === 0 && score / 10 === level) {
        levelUp();
      }

      // Increase speed every 2 seconds as bonus
      if (timeLeft % 2 === 0 && speed > 300) {
        clearInterval(moveInterval);
        moveInterval = setInterval(moveBox, speed);
      }

      if (timeLeft === 0) {
        clearInterval(timer);
        clearInterval(moveInterval);
        box.style.display = "none";
        restartBtn.style.display = "inline-block";
        saveScore(score);

        if (score > highScore) {
          highScore = score;
          localStorage.setItem("highScore", highScore);
          highScoreDisplay.textContent = highScore;
        }
      }
    }, 1000);
  });
}

// ==== Box Click Logic ====
box.addEventListener("click", function() {
  score += combo;
  combo++;
  scoreDisplay.textContent = score;
  comboDisplay.textContent = "x" + combo;
  moveBox();
});

// ==== Leaderboard Buttons ====
leaderboardBtn.addEventListener("click", function() {
  displayLeaderboard();
  leaderboardScreen.style.display = "flex";
});

backBtn.addEventListener("click", function() {
  leaderboardScreen.style.display = "none";
});

// ==== Start / Restart Buttons ====
restartBtn.addEventListener("click", startGame);
startBtn.addEventListener("click", startGame);