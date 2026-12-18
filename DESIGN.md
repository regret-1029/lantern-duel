# Lantern Duel — design document

Written 2026-12-18, after the 08:00 CST opening of
best-card-game-20261218-0000.

## The game in one breath

On the longest night of the year, three stone shrines stand dark along a
river. You and a rival keeper duel with hands of living lantern-cards:
spend ember to hang a lantern in one of three lanes, and at the end of
your turn every lantern you own flares and strikes whatever faces it —
the rival lantern in its lane, or the rival keeper herself, kindling
that lane's shrine. Lanterns burn down as they fight. Win by snuffing
the rival's life to zero or by kindling all three shrines twice each.
Beat three keepers in a row, drafting a new card after each victory,
to become Keeper of the Long Night.

## Why each hand is a decision

- **Open hands.** Both hands are face-up on the table. You can read the
  rival's next play and counter it; she reads yours.
- **Three lanes, one lantern each.** A lantern in an open lane hits the
  keeper and kindles a shrine; a lantern opposite a rival must burn
  through it first, and only the spill-over reaches the keeper.
- **Suit cycle.** Ember (orange triangle) beats Leaf (green leaf),
  Leaf beats River (blue droplet), River beats Ember; Moon (violet
  crescent) is wild and takes no bonus and gives none. Advantage is
  +2 flare damage, told by colour and shape, never by text alone.
- **Burn-down.** Every lantern loses 1 wick each time it strikes, so a
  big lantern is a clock, not a wall. Timing a Rekindle or a Snuff
  against that clock is the core tactical read.
- **Ember curve.** Ember grows 3, 4, 5, 6, 7 across rounds and refills
  each round; unspent ember is lost, so cheap cards combo early and
  the 6- and 7-cost giants land late.
- **Keywords.** Swift strikes the moment it is hung, wick unburned;
  Bright bursts for 2 when it dies; Sturdy takes 1 less damage;
  Kindling banks +1 ember next round; Soothe mends the keeper for 2
  on entry. Only a clean hit through an open lane kindles a shrine —
  spill-over through a dying lantern wounds but does not kindle, so
  blocking a lane always protects its shrine.

## The campaign

1. **Mina the Wick-Keeper** — 20 life, gentle deck, forgiving AI.
2. **Old Tam of the Ferry** — 24 life, Sturdy river lanterns, blocks
   your strongest lane and snuffs your weakest lantern.
3. **The Pale Abbess** — 28 life, Moon giants and Gusts, plays for
   shrine kindling first and trades up whenever she can.

Between keepers you draft 1 of 3 cards into your deck and mend 6 life.
Score counts damage dealt, shrines kindled, rounds survived and
keepers beaten, so even a loss screen shows what the run was worth.

## Screens the screenshots must prove

Title with the three hero lanterns; the table mid-duel with both hands
face-up, readable cost/flare/wick on every card, both life totals huge,
shrine pips and ember orbs; the victory screen over the lit shrines;
the defeat screen as your last lantern gutters out.

## Feel

Cards slide and flip from the hand, snap into their lane with a ring of
sparks; combat lunges lane by lane with floating damage, screen shake
on keeper hits, and a shower of embers on a shrine kindling. All art is
canvas vector drawing; all sound is WebAudio synth (paper slide, glass
chime, flame whoosh, shrine bell). Keyboard and mouse both play the
whole game: 1-7 pick a card, Q/W/E choose a lane, Space ends the turn,
arrows + Enter drive menus, P pause, M mute, R restart, H help.
