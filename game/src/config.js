'use strict';
/* Lantern Duel — card catalogue, suits and keepers. */
const LD = window.LD = window.LD || {};
LD.W = 1280; LD.H = 800;

LD.SUITS = {
  ember: { name: 'Ember', color: '#ff7a2f', deep: '#8a2c07', beats: 'leaf' },
  leaf:  { name: 'Leaf',  color: '#57c84e', deep: '#14532d', beats: 'river' },
  river: { name: 'River', color: '#3fa9e0', deep: '#0b3d66', beats: 'ember' },
  moon:  { name: 'Moon',  color: '#b78cff', deep: '#3b1d6e', beats: null },
  spell: { name: 'Spell', color: '#ffd34d', deep: '#6e4d05', beats: null },
};

/* kind: 'lantern' hangs in a lane; 'spell' resolves at once.
   flare = attack, wick = health. kw = keyword list. */
LD.CARDS = {
  spark:   { name: 'Spark Moth',      suit: 'ember', kind: 'lantern', cost: 1, flare: 2, wick: 1, kw: ['swift'],    art: 'moth',    text: 'Swift. Strikes the moment it is hung.' },
  cup:     { name: 'Teacup Lantern',  suit: 'leaf',  kind: 'lantern', cost: 1, flare: 1, wick: 3, kw: ['soothe'],   art: 'cup',     text: 'Soothe. Mend your keeper for 2.' },
  minnow:  { name: 'Minnow Glow',     suit: 'river', kind: 'lantern', cost: 1, flare: 2, wick: 2, kw: [],           art: 'fish',    text: 'A small light that swims upstream.' },
  firefly: { name: 'Firefly Jar',     suit: 'leaf',  kind: 'lantern', cost: 2, flare: 2, wick: 3, kw: ['bright'],   art: 'jar',     text: 'Bright. Bursts for 2 when it dies.' },
  heron:   { name: 'Heron Lamp',      suit: 'river', kind: 'lantern', cost: 2, flare: 3, wick: 2, kw: ['swift'],    art: 'heron',   text: 'Swift. Strikes the moment it is hung.' },
  coal:    { name: 'Coal Sprite',     suit: 'ember', kind: 'lantern', cost: 2, flare: 3, wick: 3, kw: [],           art: 'coal',    text: 'It grins while it burns you.' },
  willow:  { name: 'Willow Shade',    suit: 'leaf',  kind: 'lantern', cost: 3, flare: 2, wick: 6, kw: ['sturdy'],   art: 'willow',  text: 'Sturdy. Takes 1 less damage.' },
  ferry:   { name: 'Ferry Beacon',    suit: 'river', kind: 'lantern', cost: 3, flare: 3, wick: 5, kw: ['kindling'], art: 'boat',    text: 'Kindling. +1 ember next round.' },
  fox:     { name: 'Foxfire',         suit: 'ember', kind: 'lantern', cost: 3, flare: 4, wick: 3, kw: ['bright'],   art: 'fox',     text: 'Bright. Bursts for 2 when it dies.' },
  owl:     { name: 'Moon Owl',        suit: 'moon',  kind: 'lantern', cost: 3, flare: 3, wick: 4, kw: [],           art: 'owl',     text: 'Moon suit: no bonus, no weakness.' },
  tortoise:{ name: 'Tortoise Hearth', suit: 'leaf',  kind: 'lantern', cost: 4, flare: 3, wick: 8, kw: ['sturdy'],   art: 'turtle',  text: 'Sturdy. Takes 1 less damage.' },
  dragon:  { name: 'River Dragon',    suit: 'river', kind: 'lantern', cost: 4, flare: 5, wick: 4, kw: ['swift'],    art: 'dragon',  text: 'Swift. Strikes the moment it is hung.' },
  phoenix: { name: 'Ember Phoenix',   suit: 'ember', kind: 'lantern', cost: 5, flare: 6, wick: 5, kw: ['bright'],   art: 'phoenix', text: 'Bright. Bursts for 2 when it dies.' },
  abbess:  { name: 'Pale Abbess',     suit: 'moon',  kind: 'lantern', cost: 5, flare: 5, wick: 7, kw: ['soothe'],   art: 'abbess',  text: 'Soothe. Mend your keeper for 2.' },
  whale:   { name: 'Sky Whale',       suit: 'moon',  kind: 'lantern', cost: 6, flare: 7, wick: 8, kw: ['sturdy'],   art: 'whale',   text: 'Sturdy. Takes 1 less damage.' },
  sun:     { name: 'Second Sunrise',  suit: 'ember', kind: 'lantern', cost: 7, flare: 9, wick: 9, kw: ['bright'],   art: 'sun',     text: 'Bright. Bursts for 2 when it dies.' },
  gust:    { name: 'River Gust',      suit: 'spell', kind: 'spell', cost: 2, target: 'enemy', art: 'gust',    text: 'Deal 3 to a rival lantern.' },
  snuff:   { name: 'Snuff',           suit: 'spell', kind: 'spell', cost: 2, target: 'enemy', art: 'snuff',   text: 'Destroy a rival lantern with wick 3 or less.' },
  rekindle:{ name: 'Rekindle',        suit: 'spell', kind: 'spell', cost: 1, target: 'ally',  art: 'rekindle',text: 'Restore 4 wick to your lantern.' },
  festival:{ name: 'Lantern Festival',suit: 'spell', kind: 'spell', cost: 2, target: 'none',  art: 'festival',text: 'Draw 2 cards. Mend 1.' },
  oil:     { name: 'Spilt Oil',       suit: 'spell', kind: 'spell', cost: 3, target: 'none',  art: 'oil',     text: 'Deal 2 to every rival lantern.' },
  bell:    { name: 'Shrine Bell',     suit: 'spell', kind: 'spell', cost: 3, target: 'none',  art: 'bell',    text: 'Kindle your dimmest shrine by 1.' },
};

