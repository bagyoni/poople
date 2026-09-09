import { open } from "node:fs/promises";

let all_words = [];
let file = await open("./negybetus.txt");

for await (const line of file.readLines()) {
  all_words.push(line);
}

let goal = "kaka";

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
      all_neighbors[i] && !levels[0][i] && !levels[1][i] && !levels[2][i],
  )
  .sort((a, b) => hash(a) - hash(b));

console.log(puzzle_pool.length);

let todays_word =
  puzzle_pool[
    Math.floor(new Date() / (1000 * 60 * 60 * 24)) % puzzle_pool.length
  ];

console.log(
  todays_word +
    " " +
    levels.findIndex((level) => level[all_words.indexOf(todays_word)]),
);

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
