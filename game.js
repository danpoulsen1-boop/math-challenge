"use strict";

const $ = id => document.getElementById(id);
const elements = {
  startScreen: $("startScreen"), gameScreen: $("gameScreen"), resultScreen: $("resultScreen"),
  roundNo: $("roundNo"), score: $("score"), highScore: $("highScore"), largeCount: $("largeCount"),
  target: $("target"), numbers: $("numbers"), timer: $("timer"), timerBar: $("timerBar"),
  expression: $("expression"), currentValue: $("currentValue"), message: $("message"),
  resultTitle: $("resultTitle"), playerResult: $("playerResult"), distance: $("distance"),
  roundPoints: $("roundPoints"), solutionText: $("solutionText"), nextRoundBtn: $("nextRoundBtn")
};

const game = {
  round: 1, maxRounds: 10, score: 0, target: 0, numbers: [], tokens: [], selectedOp: null,
  seconds: 30, interval: null, finished: false,
  highScore: Number(localStorage.getItem("mathChallengeHighScore") || 0)
};
elements.highScore.textContent = game.highScore;

function sampleWithoutReplacement(pool, count) {
  const copy = [...pool], result = [];
  while (result.length < count) result.push(copy.splice(Math.floor(Math.random() * copy.length), 1)[0]);
  return result;
}

function makeRound() {
  clearInterval(game.interval);
  game.finished = false; game.seconds = 30; game.tokens = []; game.selectedOp = null;
  const largeCount = Number(elements.largeCount.value);
  const large = sampleWithoutReplacement([25, 50, 75, 100], largeCount);
  const smallPool = [1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10];
  const small = sampleWithoutReplacement(smallPool, 6 - largeCount);
  game.numbers = [...large, ...small].sort(() => Math.random() - .5);
  game.target = 100 + Math.floor(Math.random() * 900);
  renderRound();
  show("gameScreen");
  startTimer();
}

function renderRound() {
  elements.roundNo.textContent = game.round;
  elements.score.textContent = game.score;
  elements.target.textContent = game.target;
  elements.timer.textContent = game.seconds;
  elements.timerBar.style.width = "100%";
  elements.timerBar.classList.remove("danger");
  elements.numbers.innerHTML = "";
  game.numbers.forEach((value, index) => {
    const b = document.createElement("button");
    b.className = "number-tile"; b.textContent = value; b.dataset.index = index;
    b.setAttribute("aria-label", `Brug tallet ${value}`);
    b.addEventListener("click", () => chooseNumber(index));
    elements.numbers.appendChild(b);
  });
  document.querySelectorAll(".op-btn").forEach(b => b.classList.remove("selected"));
  elements.message.textContent = "";
  updateExpression();
}

function chooseNumber(index) {
  if (game.finished || game.tokens.some(t => t.type === "number" && t.index === index)) return;
  const expectNumber = game.tokens.length === 0 || game.tokens.at(-1).type === "op";
  if (!expectNumber) { setMessage("Vælg først en regneart."); return; }
  game.tokens.push({ type: "number", value: game.numbers[index], index });
  document.querySelector(`[data-index="${index}"]`).classList.add("used");
  document.querySelector(`[data-index="${index}"]`).disabled = true;
  if (game.selectedOp) game.selectedOp = null;
  document.querySelectorAll(".op-btn").forEach(b => b.classList.remove("selected"));
  setMessage(""); updateExpression();
}

function chooseOperator(op, button) {
  if (game.finished || !game.tokens.length || game.tokens.at(-1).type === "op") {
    setMessage("Vælg først et tal."); return;
  }
  game.tokens.push({ type: "op", value: op }); game.selectedOp = op;
  document.querySelectorAll(".op-btn").forEach(b => b.classList.remove("selected"));
  button.classList.add("selected"); updateExpression();
}

function calculate() {
  if (!game.tokens.length || game.tokens.at(-1).type === "op") return null;
  let value = game.tokens[0].value;
  for (let i = 1; i < game.tokens.length; i += 2) {
    const op = game.tokens[i].value, n = game.tokens[i + 1].value;
    if (op === "+") value += n;
    if (op === "-") value -= n;
    if (op === "*") value *= n;
    if (op === "/") value /= n;
    if (value <= 0 || !Number.isInteger(value)) return { invalid: true };
  }
  return { value };
}

function updateExpression() {
  if (!game.tokens.length) {
    elements.expression.textContent = "Vælg et tal"; elements.currentValue.textContent = "Resultat: –"; return;
  }
  elements.expression.textContent = game.tokens.map(t => t.type === "op" ? ({"*":"×","/":"÷","-":"−","+":"+"}[t.value]) : t.value).join(" ");
  const result = calculate();
  elements.currentValue.textContent = result?.invalid ? "Ugyldigt mellemresultat" : `Resultat: ${result?.value ?? "–"}`;
}