LD.PLAYER_DECK = ['spark','cup','minnow','firefly','heron','coal','willow',
  'ferry','fox','owl','tortoise','dragon','gust','rekindle','festival',
  'spark','minnow','firefly','coal','heron','willow','fox','gust','snuff'];

LD.KEEPERS = [
  { name: 'Mina the Wick-Keeper', short: 'MINA', life: 20, skill: 1,
    hue: '#ffb35c', line: 'Mind the wicks, dear. They mind you back.',
    deck: ['spark','cup','minnow','firefly','coal','heron','willow','ferry',
      'fox','gust','spark','cup','minnow','firefly','coal','willow','owl',
      'rekindle','heron','fox','festival','tortoise'] },
  { name: 'Old Tam of the Ferry', short: 'OLD TAM', life: 24, skill: 2,
    hue: '#6fd3e7', line: 'Forty years I have lit this crossing. Sit down.',
    deck: ['minnow','heron','ferry','willow','tortoise','dragon','gust','snuff',
      'minnow','heron','ferry','coal','fox','owl','tortoise','dragon','oil',
      'rekindle','firefly','willow','festival','phoenix'] },
  { name: 'The Pale Abbess', short: 'ABBESS', life: 28, skill: 3,
    hue: '#c9a7ff', line: 'The moon keeps what the river cannot.',
    deck: ['owl','fox','dragon','abbess','gust','snuff','oil','heron','coal',
      'owl','phoenix','abbess','whale','gust','snuff','dragon','fox','bell',
      'festival','sun','owl','phoenix'] },
];

LD.DRAFT_POOL = ['phoenix','whale','sun','dragon','abbess','bell','oil',
  'tortoise','fox','owl','festival','snuff'];

LD.KEYWORD_LABEL = { swift: 'SWIFT', bright: 'BRIGHT', sturdy: 'STURDY',
  kindling: 'KINDLING', soothe: 'SOOTHE' };
