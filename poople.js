const goal = "kaka";
const keys = ["öüó⌫", "qwertzuiopőú↵", "asdfghjkléáű", "íyxcvbnm"];

let board = document.getElementById("board");
let error = document.getElementById("error");
let keyboard = document.getElementById("keyboard");
let all_words;
let guesses;
let guess = "";
let min_steps;
let won = false;

fetch("negybetus.txt")
  .then((response) => response.text())
  .then(initGame);

document.addEventListener("keydown", onKeyDown);
initKeyboard();

function initGame(wordlist) {
  all_words = wordlist.split("\n");
  let all_neighbors = Array(all_words.length).fill(false);
  all_neighbors[all_words.indexOf(goal)] = true;
  let more_neighbors = all_neighbors;
  let levels = [];
  do {
    let neighbor_list = all_words.filter((_, i) => all_neighbors[i]);
    more_neighbors = all_words.map(
      (word, i) => !all_neighbors[i] && hasNeighborIn(word, neighbor_list),
    );
    levels.push(more_neighbors);
    all_neighbors = all_neighbors.map((flag, i) => flag || more_neighbors[i]);
  } while (more_neighbors.includes(true));
  let low_levels = levels.slice(0, 3);
  let puzzle_pool = all_words
    .filter(
      (_, i) => all_neighbors[i] && low_levels.every((level) => !level[i]),
    )
    .sort((a, b) => hash(a) - hash(b));
  let today = Math.floor(new Date() / (1000 * 60 * 60 * 24));
  let todays_word = puzzle_pool[today % puzzle_pool.length];
  guesses = [todays_word];
  min_steps =
    levels.findIndex((level) => level[all_words.indexOf(todays_word)]) + 1;
  updateBoard();
}

function hasNeighborIn(word, words) {
  return words.some((w) => isNeighbor(w, word));
}

function isNeighbor(w1, w2) {
  let one_strike = false;
  for (let i = 0; i < 4; i++) {
    if (w1[i] === w2[i]) {
      continue;
    }
    if (one_strike) {
      return false;
    }
    one_strike = true;
  }
  return true;
}

function hash(str) {
  return Array.from(str)
    .map((ch) => ch.charCodeAt(0))
    .reduce((acc, ch) => ((acc * 4790117) ^ (ch * 8202629)) % 100000, 0);
}

function onKeyDown(event) {
  if (won) {
    return;
  }
  processKey(event.key);
  updateBoard();
}

function processKey(key) {
  key = key.toLowerCase();
  if (key.match(/^[a-záéíóöőúüű]$/)) {
    addLetter(key);
    return;
  }
  if (key === "backspace" || key === "⌫") {
    removeLetter();
    return;
  }
  if (key === "enter" || key === "↵") {
    submitGuess();
  }
}

function addLetter(letter) {
  guess = (guess + letter).slice(0, 4);
}

function removeLetter() {
  guess = guess.slice(0, -1);
  clearError();
}

function submitGuess() {
  if (guess.length < 4) {
    return;
  }
  if (!all_words.includes(guess)) {
    showError("Ismeretlen szó.");
    return;
  }
  if (!isNeighbor(guess, guesses[guesses.length - 1])) {
    showError("Nem 1 betű különbség.");
    return;
  }
  if (guesses.includes(guess)) {
    guesses = guesses.slice(0, guesses.indexOf(guess) + 1);
    guess = "";
    return;
  }
  guesses.push(guess);
  if (guess === goal) {
    won = true;
    alert(
      "Gratulálok, megoldottad!\n" +
        `${guesses.length - 1} lépést használtál.\n` +
        `A legrövidebb megoldás ${min_steps} lépés.`,
    );
  }
  guess = "";
}

function updateBoard() {
  let table = document.createElement("table");
  let rows = guesses.concat(won ? [] : [guess]);
  for (let i = 0; i < rows.length; i++) {
    let word = rows[i];
    let row = table.insertRow();
    for (let j = 0; j < 4; j++) {
      let cell = row.insertCell();
      cell.innerText = word[j] || " ";
      if (word[j] === goal[j] && i < guesses.length) {
        cell.classList.add("poopy");
      }
    }
  }
  board.innerHTML = "";
  board.appendChild(table);
  error.scrollIntoView({ behavior: "smooth" });
}

function showError(message) {
  error.innerText = message;
  board.classList.add("shake");
  setTimeout(() => board.classList.remove("shake"), 500);
}

function clearError() {
  error.innerText = "";
}

function initKeyboard() {
  for (let row of keys) {
    let div = document.createElement("div");
    for (let key of row) {
      let button = document.createElement("button");
      button.innerText = key;
      button.onclick = function () {
        processKey(key);
        updateBoard();
      };
      div.appendChild(button);
    }
    keyboard.appendChild(div);
  }
}