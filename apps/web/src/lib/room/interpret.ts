import type { Chart } from "./schema";

// One situation per question, with two possible developments and observable evidence.
type Situation = {
  match: RegExp;
  title: string;
  opening: string;
  pause: string;
  action: string;
  signal: string;
  planet: keyof NonNullable<Chart["natal"]>["contacts"];
};
const situations: Situation[] = [
  {
    match: /\b(ex|come back|rekindle|reconcil\w*|reconnect\w*|break ?up|back together)\b/i,
    title: "A second chance",
    planet: "Venus",
    opening:
      "There may be room for a new conversation with someone from your past. A return is only promising if the old pattern changes.",
    pause:
      "A familiar feeling may return before the relationship is ready. I’d wait for a change you can see.",
    action:
      "Name one thing that would need to change before you would try again. If contact is welcome, ask how it would work this time.",
    signal: "a specific change they keep up even after the first warm exchange",
  },
  {
    match:
      /\b(single|meet (?:someone|somebody|my)|find (?:true |my |a )?love|soul ?mate|dating|new love)\b/i,
    title: "An unexpected introduction",
    planet: "Venus",
    opening:
      "Your best opening for a new connection may be just outside your usual circle. A casual invitation could lead to a second, more personal conversation.",
    pause:
      "I’d look for a slow beginning. Someone you meet more than once may stand out after the initial rush of introductions fades.",
    action:
      "Pick one place you’d genuinely enjoy going back to and visit twice. Give someone you like a small opening to continue the conversation.",
    signal: "curiosity that goes both ways and a concrete suggestion to meet again",
  },
  {
    match: /\b(marr\w*|commit\w*|wedding|engag\w*)\b/i,
    title: "A shared future",
    planet: "Venus",
    opening:
      "A conversation about everyday life together could move a commitment closer than a grand gesture would.",
    pause:
      "I sense a difference in pace may become clearer. That could make this a good time to talk about expectations before setting a date.",
    action:
      "Ask what the next shared year would look like on an ordinary Tuesday, then compare your answers.",
    signal: "willingness on both sides to make room for the same future",
  },
  {
    match:
      /\b(love|romance|heart|us|partner|friend\w*|relationship\w*|feelings?|crush|dating|together|boyfriend|girlfriend|wife|husband)\b/i,
    title: "A clearer connection",
    planet: "Venus",
    opening:
      "I see a chance for closeness through an honest invitation. How the other person responds could tell you more than another week of guessing.",
    pause:
      "This connection may become clearer if you leave space for the other person to initiate. Notice who carries the effort.",
    action:
      "Say what you’d like in one sentence and ask how it feels to them. Let their words and actions answer for them.",
    signal: "a small promise made freely and kept without prompting",
  },
  {
    match: /\b(promot\w*|raise|recognition|advance\w*|leadership)\b/i,
    title: "Room to rise",
    planet: "Midheaven",
    opening:
      "A chance to take the lead may come before a change in title. Making one visible contribution could open a useful conversation about advancement.",
    pause:
      "You may be offered more responsibility before recognition catches up. I’d ask for clarity before taking on extra work.",
    action:
      "Bring a concrete result to your next check-in. Ask who decides the next step, what counts, and when they will review it.",
    signal: "a decision maker naming both the criteria and a review date",
  },
  {
    match: /\b(business|company|startup|venture|launch\w*|entrepreneur\w*|freelanc\w*)\b/i,
    title: "A small beginning",
    planet: "Mars",
    opening:
      "An early customer or collaborator could change the direction of your idea. A modest trial may attract more interest than a polished pitch.",
    pause:
      "Your first version may need to get smaller before it can grow. A delay could reveal which part people actually want.",
    action:
      "Show one working example to someone who would use it. Ask them to try it without explaining it first.",
    signal: "someone asking when they can use it again",
  },
  {
    match:
      /\b(quit\w*|resign\w*|leave my job|switch\w*|chang(?:e|ing) (?:my )?(?:job|career)\w*)\b/i,
    title: "A change of direction",
    planet: "Midheaven",
    opening:
      "I’d lean toward exploring a different role. A conversation outside your workplace could reveal a path you hadn’t considered.",
    pause:
      "The urge to leave may be strongest around one part of the job. Testing an alternative could clarify whether the whole role needs to change.",
    action:
      "Speak with someone doing the work you’re drawn to. Ask about a difficult week as well as a good one before making a commitment.",
    signal: "an alternative that still appeals after you learn its tradeoffs",
  },
  {
    match:
      /\b(career|job\w*|work\w*|hir\w*|position|offer|role|interview\w*|profession\w*|employ\w*|application\w*|boss)\b/i,
    title: "An opening at work",
    planet: "Midheaven",
    opening:
      "I’d watch for a lead through someone who already knows your work. A specific introduction could move things forward faster than another cold application.",
    pause:
      "An opportunity may develop in stages. A second conversation or a request for a sample could come before a firm offer.",
    action:
      "Choose one role you want and send a short example of relevant work to someone who can open a conversation.",
    signal: "a specific next meeting or a request to discuss the role in detail",
  },
  {
    match: /\b(money|income|wealth\w*|rich|financ\w*|savings?|debt|earn\w*|abundance|pay)\b/i,
    title: "A steadier foundation",
    planet: "Saturn",
    opening:
      "More breathing room may come through something you already do well. A conversation about the value of your time could reveal an overlooked opportunity.",
    pause:
      "A recurring commitment may be taking more than it gives. Seeing the pattern clearly could bring a sense of control back.",
    action:
      "Write down which commitments leave you feeling secure and which you keep out of habit. Take one question to a qualified adviser if a financial decision is involved.",
    signal: "a change you could repeat comfortably even in a difficult month",
  },
  {
    match: /\b(move|moving|relocat\w*|home|house|city|abroad|travel\w*|country)\b/i,
    title: "A different horizon",
    planet: "Moon",
    opening:
      "A change of setting could suit you. Your strongest clue may come from imagining a routine day there after the excitement wears off.",
    pause:
      "I’d expect the practical side of a move to need a second look. A short visit could answer something a longer search online won’t.",
    action:
      "Test an ordinary day in the place you’re considering, including travel time and who you could call nearby.",
    signal: "a sense of ease with the daily routine as well as the scenery",
  },
  {
    match: /\b(family|parent\w*|mother|father|mom|dad|sibling|brother|sister|child\w*)\b/i,
    title: "A gentler conversation",
    planet: "Moon",
    opening:
      "A family conversation could soften when one person finally asks for something small and specific.",
    pause:
      "An old family role may surface again. You may find more peace by changing your part in the exchange first.",
    action: "Choose one practical request you can make without revisiting the entire history.",
    signal: "a response that respects your limit without asking you to defend it again",
  },
  {
    match:
      /\b(art\w*|writ\w*|creat\w*|music\w*|project\w*|stud\w*|school|learn\w*|college|exam\w*)\b/i,
    title: "Something taking shape",
    planet: "Mercury",
    opening:
      "A small piece of work shared early could bring the feedback or encouragement that gets you moving again.",
    pause:
      "Your next breakthrough may follow a quieter stretch of practice. One unfinished piece deserves your attention before you start another.",
    action:
      "Set aside twenty minutes for the hardest small part. Show someone the result and ask one precise question.",
    signal: "a clear improvement you can reproduce the following day",
  },
  {
    match: /\b(yes or no|choose|choosing|choice|decide|decision|or should i|options?|between)\b/i,
    title: "A choice becoming clear",
    planet: "Mercury",
    opening:
      "The option that gives you room to learn looks promising, especially if you can try it without closing the other door.",
    pause:
      "I’d hold off on a final answer until you can name the cost of each option. One of them may look less urgent once you do.",
    action:
      "Spend a day imagining you chose each path. Write down the first concrete thing you would have to do and who else would be affected.",
    signal: "a choice you can explain without needing anyone else to approve",
  },
  {
    match: /\b(he|she|they|him|her)\b/i,
    title: "Reading the signs",
    planet: "Venus",
    opening:
      "An honest question could bring a change in the way you relate to each other. Their response will tell you more than a guess about their feelings.",
    pause:
      "I’d give this person room to show you where they stand. A quiet spell alone tells you very little about what they intend.",
    action:
      "Choose one thing you have noticed and ask them about it without suggesting what the answer should be.",
    signal: "a clear answer backed by consistent behavior",
  },
  {
    match: /.*/,
    title: "A turning point",
    planet: "Sun",
    opening:
      "I’d expect an opening through a small choice you can make soon. A conversation or invitation may bring one possibility closer than the others.",
    pause:
      "A path may become clearer as you let one obligation fall away. I’d see a pause as a chance to find out which choice still matters.",
    action:
      "Write down the two outcomes you’re weighing. Give the one you keep returning to a small, reversible trial.",
    signal: "a choice that still feels right after you have tried the everyday work it involves",
  },
];