function undo() {
  if (game.finished || !game.tokens.length) return;
  const last = game.tokens.pop();
  if (last.type === "number") {
    const btn = document.querySelector(`[data-index="${last.index}"]`);
    btn.disabled = false; btn.classList.remove("used");
  }
  document.querySelectorAll(".op-btn").forEach(b => b.classList.remove("selected"));
  updateExpression(); setMessage("");
}

function resetExpression() {
  if (game.finished) return;
  game.tokens = [];
  document.querySelectorAll(".number-tile").forEach(b => { b.disabled = false; b.classList.remove("used", "selected"); });
  document.querySelectorAll(".op-btn").forEach(b => b.classList.remove("selected"));
  updateExpression(); setMessage("");
}

function startTimer() {
  game.interval = setInterval(() => {
    game.seconds--;
    elements.timer.textContent = game.seconds;
    elements.timerBar.style.width = `${(game.seconds / 30) * 100}%`;
    if (game.seconds <= 10) elements.timerBar.classList.add("danger");
    if (game.seconds <= 0) finishRound(true);
  }, 1000);
}

function scoreFor(distance) { return distance === 0 ? 10 : distance <= 5 ? 7 : distance <= 10 ? 5 : 0; }

function finishRound(timeOut = false) {
  if (game.finished) return;
  const result = calculate();
  if (!timeOut && (!result || result.invalid)) { setMessage("Regnestykket skal ende med et positivt heltal."); return; }
  game.finished = true; clearInterval(game.interval);
  const value = result && !result.invalid ? result.value : null;
  const distance = value === null ? null : Math.abs(value - game.target);
  const points = distance === null ? 0 : scoreFor(distance);
  game.score += points;

  elements.playerResult.textContent = value ?? "Ingen";
  elements.distance.textContent = distance ?? "–";
  elements.roundPoints.textContent = points;
  elements.resultTitle.textContent = distance === 0 ? "PERFEKT RAMT!" : distance !== null && distance <= 10 ? "STÆRKT REGNET!" : "TIDEN ER GÅET";
  elements.solutionText.textContent = "Finder den bedste løsning…";
  elements.nextRoundBtn.textContent = game.round >= game.maxRounds ? "SE SLUTRESULTAT" : "NÆSTE RUNDE";
  show("resultScreen");

  setTimeout(() => {
    const best = solveNumbers(game.numbers, game.target);
    elements.solutionText.textContent = `${best.expression} = ${best.value}${best.diff === 0 ? "" : ` (afstand ${best.diff})`}`;
  }, 50);
}

function nextRound() {
  if (game.round >= game.maxRounds) {
    if (game.score > game.highScore) {
      game.highScore = game.score; localStorage.setItem("mathChallengeHighScore", game.highScore);
      elements.highScore.textContent = game.highScore;
    }
    elements.resultTitle.textContent = `SLUTSCORE: ${game.score}`;
    elements.solutionText.textContent = game.score >= 80 ? "Fremragende! Du er en ægte talmester." : game.score >= 50 ? "Flot spil. Du har styr på tallene." : "Godt kæmpet. Prøv igen og slå din score.";
    elements.nextRoundBtn.classList.add("hidden");
    return;
  }
  game.round++; makeRound();
}

function newGame() {
  clearInterval(game.interval); game.round = 1; game.score = 0; game.finished = false;
  elements.score.textContent = 0; elements.roundNo.textContent = 1; elements.nextRoundBtn.classList.remove("hidden");
  show("startScreen");
}

function show(id) {
  [elements.startScreen, elements.gameScreen, elements.resultScreen].forEach(el => el.classList.add("hidden"));
  elements[id].classList.remove("hidden");
}
function setMessage(text) { elements.message.textContent = text; }

$("startGameBtn").addEventListener("click", makeRound);
$("undoBtn").addEventListener("click", undo);
$("resetBtn").addEventListener("click", resetExpression);
$("submitBtn").addEventListener("click", () => finishRound(false));
$("nextRoundBtn").addEventListener("click", nextRound);
$("newGameBtn").addEventListener("click", newGame);
document.querySelectorAll(".op-btn").forEach(b => b.addEventListener("click", () => chooseOperator(b.dataset.op, b)));
$("howBtn").addEventListener("click", () => $("howDialog").showModal());
$("closeHowBtn").addEventListener("click", () => $("howDialog").close());
