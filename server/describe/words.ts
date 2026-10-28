/**
 * How travellers talk about each filter, keyed by catalog key.
 * - exact: words that name the thing itself.
 * - closeEnough: phrases that strongly imply it.
 * Claude matches by meaning, so similar phrasings and other languages count
 * too. A wish that matches either list turns the filter on; anything else is
 * left out. Edit freely: add a phrase to widen a filter, remove one to narrow it.
 */
export const WORDS: Record<string, { exact?: string[]; closeEnough?: string[] }> = {
  "entire-home": {
    exact: ["entire place", "whole house", "whole place", "all to ourselves"],
    closeEnough: [
      "secluded",
      "private",
      "no neighbors",
      "middle of nowhere",
      "hideaway",
      "off-grid",
      "disconnect",
      "couple retreat",
      "quiet getaway for two",
      "just us",
    ],
  },

  cabin: {
    exact: [
      "cabin",
      "log cabin",
      "timber cabin",
      "mountain cabin",
      "lake cabin",
      "cabin in the woods",
      "cabaña",
      "cabane",
      "hytte",
      "stuga",
      "mökki",
    ],
    closeEnough: [
      "chalet",
      "rustic place in the woods",
      "woodsy getaway",
      "tucked into the woods",
      "cozy house in the woods",
      "log home",
      "camp-style escape",
      "camp (Maine, Adirondacks)",
      "up north (Midwest)",
      "wooden walls",
      "wood-paneled interior",
      "Northwoods",
      "cottage country (Ontario)",
    ],
  },
  chalet: {
    exact: ["chalet", "mountain chalet", "mountain top chalet"],
    closeEnough: ["cabin", "alpine", "ski lodge", "ski weekend"],
  },
  castle: {
    exact: ["castle", "Burg", "château", "fortress"],
    closeEnough: ["Harry Potter", "Hogwarts", "medieval", "fairytale", "Game of Thrones", "knights"],
  },
  "earth-home": {
    exact: ["hobbit hole", "hobbit house", "hobbit home", "earth home", "underground home"],
    closeEnough: ["the Shire", "Lord of the Rings", "built into the hill"],
  },
  treehouse: {
    exact: ["treehouse", "tree house"],
    closeEnough: ["up in the trees", "in the treetops", "suspension bridges", "childhood dream"],
  },
  yurt: {
    exact: ["yurt", "Mongolian yurt", "ger"],
    closeEnough: ["glamping", "camping without needing all the gear"],
  },
  tent: {
    exact: ["tent", "safari tent", "bell tent"],
    closeEnough: ["glamping"],
  },
  dome: {
    exact: ["dome", "geodome", "geodesic dome"],
    closeEnough: ["glamping"],
  },
  "shepherds-hut": {
    exact: ["shepherd's hut"],
    closeEnough: ["glamping"],
  },

  "hot-tub": {
    exact: [
      "hot tub",
      "jacuzzi",
      "whirlpool",
      "spa pool",
      "a spa at the house",
      "cedar tub",
      "barrel hot tub",
      "wood-fired tub",
    ],
    closeEnough: [
      "soak under the stars",
      "somewhere to soak after skiing or hiking",
      "après-ski soak",
      "hot tub in the snow",
      "outdoor soak",
      "romantic getaway",
    ],
  },
  sauna: {
    exact: ["sauna", "infrared sauna", "barrel sauna"],
    closeEnough: ["sauna and cold plunge", "Nordic spa ritual"],
  },
  fireplace: {
    exact: ["fireplace", "stone fireplace", "wood stove", "wood-burning stove", "log fire"],
    closeEnough: ["cozy", "warm up by the fire", "curl up by the fire", "hygge"],
  },
  "fire-pit": {
    exact: ["fire pit", "firepit", "campfire", "bonfire"],
    closeEnough: ["s'mores", "sitting around a fire outside"],
  },
  bbq: {
    exact: ["BBQ", "barbecue", "grill", "cookout"],
    closeEnough: ["cooking outdoors"],
  },
  pool: {
    exact: ["pool", "swimming pool", "plunge pool"],
    closeEnough: ["lounging by the pool", "beating the heat"],
  },
  "patio-balcony": {
    exact: ["patio", "balcony", "terrace", "deck", "porch"],
    closeEnough: ["morning coffee outside", "outdoor seating"],
  },
  backyard: {
    exact: ["backyard", "back yard", "yard", "garden", "lawn"],
    closeEnough: ["space for the kids to run around", "big outdoor space", "room for lawn games"],
  },
  "outdoor-dining": {
    exact: ["outdoor dining", "dining outside", "eat outside", "al fresco dining"],
    closeEnough: ["dinner under the stars", "family meals outside"],
  },
  "outdoor-kitchen": {
    exact: ["outdoor kitchen", "summer kitchen"],
  },
  "outdoor-shower": {
    exact: ["outdoor shower", "open-air shower"],
    closeEnough: ["rinse off after the beach"],
  },
  hammock: {
    exact: ["hammock"],
    closeEnough: ["swing in a hammock", "lazy afternoons outside"],
  },
  kayak: {
    exact: ["kayak", "kayaks", "kayaking"],
    closeEnough: ["paddle on the lake", "paddling"],
  },
  bathtub: {
    exact: ["bathtub", "bath tub", "soaking tub", "clawfoot tub", "bubble bath"],
    closeEnough: ["long soak in the bath", "take a bath"],
  },
  "record-player": {
    exact: ["record player", "turntable", "vinyl"],
    closeEnough: ["spin records"],
  },
  piano: {
    exact: ["piano", "grand piano", "keyboard to play"],
  },
  "ping-pong": {
    exact: ["ping pong", "ping-pong", "table tennis"],
  },
  "free-cancellation": {
    exact: ["free cancellation", "fully refundable", "refundable"],
    closeEnough: ["plans might change", "in case we need to cancel", "flexible booking"],
  },
  "private-entrance": {
    exact: ["private entrance", "separate entrance", "own entrance"],
  },
  dishwasher: {
    exact: ["dishwasher"],
  },
  "high-chair": {
    exact: ["high chair", "highchair"],
    closeEnough: ["travelling with a toddler"],
  },
  workspace: {
    exact: ["desk", "workspace", "home office"],
    closeEnough: ["remote work", "workation"],
  },

  "game-room": {
    exact: ["game room", "games room", "rec room"],
    closeEnough: ["lots of games", "bowling alley", "poker table", "something to keep the group entertained"],
  },
  "pool-table": {
    exact: ["pool table", "billiards", "snooker table"],
  },
  "game-console": {
    exact: ["game console", "PlayStation", "Xbox", "Nintendo", "video games"],
    closeEnough: ["gaming"],
  },
  arcade: {
    exact: ["arcade", "arcade games", "pinball"],
    closeEnough: ["retro games"],
  },
  "board-games": {
    exact: ["board games", "puzzles"],
    closeEnough: ["game night"],
  },
  "movie-theater": {
    exact: ["movie theater", "home theater", "cinema room", "screening room"],
    closeEnough: ["movie nights on a big screen"],
  },
  playroom: {
    exact: ["playroom", "play room", "kids' playroom"],
    closeEnough: ["somewhere for the kids to play", "toys for the kids"],
  },

  waterfront: {
    exact: [
      "waterfront",
      "lakefront",
      "lake house",
      "on a lake",
      "right on the water",
      "riverfront",
      "oceanfront",
    ],
    closeEnough: [
      "dock",
      "hang out on a dock",
      "the lake is the main focus",
      "near a stream or river",
      "creek",
      "seaview",
      "fall asleep to the waves",
    ],
  },
  "lake-access": {
    exact: ["lake access"],
    closeEnough: ["near a lake", "swim in the lake", "kayak on the lake"],
  },

  beach: {
    exact: ["near the beach", "close to the beach", "beach town", "walk to the beach"],
    closeEnough: ["beach trip", "beach vacation"],
  },
  "amazing-views": {
    exact: ["view", "views", "with a view", "amazing views", "scenic view", "mountain view", "mountain views", "ocean view", "lake view"],
    closeEnough: ["scenic", "panoramic", "overlooking the valley", "wake up to the mountains"],
  },
  "top-of-the-world": {
    exact: ["top of a mountain", "on top of a mountain", "mountaintop", "summit"],
    closeEnough: ["as high in the mountains as possible", "very high on a mountain", "above the clouds"],
  },
  countryside: {
    exact: ["countryside", "rural", "in the country"],
    closeEnough: ["a lot of land", "large amount of land", "acreage", "lots of space around", "in nature", "surrounded by nature", "near nature"],
  },
  playground: {
    exact: ["playground", "swing set", "play set", "jungle gym"],
    closeEnough: ["somewhere for the kids to play outside"],
  },
  books: {
    exact: ["books", "library", "bookshelves", "reading material"],
    closeEnough: ["reading book or library home", "curl up with a book", "bookworm"],
  },

  unique: {
    exact: ["unique", "unique stays", "one of a kind", "unusual", "quirky"],
  },
  omg: {
    closeEnough: [
      "whimsical",
      "magical",
      "like something out of a fantasy film",
      "themed",
      "bucket list",
      "not a standard hotel",
    ],
  },
  design: {
    exact: ["architecture", "architectural", "design home"],
    closeEnough: ["stylish", "aesthetic", "Instagrammable"],
  },
  "guest-favorite": {
    exact: ["guest favorite", "top-rated", "highly reviewed", "best reviews"],
    closeEnough: ["fancy", "special occasion", "honeymoon"],
  },
};