const paths: Record<number, string> = {
  1: "making the first move",
  2: "listening for what both sides need",
  3: "giving a feeling a voice",
  4: "turning a promise into a plan",
  5: "trying a different way",
  6: "caring for others without taking over",
  7: "asking the question others miss",
  8: "taking responsibility for a decision",
  9: "letting an old story end",
  11: "trusting an impression enough to test it",
  22: "building a lasting structure",
  33: "teaching through your example",
};
const phase: Record<string, string> = {
  wood: "growth through small experiments",
  fire: "letting yourself be seen",
  earth: "steady routines",
  metal: "clear limits",
  water: "patience and a willingness to adapt",
};
const signs: Record<string, string> = {
  Aries: "direct action",
  Taurus: "a pace you can sustain",
  Gemini: "asking a second question",
  Cancer: "emotional safety",
  Leo: "being seen for your own contribution",
  Virgo: "careful preparation",
  Libra: "a fair exchange",
  Scorpio: "the truth beneath a first impression",
  Sagittarius: "room to explore",
  Capricorn: "a tangible commitment",
  Aquarius: "independence",
  Pisces: "imagination and empathy",
};
const angles: Record<string, string> = {
  Ascendant: "how you show up",
  Midheaven: "the role you want to play",
  Descendant: "what others bring to the exchange",
  "Imum Coeli": "what makes you feel at home",
};
const planets: Record<string, string> = {
  Sun: "identity",
  Moon: "emotional needs",
  Mercury: "words",
  Venus: "values",
  Mars: "initiative",
  Jupiter: "possibility",
  Saturn: "boundaries",
  Uranus: "freedom",
  Neptune: "ideals",
  Pluto: "power",
};
const tones = [
  "choose a single intention",
  "notice two opposing needs",
  "ask for help",
  "set a limit",
  "use a strength you already have",
  "make the effort repeatable",
  "listen before answering",
  "act in line with your values",
  "decide what deserves attention",
  "make the idea tangible",
  "let one expectation go",
  "compare notes with someone you trust",
  "allow an ending",
];
export function day(stamp: string) {
  return new Date(stamp).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export function interpret(question: string, chart: Chart, previous?: string) {
  const last = situations.at(-1)!;
  const direct = situations.find((s) => s.match.test(question))!;
  const s = direct === last && previous ? situations.find((v) => v.match.test(previous))! : direct;
  const { natal, ki, year, quarter, path, dream } = chart;
  const sign = natal?.signs[s.planet];
  const element = natal?.bazi.element.toLowerCase();
  const near = natal?.nearest;
  const emphasis = near?.close
    ? " " +
      near.planet +
      " near your " +
      near.angle +
      " brings " +
      planets[near.planet] +
      " into focus, especially in " +
      angles[near.angle] +
      "."
    : "";
  // A personal year supplies the tempo. The remaining traditions can reinforce or temper it.
  const forward = [1, 3, 5, 8, 11].includes(year);
  const active = ki[0].phase === "wood" || ki[0].phase === "fire";
  const affinity = element === ki[0].phase;
  const pacing =
    active === forward
      ? active
        ? "Both invite you to reach out."
        : "Both suggest giving things time."
      : active
        ? "You may want movement sooner than events allow."
        : "You may need a little space even as an opportunity opens.";
  const bazi = element
    ? affinity
      ? "Your BaZi Day Master echoes this emphasis on " + phase[element] + "."
      : "Your BaZi Day Master adds a second need, " + phase[element] + "."
    : "";
  const sky = sign
    ? "With your " +
      s.planet +
      " in " +
      sign +
      ", I’d make room for " +
      signs[sign] +
      "." +
      emphasis
    : "";
  const rhythm =
    "Your Personal Year " +
    year +
    " suggests " +
    paths[year] +
    ", while your " +
    ki[0].phase +
    " star in Nine Star Ki favors " +
    phase[ki[0].phase] +
    ". " +
    pacing;
  const contact = natal?.contacts[s.planet];
  const transit = contact
    ? "The next time the Moon reaches the longitude of your natal " +
      s.planet +
      " is " +
      day(contact) +
      ". I’d use that date as a check-in."
    : "";
  const horizon = contact
    ? "Around " + day(contact) + ", as the Moon crosses your natal " + s.planet
    : "By the next " + quarter.phase + " on " + day(quarter.at);
  const timing =
    horizon +
    ", look for " +
    s.signal +
    ". If that’s missing, give yourself permission to change direction.";
  const lead = forward ? s.opening : s.pause;
  const alternative = forward ? s.pause : s.opening;
  const prompt =
    "Your " + dream.title + " Dreamspell signature invites you to " + tones[dream.tone - 1] + ".";
  const personal =
    chart.nameNumbers.soul && s.planet === "Venus"
      ? "Your Soul Urge " +
        chart.nameNumbers.soul +
        " suggests a pull toward " +
        paths[chart.nameNumbers.soul] +
        "."
      : "Your Life Path " + path + " favors " + paths[path] + ".";
  const pair = element
    ? affinity
      ? "Your " + element + " star and BaZi Day Master both favor " + phase[element] + "."
      : "Your Nine Star Ki suggests " +
        phase[ki[0].phase] +
        ". Your BaZi Day Master brings in " +
        phase[element] +
        "."
    : "";
  const detail = natal ? [personal, sky].join(" ") : [personal, rhythm].join(" ");
  const approach = pair ? pair + " " + prompt : prompt;
  const when = /\b(when|timing|soon|how long|what day|what date)\b/i.test(question);
  const why = /\b(why|explain|meaning|tell me more)\b/i.test(question);
  const how = /\b(how|what (?:should|can|could) i|first step|what next)\b/i.test(question);
  const alternate = /\b(other|instead|else|alternative|what if|risk\w*|watch out|opposite)\b/i.test(
    question,
  );
  const same =
    previous && previous !== question && situations.find((v) => v.match.test(previous)) === s;
  let ordered = when
    ? [timing, lead, detail, approach, s.action]
    : why
      ? [detail, rhythm, bazi, prompt, lead]
      : how
        ? [s.action, detail, lead, approach, timing]
        : [lead, detail, approach, s.action, timing];
  if (same) {
    const check = "Before you decide, ask yourself whether you have seen " + s.signal + ".";
    const checkpoint =
      "The next " +
      quarter.phase +
      " falls on " +
      day(quarter.at) +
      ". Use it to write down what you actually observed.";
    if (when) ordered = [checkpoint, transit, check];
    else if (why) ordered = [rhythm, bazi, sky, check];
    else if (how && !alternate)
      ordered = [
        s.action,
        checkpoint,
        "While you wait, try to " + tones[dream.tone - 1] + ". " + check,
      ];
    else ordered = ["There’s another way this could unfold. " + alternative, rhythm, check];
  }
  return {
    title: same
      ? when
        ? "A time to check in"
        : why
          ? "Behind the reading"
          : how && !alternate
            ? "Your next step"
            : "Another possibility"
      : s.title,
    paragraphs: [...new Set(ordered.filter(Boolean))],
    rhythm,
    bazi,
    prompt,
    sky,
    transit,
  };
}
