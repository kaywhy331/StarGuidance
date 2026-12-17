import { named, signal } from "./signals";
import type { Card, Passage, Person, Sitting } from "./types";

// Topic determines where to look in the same spread. The answer itself
// comes from that part of the draw, never from the birth profile.
type Topic = [string, RegExp, number, number, string, string, string, string];
const topics: Topic[] = [
  [
    "reach",
    /\b(should i|do i|can i|shall i|if i)\b.*\b(text|call|ask|tell|reach out|message|contact|apologize|talk|say|approach|write)\b/i,
    3,
    7,
    "I’d reach out once, gently. A small invitation looks more promising than a long explanation.",
    "I’d keep it light. A simple hello gives the other person room to answer freely.",
    "I’d give it space for now, especially if you’ve already tried to get in touch.",
    "If contact is welcome, try “I’ve been thinking of you. Would you like to catch up?”",
  ],
  [
    "other",
    /\b(cheat\w*|someone else|somebody else|affair\w*|seeing (?:another|someone)|unfaithful|other (woman|man))\b/i,
    3,
    5,
    "I can’t tell you whether there’s someone else. There’s room here for a frank conversation about what you each expect.",
    "I’d keep that question open. The uncertainty looks real, but the cards can’t tell us whether there’s another person.",
    "I can see why this feels unsettled. I wouldn’t take the strain I see here as evidence of another relationship.",
    "Ask about the change you’ve noticed and give them room to explain it.",
  ],
  [
    "return",
    /\b(back together|come back|coming back|return(?:s|ed|ing)?|reconnect\w*|reconcil\w*|another chance|try again|make up|work out between|rekindle\w*)\b/i,
    2,
    8,
    "I’d lean toward a chance to reconnect. A conversation looks more likely than an immediate reunion.",
    "I see room for a return, though the old difficulty could come back with it.",
    "I wouldn’t put your life on hold for a reunion. The same obstacle still seems to be in the way.",
    "Watch for a change in how the old disagreement gets handled.",
  ],
  [
    "reply",
    /\b(repl(?:y|ies|ied)|respond\w*|text (?:me )?back|heard back|write back)\b/i,
    4,
    7,
    "I’d lean toward a reply, probably a brief one that leaves you to decide whether to keep talking.",
    "I’d allow for a delay. You might get an acknowledgment before you get a real answer.",
    "I wouldn’t count on a reply just yet. I’d let the last message stand.",
    "You’ve already opened the door. Give them a chance to take the next step.",
  ],
  [
    "contact",
    /\b(text\w*|call\w*|hear from|reach\w* out|contact\w*|talk\w*|messag\w*|reply|respond\w*|speak\w*|get in touch)\b/i,
    4,
    7,
    "I think you might hear from them. I’d expect a short message first, perhaps about something ordinary.",
    "I’d expect a hesitant exchange. A brief reply may come before a fuller conversation.",
    "I wouldn’t count on a message soon. I’d make your plans without waiting by the phone.",
    "I’d pay attention to whether that first hello turns into a plan to meet.",
  ],

  [
    "distance",
    /\b(distan\w*|silent|silence|quiet|ghost\w*|cold|withdraw\w*|pull\w* away|avoid\w*|block(?:ed|ing)?|ignor\w*|space|disappear\w*)\b/i,
    3,
    4,
    "I’d read the distance as a pause that could soften. There may be room for a calmer conversation.",
    "It looks like a gap between what someone can handle and what they can say. Silence alone can’t tell us why.",
    "I’d take the withdrawal seriously and give it space. Pressing for reassurance could make this harder.",
    "If contact is welcome, ask what pace feels comfortable and see whether the answer matches what happens.",
  ],
  [
    "commitment",
    /\b(marr\w*|commit\w*|wedding|propos\w*|long.term|serious|future together|engag\w*|settle down)\b/i,
    5,
    8,
    "I see potential for a lasting commitment if everyday responsibilities are shared.",
    "I see affection and commitment moving at different speeds. I’d have the practical conversation first.",
    "I’d be cautious about expecting a commitment right now. The next step looks unsettled.",
    "Listen for a plan that makes room for both people’s needs.",
  ],
  [
    "newlove",
    /\b(find love|meet (someone|my soulmate|a partner)|single|new love|soul ?mate|dating)\b/i,
    3,
    7,
    "I’d make room for a new connection. A casual invitation could grow into something more personal.",
    "I’d expect a slow beginning, with interest building over more than one meeting.",
    "I’d give a new romance time. There’s a pattern here that may still need to settle.",
    "Notice who makes a second plan without needing to be chased.",
  ],

  [
    "compatibility",
    /\b(compatible|compatibility|the one|meant (?:to be|for each other)|right (?:one |person )?for me|good match|good for me)\b/i,
    3,
    8,
    "I think there’s something worth exploring here. I’d be most encouraged if you feel free to be yourself around them.",
    "I see a connection, though I’d want to see how the two of you handle different needs before calling it a good fit.",
    "I’d be careful about how much you’re having to adjust to make this work. A good fit needs room for both of you.",
    "Think back to the last time you disagreed. Did you feel heard afterward?",
  ],
  [
    "feelings",
    /\b(lov\w*|likes? me|regret\w*|feel\w*|miss\w*|think\w* (of|about) (me|us)|want (from|with) me|meant to be|into me|attract\w*|romance|crush|care|cares|caring|want me|interested in me|relationship\w*|between us|together|heart)\b/i,
    3,
    6,
    "I see some warmth between you. I’d expect it to show up in small efforts to stay close.",
    "I see mixed signals. There’s a pull toward closeness, but I’d hesitate to call it mutual just yet.",
    "I’d be careful about assuming the feeling is mutual. I see more distance than readiness to meet halfway.",
    "Notice whether care shows up without you always having to ask for it.",
  ],
  [
    "trust",
    /\b(trust\w*|hid\w*|lying|honest\w*|secret\w*|truth|intention\w*|motive\w*|faithful)\b/i,
    3,
    5,
    "I’d offer a little trust and let consistency earn the rest.",
    "I’d leave the question open. A vague answer is worth asking about directly.",
    "I’d slow down before relying on a promise. The cards can’t prove dishonesty.",
    "Compare one specific promise with what actually happens.",
  ],
  [
    "work",
    /\b(career|job\w*|promot\w*|office|work|workplace|business|role|raise|boss|hiring|hire\w*|offer|interview\w*|company|client|employment|project)\b/i,
    5,
    7,
    "I see an opening at work. A specific conversation about responsibility could move things forward.",
    "I’d expect another conversation or a delay before a firm decision at work.",
    "I’d keep other options open. I see some resistance around the opportunity at work.",
    "A date for the next step would carry more weight than general encouragement.",
  ],
  [
    "money",
    /\b(money|financ\w*|rich|income|debt|savings?|wealth|pay|earn\w*)\b/i,
    4,
    8,
    "There may be room to feel steadier about money through a small repeatable change.",
    "I’d expect the feeling of stability to build gradually. The practical details still matter.",
    "I’d be wary of building plans around an uncertain windfall.",
    "For a decision involving money, check the numbers with someone qualified.",
  ],
  [
    "family",
    /\b(family|parents?|son|daughter|children|child|mom|dad|mother|father|brother|sister|sibling|friend\w*)\b/i,
    1,
    5,
    "I see a chance to soften an old misunderstanding with a small gesture.",
    "I’d expect this bond to improve in small steps. There’s an old role here that may be hard to leave behind.",
    "I’d protect a little space around this relationship. Taking on more of the strain may keep the old pattern going.",
    "Try one request that doesn’t require settling the whole history.",
  ],
  [
    "move",
    /\b(mov(?:e|ing)(?! (?:on|forward))|house|home|travel\w*|relocat\w*|abroad|city|country)\b/i,
    4,
    7,
    "A change of setting looks promising if the everyday routine works too.",
    "I’d explore the move a little further before committing to it.",
    "I’d give the practical obstacles more attention before making a move.",
    "Imagine the first ordinary week there and see which part is hardest to picture.",
  ],
  [
    "leave",
    /\b(leave|end it|breakup|divorc\w*|walk away|break up|move on|let go|give up|stop trying|wait|stay|quit)\b/i,
    5,
    8,
    "I’d give this one more honest conversation if it feels safe and welcome.",
    "I’d set a limit on how long you’re willing to keep waiting for a change.",
    "I’d lean toward stepping back. You don’t have to keep carrying this alone.",
    "Decide what change would make staying worthwhile for you.",
  ],
  [
    "conflict",
    /\b(fight\w*|argu\w*|angry|mad at|upset|resent\w*|forgiv\w*|hurt|apolog\w*|conflict|falling out)\b/i,
    1,
    7,
    "I see a chance to clear the air. It may start with someone owning one small part of what went wrong.",
    "It feels as though the hurt needs to be acknowledged before either of you can put this behind you.",
    "I’d let the argument cool. Trying to settle it all at once could leave you both defending the same positions.",
    "If talking feels safe, start with the moment that hurt and leave the rest of the history for later.",
  ],
  [
    "condition",
    /\b(going on|happening|right now|currently|at the moment|doing|struggl\w*|happy|happier|happiness|unhappy|okay|doing well|through|going through)\b/i,
    4,
    5,
    "I see a bit of breathing room opening up. Something that took effort may finally be starting to move.",
    "I see a decision taking shape under the surface. There may be more to sort out than is visible yet.",
    "I’d read this as a demanding stretch. Even a small decision may be taking more energy than usual.",
    "Notice what gets put off when another demand appears.",
  ],
  [
    "progress",
    /\b(chang\w*|improve\w*|what(?:’s|'s| is) next|get better|work out|ahead|future|going to happen|come of)\b/i,
    4,
    8,
    "I think the next development could give you a chance to do things differently. I’d take it one step at a time.",
    "I’d expect some back and forth. One encouraging moment may come before there’s a lasting change.",
    "I’d expect the old pattern to repeat once more unless someone makes a different choice.",
    "Look for the first time the same situation gets a different response.",
  ],
  [
    "choice",
    /\b(should|decid\w*|choice|choose|better|worth|good idea|right time|right path|best|option|or)\b/i,
    5,
    6,
    "I’d lean toward trying it on a small scale. You’ll learn more from the first step than from another round of weighing it up.",
    "I’d leave yourself a way back. One more piece of information could change the decision.",
    "I’d pause before making a commitment. The pressure to decide could be drowning out a useful doubt.",
    "Start with the smallest step you could undo.",
  ],
  [
    "general",
    /.*/,
    5,
    8,
    "I’d expect movement, especially if someone takes the first small step.",
    "I’d expect a gradual shift. One part of this still needs a clearer answer.",
    "I’d allow for a setback or a change of direction before this comes together.",
    "Watch what changes when the next opportunity to act actually arrives.",
  ],
];

// These are editorial associations for the local reading. A single
// tradition cannot add a tendency on its own or change a tarot answer.
type Temper = "direct" | "steady" | "sensitive" | "curious";
const temperByElement: Record<string, Temper> = {
  wood: "curious",
  fire: "direct",
  water: "sensitive",
  metal: "steady",
  earth: "steady",
};
const byPlanet: Record<string, Temper> = {
  Mars: "direct",
  Sun: "direct",
  Mercury: "curious",
  Jupiter: "curious",
  Saturn: "steady",
  Moon: "sensitive",
  Venus: "sensitive",
};
const traits: Record<Temper, [string, string]> = {
  direct: ["act on a feeling quickly", "a willingness to make the first move"],
  steady: ["look for consistency before taking a risk", "a need to see something dependable first"],
  sensitive: ["pick up on the smallest shift in tone", "a sensitivity to the way things are said"],
  curious: [
    "test an idea before committing to it",
    "a preference for trying things a step at a time",
  ],
};
function supportingDetail(person: Person, topic: string, score: number) {
  const c = person.chart;
  if (!c || Math.abs(score) < 2) return "";
  const n = c.nameNumbers.soul ?? c.path;
  const tone = c.dream.tone;
  const hints: (Temper | undefined)[] = [
    [1, 3, 8].includes(n)
      ? "direct"
      : [2, 6, 9, 11].includes(n)
        ? "sensitive"
        : [5, 7].includes(n)
          ? "curious"
          : "steady",
    temperByElement[c.ki[0].phase],
    [1, 3, 5, 10].includes(tone)
      ? "direct"
      : [2, 7, 11].includes(tone)
        ? "sensitive"
        : [4, 8, 12].includes(tone)
          ? "steady"
          : "curious",
  ];
  if (c.natal) {
    const sign = c.natal.signs[topic === "work" ? "Midheaven" : "Moon"];
    if (sign)
      hints.push(
        ["Taurus", "Virgo", "Capricorn"].includes(sign)
          ? "steady"
          : ["Aries", "Leo", "Sagittarius"].includes(sign)
            ? "direct"
            : ["Gemini", "Libra", "Aquarius"].includes(sign)
              ? "curious"
              : "sensitive",
      );
    hints.push(temperByElement[c.natal.bazi.element.toLowerCase()]);
    if (c.natal.nearest.close) hints.push(byPlanet[c.natal.nearest.planet]);
  }
  const modes: Temper[] = score > 0 ? ["direct", "curious"] : ["steady", "sensitive"];
  const fit = modes.find((mode) => hints.filter((m) => m === mode).length >= 2);
  if (!fit) return "";
  return person.self
    ? "That fits a tendency I’d also read in your birth details. You may " + traits[fit][0] + "."
    : person.name +
        "’s birth details echo that for me. I’d read " +
        traits[fit][1] +
        " there, too.";
}
function sum(cards: Card[], indexes: number[]) {
  return indexes.reduce((n, i) => n + signal(cards[i]!).direction, 0);
}
const suits = {
  cups: "how much affection is actually being shown",
  swords: "a conversation that needs to happen",
  pentacles: "the practical demands of everyday life",
  wands: "an urge to get something moving",
};
export function firstLook(person: Person, cards: Card[]): Passage {
  const center = cards[4]!,
    inside = cards[3]!,
    outer = cards[5]!;
  const who = person.self ? "you" : person.name;
  const first = "The first thing I pick up around " + who + " is " + signal(center).image + ".";
  const majority = Object.entries(suits).find(
    ([suit]) => cards.filter((c) => c.suit === suit).length >= 4,
  );
  const pivot = signal(inside).direction === signal(center).direction ? outer : inside;
  const through = signal(center).direction * signal(pivot).direction < 0;
  const present = sum(cards, [3, 4, 5]),
    past = sum(cards, [0, 1, 2]);
  const second =
    "It’s the way " +
    named(pivot) +
    " sits beside " +
    named(center) +
    ". There’s " +
    signal(pivot).image +
    " here too.";
  const third = majority
    ? "With so many " +
      majority[0][0]!.toUpperCase() +
      majority[0].slice(1) +
      ", I’d pay attention to " +
      majority[1] +
      "."
    : through
      ? "I wonder if what’s showing on the surface is quite different from what’s going on underneath."
      : past < present
        ? "It feels like there’s finally a little more room to breathe."
        : past > present
          ? "I get the sense that something has become harder to manage lately."
          : "This feels like something that’s been building for a while.";
  return {
    topic: "opening",
    lines: [first, second + " " + third],
    focus: [4, pivot === outer ? 5 : 3],
  };
}

function explain(left: Card, right: Card, clarify: boolean) {
  const x = signal(left),
    y = signal(right);
  const pair = named(left) + " and " + named(right);
  if (clarify)
    return (
      "I keep coming back to " +
      pair +
      ". I see " +
      x.image +
      " earlier on, and now there’s " +
      y.image +
      "."
    );
  if (x.direction * y.direction < 0)
    return (
      "There’s a push and pull between " +
      pair +
      ". I see " +
      x.image +
      ", but also " +
      y.image +
      "."
    );
  if (x.direction === y.direction)
    return (
      "For me, " + pair + " point the same way. I see " + x.image + " alongside " + y.image + "."
    );
  return (
    "It’s the shift between " +
    pair +
    " that catches my eye. The spread moves from " +
    x.image +
    " toward " +
    y.image +
    "."
  );
}

function timeHint(person: Person, topic: string) {
  const c = person.chart;
  if (!c) return "";
  const point =
    topic === "work"
      ? "Midheaven"
      : topic === "contact" || topic === "reply"
        ? "Mercury"
        : topic === "feelings" || topic === "return"
          ? "Venus"
          : "Moon";
  const at = new Date(c.natal?.contacts[point] ?? c.quarter.at);
  if (at.getTime() <= Date.now()) return "";
  const day = at.toLocaleDateString("en-US", { month: "long", day: "numeric" });
  return (
    "I’d use " +
    day +
    " as a moment to check in with yourself. That’s a lunar marker, so I’d keep the timing open."
  );
}

export function answer(sitting: Sitting, question: string, privateClaim = false): Passage {
  const {
    person,
    deal: { cards },
    turns,
  } = sitting;
  const previous = turns.at(-1)!;
  const last = topics.find((t) => t[0] === previous.topic);
  const found = topics.find((t) => t[1].test(question))!;
  const timing =
    /\b(when|how (long|soon)|timing|what (date|month)|this (week|year|month)|soon)\b/i.test(
      question,
    );
  const why = /\b(why|explain|how come|makes you|say that|tell me more|elaborate)\b/i.test(
    question,
  );
  const advice =
    /\b(what (should|can|do|could) i (do|say)|next step|advice|how (do|can|should) i|what would you do)\b/i.test(
      question,
    );
  const follow =
    last &&
    (found[0] === "general" ||
      ((why || timing || advice) && ["choice", "progress"].includes(found[0])));
  const [topic, , a, b, yes, maybe, no, step] = follow ? last : found;
  const score = 2 * sum(cards, [a, b]) + sum(cards, topic === "condition" ? [3, 4, 5] : [6, 7, 8]);
  const direction = score >= 2 ? yes : score <= -2 ? no : maybe;
  const clarify = !!follow && why;
  const [i, j] = clarify
    ? ([1, 4] as const)
    : timing && follow
      ? ([6, 8] as const)
      : advice && follow
        ? ([5, 8] as const)
        : ([a, b] as const);
  const reason = explain(cards[i]!, cards[j]!, clarify);
  const contact =
    topic === "contact" && !person.self && /\b(?:they|he|she|them|him|her)\b/i.test(question);
  const direct = contact
    ? score >= 2
      ? "I think you might hear from " +
        person.name +
        ". I’d expect a short exchange at first, perhaps about something ordinary."
      : score <= -2
        ? "I wouldn’t count on hearing from " +
          person.name +
          " soon. I’d make your plans without waiting by the phone."
        : "I see a little hesitation around " +
          person.name +
          ". A brief hello looks more likely than a long conversation right away."
    : direction;
  const lines = [direct, reason];
  if (topic === "other") {
    lines.push(step);
  } else if (privateClaim) {
    lines[0] =
      "I can’t see into someone else’s thoughts. " +
      (topic === "general"
        ? "I’d look at what happens the next time you ask a direct question."
        : direction);
    lines.push(step);
  } else if (timing) {
    if (follow) {
      lines[0] =
        score >= 2
          ? "I’d watch for movement fairly soon. I’m more confident about the order of things than the date."
          : "I’d allow for a pause first. I don’t see a clear date in these cards.";
      lines[1] =
        "Looking across the last row, " +
        named(cards[i]!) +
        " and " +
        named(cards[j]!) +
        " suggest " +
        signal(cards[i]!).image +
        " before " +
        signal(cards[j]!).image +
        ".";
    }
    lines.push(timeHint(person, topic) || step);
  } else if (clarify) {
    lines[0] =
      score >= 2
        ? "What gives me hope is where this changes."
        : score <= -2
          ? "What makes me hesitate is how much of the old difficulty is still here."
          : "I’m hesitating because I can still see this going two ways.";
    lines.push(step);
  } else if (advice || topic === "reach") {
    lines[0] = advice ? step : direction;
    if (!follow || !advice) lines.push(advice ? direction : step);
  } else {
    const supportive = turns.some((t) => t.lines.some((l) => l.includes("birth details")))
      ? ""
      : supportingDetail(person, topic, score);
    if (supportive) lines.push(supportive);
    else if (topic === "general" || topic === "trust" || topic === "feelings") lines.push(step);
  }
  return { question, topic, lines, focus: [i, j] };
}
