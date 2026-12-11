const goal = "kaka";

let all_words;
let guesses;
let guess = "";
let won = false;

fetch("negybetus.txt")
  .then((response) => response.text())
  .then(initGame);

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
  let puzzle_pool = all_words
    .filter(
      (_, i) =>
        all_neighbors[i] && levels.slice(0, 3).every((level) => !level[i]),
    )
    .sort((a, b) => hash(a) - hash(b));
  let todays_word =
    puzzle_pool[
      Math.floor(new Date() / (1000 * 60 * 60 * 24)) % puzzle_pool.length
    ];
  guesses = [todays_word];
  updateBoard();
  document.addEventListener("keydown", onKeyDown);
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
  if (key === "backspace") {
    removeLetter();
    return;
  }
  if (key === "enter") {
    submitGuess();
  }
}

function addLetter(letter) {
  guess = (guess + letter).slice(0, 4);
}

function removeLetter() {
  guess = guess.slice(0, -1);
}

function submitGuess() {
  if (guess.length < 4) {
    return;
  }
  if (!isNeighbor(guess, guesses[guesses.length - 1])) {
    return;
  }
  if (!all_words.includes(guess)) {
    return;
  }
  guesses.push(guess);
  if (guess === goal) {
    won = true;
    alert("nyertél");
  }
  guess = "";
}

function updateBoard() {
  document.getElementById("board").innerText =
    guesses.join("\n") + "\n" + guess;
}
