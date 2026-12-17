import type { Card } from "./types";

// Each phrase completes "I see …". The first character is a direction,
// not a probability. Releasing a burden can be constructive in reverse.
const major = [
  ["+a leap into unfamiliar territory", "-a false start born of impatience"],
  ["+the confidence to start something", "-an idea losing focus"],
  ["0something still taking shape in private", "-a clue being overlooked"],
  ["+care that has room to grow", "-someone giving more than they can spare"],
  ["+a decision backed by firm boundaries", "-an attempt to control the outcome"],
  ["0a pull toward the familiar", "0a break with other people’s expectations"],
  ["+a choice made with the heart", "-two people wanting different things"],
  ["+a clear sense of direction", "-an effort being pulled in two directions"],
  ["+the courage to stay gentle", "0a brave face covering self-doubt"],
  ["0a need for time alone", "-a retreat that has gone on too long"],
  ["+a turn in circumstances", "0a familiar cycle repeating"],
  ["0a decision that needs a fair hearing", "-an imbalance being left unanswered"],
  ["0a pause that changes the view", "-waiting without a clear purpose"],
  ["0an old chapter drawing to a close", "-a reluctance to let go of the past"],
  ["+two different needs finding a rhythm", "-a pace that is hard to sustain"],
  ["-a strong pull toward a familiar habit", "+the first real break from an old pattern"],
  ["-a sudden change of plans", "0a reckoning being put off"],
  ["+hope returning after a difficult stretch", "0a hard time trusting a good sign"],
  ["0more uncertainty than anyone is saying", "+a misunderstanding beginning to clear"],
  ["+something coming out into the open", "0a promising development with a delay"],
  ["+a second look at a past decision", "-a decision postponed for fear of getting it wrong"],
  ["+a long effort coming full circle", "0unfinished business"],
];
const suits = {
  cups: [
    ["+a fresh emotional opening", "0feelings being held back"],
    ["+a willingness to meet halfway", "-a connection that feels uneven"],
    ["+an invitation back into the group", "-too many outside voices"],
    ["0an offer getting little response", "+interest stirring after a quiet spell"],
    ["-disappointment coloring the present", "+a willingness to look beyond a loss"],
    ["+a warm connection to the past", "0a past that is hard to leave behind"],
    ["0more possibilities than clear choices", "+one wish coming into focus"],
    ["-a quiet step away", "0a pull to revisit what was left behind"],
    ["+a wish within reach", "0a result that may feel surprisingly empty"],
    ["+a sense of belonging", "-tension behind a happy appearance"],
    ["+a tentative show of affection", "0an apology that is hard to voice"],
    ["+an invitation with real warmth", "-a promise running ahead of action"],
    ["+careful attention to someone’s feelings", "-the strain of absorbing everyone’s moods"],
    ["+emotional steadiness", "0a reluctance to show vulnerability"],
  ],
  wands: [
    ["+a sudden spark of enthusiasm", "0a promising start on hold"],
    ["0a decision about the next step", "-a retreat to familiar ground"],
    ["+a first sign of progress", "0a longer wait for results"],
    ["+a milestone worth sharing", "0an unsettled home base"],
    ["-competing demands", "0a disagreement going unvoiced"],
    ["+effort winning recognition", "0a need to feel appreciated"],
    ["0a boundary being defended", "-weariness from defending the same point"],
    ["+news gathering speed", "-mixed messages causing a delay"],
    ["0caution after a difficult experience", "-a defense becoming exhausting"],
    ["-too much responsibility in one place", "+a burden beginning to lift"],
    ["+a curious first move", "0a spark without a plan"],
    ["+a bold move toward change", "-a rush of interest that may not last"],
    ["+the confidence to be seen", "0a quiet struggle with confidence"],
    ["+a willingness to take the lead", "-impatience with someone else’s pace"],
  ],
  swords: [
    ["+a moment of unusual clarity", "-a conversation clouded by assumptions"],
    ["0a choice being put off", "-pressure to decide before things are clear"],
    ["-a hurt that still matters", "+a wound beginning to heal"],
    ["0a deliberate stretch of quiet", "-restlessness after a long pause"],
    ["-an argument nobody wins", "+a chance to lay down an old argument"],
    ["+a move toward calmer ground", "0a difficult transition still underway"],
    ["0a guarded approach", "+a chance to speak more openly"],
    ["-a feeling of being boxed in", "+a way out of a limiting belief"],
    ["-a worry growing in the silence", "0the first easing of an old worry"],
    ["-a situation reaching its limit", "+the first steps after a difficult ending"],
    ["0a watchful wait for more information", "-confusion caused by secondhand information"],
    ["+a direct approach", "-sharp words coming too quickly"],
    ["+a clear boundary finally being voiced", "-a guarded response to criticism"],
    ["+a decision based on facts", "-a rigid position leaving little room to talk"],
  ],
  pentacles: [
    ["+a practical opportunity", "0an offer that needs a closer look"],
    ["0two priorities competing for time", "-a juggling act becoming unsustainable"],
    ["+people working well together", "-a lack of agreement over who does what"],
    ["0a need to protect what feels secure", "+a willingness to loosen control"],
    ["-a fear of being left without support", "+help becoming easier to accept"],
    ["+an exchange that goes both ways", "-an uneven share of the effort"],
    ["0a pause to weigh the results", "-frustration with slow progress"],
    ["+steady work behind the scenes", "0an effort that needs a new approach"],
    ["+a growing sense of independence", "0uncertainty about standing alone"],
    ["+a commitment built to last", "-a disagreement about long-term priorities"],
    ["+a concrete new plan", "0a plan still missing a first step"],
    ["+a slow but reliable approach", "-a routine that has become a rut"],
    ["+care expressed through practical help", "-care for others leaving little room for rest"],
    ["+a steady hand with responsibility", "-a fear of losing material security"],
  ],
};
const ranks = "ace two three four five six seven eight nine ten page knight queen king".split(" ");

export function signal(card: Card) {
  const rank = card.id.split("-")[1]!;
  const pair = card.suit ? suits[card.suit][ranks.indexOf(rank)] : major[Number(rank)];
  if (!pair) throw new Error("Unknown tarot card");
  const value = pair[card.reversed ? 1 : 0]!;
  return { image: value.slice(1), direction: value[0] === "+" ? 1 : value[0] === "-" ? -1 : 0 };
}

export function named(card: Card) {
  const name = card.name.startsWith("The ")
    ? "the " + card.name.slice(4)
    : card.suit
      ? "the " + card.name
      : card.name;
  return name + (card.reversed ? " reversed" : "");
}
