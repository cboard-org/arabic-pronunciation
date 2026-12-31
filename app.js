"use strict";
const $ = (x) => document.getElementById(x),
  icons = {
    down: "M6 9l6 6 6-6",
    moon: "M21 13a9 9 0 0 1-10-10A9 9 0 1 0 21 13Z",
    sun: "M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4L19 5",
    speaker: "M4 9h4l5-4v14l-5-4H4zM17 9q3 3 0 6M20 5q6 7 0 14",
    close: "M6 6l12 12M18 6L6 18",
    sound: "M3 10v4M7 6v12M12 3v18M17 7v10M21 10v4",
    play: "M7 4l12 8-12 8z",
    stop: "M6 6h12v12H6z",
    check: "M4 13l5 5L20 6",
    left: "M15 5l-7 7 7 7",
    right: "M9 5l7 7-7 7",
    undo: "M20 6v6h-6M20 12a8 8 0 10-1 5",
    export: "M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4",
  };
function icon(n) {
  return (
    '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="' +
    icons[n] +
    '"/></svg>'
  );
}
for (let e of document.querySelectorAll("[data-icon]"))
  e.insertAdjacentHTML("afterbegin", icon(e.dataset.icon));
applyTheme();
$("theme").onclick = () => {
  themePreference =
    document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  applyTheme();
  try {
    localStorage.setItem("cboard-listen-theme", themePreference);
  } catch {}
};
const put = (id, t) => ($(id).textContent = t),
  hide = (id, t) => ($(id).hidden = !!t),
  norm = (t) =>
    t
      .normalize("NFC")
      .replace(/[ـً-ْٰ]/g, "")
      .toLowerCase()
      .trim();
const verdict = {
  a: "Original",
  b: "Marked",
  same: "No difference",
  flag: "Follow up",
  edit: "Note or edit",
};

const images = {},
  index = new Map(items.map((x) => [x.id, x]));
// Compare meaning and person, then check how the same words join in speech.
const starterIds = [
  "2068",
  "2895",
  "249",
  "727",
  "2313",
  "2327",
  "2318",
  "1259",
  "1716",
  "1738",
  "2099",
  "427",
  "501",
  "646",
  "2809",
  "1907",
  "2011",
  "2104",
  "2937",
  "290",
  "1861",
  "1878",
  "37",
  "75",
  "78",
  "1249",
  "1250",
  "2330",
  "2238",
  "3023",
  "4",
  "355",
  "739",
  "2152",
  "2321",
  "2543",
  "2205",
  "48",
  "3017",
  "1720",
  "p4",
  "p8",
  "p10",
  "p15",
  "p16",
  "p23",
  "p32",
  "p42",
  "p54",
  "p59",
];
const priorities = starterIds.map((id) => index.get(id));
// Keep optional comparisons as manageable as the starter, with audible changes first.
const remaining = items
  .filter((x) => isPair(x) && !priorities.includes(x))
  .sort((a, b) => Number(b.changed) - Number(a.changed));
const sets = [priorities];
for (let i = 0; i < remaining.length; i += 50)
  sets.push(remaining.slice(i, i + 50));
const picker = $("setPicker");
sets.forEach((_, i) => picker.add(new Option("", String(i))));
function updateOption(set, i) {
  const left = set.length - set.filter(done).length;
  picker.options[i].text =
    "Set " +
    (i + 1) +
    (i === 0 ? " · Starter" : "") +
    " · " +
    (left ? left + " left" : "Complete");
}
function selectSet(set) {
  queue = set;
  show(set.find((x) => !done(x)) || set[0]);
}
picker.onchange = () => selectSet(sets[picker.selectedIndex]);
const gloss = {
  727: "I need the toilet",
  2313: "Backache",
  2327: "Stomach ache",
  2318: "A cut",
  2117: "Back (body)",
  2152: "Gums",
  37: "I went by…",
  4: "And",
  290: "Tiger",
  48: "Please",
  2895: "Who?",
  2903: "Who?",
  2809: "My grandfather",
  75: "I had a great time",
  78: "Nice to meet you",
  1716: "I eat",
  1249: "I enter",
  1250: "I leave",
  2330: "I’m vomiting",
  2238: "I wash my hands",
  3023: "I hop on one leg",
  355: "I draw",
  739: "I write",
  2543: "I enter through the door",
  2205: "I take a bath",
  3017: "I dance",
  1720: "I add salt",
  p0: "I want carrots",
  p1: "I eat carrots",
  p2: "I want carrot soup",
  p3: "I saw a camel",
  p4: "Who are you?",
  p7: "Carrots, please",
  p8: "I want carrots, please",
  p9: "I need the bathroom",
  p10: "I need the toilet",
  p12: "I have a backache",
  p13: "I have a stomach ache",
  p14: "I have a cut",
  p15: "My back hurts",
  p16: "My stomach hurts",
  p19: "I’m vomiting",
  p21: "I want rice",
  p22: "I want salad",
  p23: "I want dates",
  p24: "I want sweetcorn",
  p25: "I want a knife",
  p26: "I want salt",
  p27: "I enter",
  p28: "I leave",
  p29: "I play basketball",
  p32: "I wash my hands",
  p34: "I enter through the door",
  p36: "I go before my grandfather",
  p37: "I want the comb",
  p38: "I saw my grandfather",
  p40: "I want a shape puzzle",
  p42: "I hop on one leg",
  p43: "I need the toilet, please",
  p44: "I press the button",
  p48: "Who is he?",
  p49: "Who is she?",
  p50: "I saw carrots",
  p51: "I like carrots",
  p54: "I need water",
  p57: "I want rice",
  p58: "I climb",
  p59: "I want rice and carrots",
};
const meaning = (x) => gloss[x.id] || x.en;
const storeKey = "cboard-listen-" + revision,
  synth = window.speechSynthesis;
let records = new Map(),
  last = [],
  queue = priorities,
  current = null,
  voices = [],
  heard = new Set(),
  playing = null,
  token = 0,
  timer,
  pause,
  autoplay;
function recordKey(id, v, r) {
  return JSON.stringify([id, v, r]);
}
function voice() {
  return voices.find((v) => v.voiceURI === $("voice").value) || voices[0];
}
function voiceName() {
  let v = voice();
  return v ? v.name + " · " + v.lang : "—";
}
function key() {
  return recordKey(current.id, voiceName(), $("speed").value);
}
function isPair(x) {
  return x.a !== x.b;
}
function done(x) {
  return records.has(recordKey(x.id, voiceName(), $("speed").value));
}
function readFile(d) {
  if (
    !d ||
    d.revision !== revision ||
    !Array.isArray(d.decisions) ||
    d.decisions.length > 60000
  )
    throw Error();
  let out = new Map();
  for (let r of d.decisions) {
    if (
      !r ||
      !index.has(r.id) ||
      !Object.hasOwnProperty.call(verdict, r.choice) ||
      typeof r.choice !== "string"
    )
      throw Error();
    const x = index.get(r.id);
    if (
      r.a !== x.a ||
      r.b !== x.b ||
      !["1", ".8", ".65"].includes(r.rate) ||
      (!isPair(x) && ["b", "same"].includes(r.choice))
    )
      throw Error();
    for (let [k, n] of Object.entries({
      voice: 300,
      note: 1200,
      custom: 240,
      time: 40,
    }))
      if (typeof r[k] !== "string" || r[k].length > n) throw Error();
    if (r.choice === "edit" && !r.custom.trim() && !r.note.trim())
      throw Error();
    let row = {
      id: x.id,
      meaning: x.en,
      source: x.src,
      a: x.a,
      b: x.b,
      voice: r.voice,
      rate: r.rate,
      choice: r.choice,
      note: r.note,
      custom: r.custom,
      lettersChanged: !!r.custom && norm(r.custom) !== norm(x.a),
      time: r.time,
    };
    out.set(recordKey(r.id, r.voice, r.rate), row);
  }
  return out;
}
function serialize() {
  return JSON.stringify(
    {
      revision,
      decisions: [...records.values()].map((r) => {
        const x = index.get(r.id);
        const keyFor = (id) => symbolKeys[Number(id.replace(/^a/, ""))];
        const keys = x.parts
          ? { parts: x.parts.map(keyFor) }
          : { key: keyFor(x.id) };
        // A preference is not permission to publish, and a phrase is never a translation key.
        return {
          ...r,
          ...keys,
          preferredText:
            r.choice === "b" || r.choice === "same"
              ? r.b
              : r.choice === "a"
                ? r.a
                : null,
        };
      }),
    },
    null,
    2,
  );
}
function trouble(t) {
  put("storage", t);
  hide("storage", false);
}
let lock = false;
try {
  let raw = localStorage.getItem(storeKey);
  if (raw) records = readFile(JSON.parse(raw));
} catch (e) {
  lock = true;
  trouble(
    "Could not load saved reviews. Export your work before closing this page.",
  );
}
function persist() {
  try {
    if (!lock)
      localStorage.setItem(
        storeKey,
        JSON.stringify({ revision, decisions: [...records.values()] }),
      );
  } catch (e) {
    trouble("Could not save in this browser. Export your work before leaving.");
  }
}
const dialog = () => document.querySelector("dialog[open]");
const reviewed = (x) =>
  records.get(recordKey(x.id, voiceName(), $("speed").value));

function status(message) {
  put("msg", message);
  hide("undo", !last.length);
}
function openDialog(id) {
  stop();
  dialog()?.close();
  $(id).showModal();
}
for (const d of document.querySelectorAll("dialog")) {
  for (const button of d.querySelectorAll("[data-close]"))
    button.onclick = () => d.close();
  d.addEventListener("close", () => {
    if (!dialog()) stop();
  });
  d.addEventListener("click", (e) => {
    const r = d.getBoundingClientRect();
    if (
      e.target === d &&
      (e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom)
    )
      d.close();
  });
}
let preferredVoice;
try {
  preferredVoice = localStorage.getItem(storeKey + "-voice");
  const speed = localStorage.getItem(storeKey + "-speed");
  if (["1", ".8", ".65"].includes(speed)) $("speed").value = speed;
} catch {}
let confirmed = false;
const deviceVoice = {
  name: "Device Arabic",
  lang: "ar",
  voiceURI: "device-ar",
  localService: false,
};
$("testSpeech").onclick = () => {
  stop();
  const stamp = token;
  hide("useSpeech", true);
  put("testResult", "Listening test…");
  const fail = () => {
    if (stamp === token) {
      stop();
      put(
        "testResult",
        "Install an Arabic voice in Android speech settings, then try again.",
      );
    }
  };
  try {
    const u = new SpeechSynthesisUtterance("مَرْحَبًا");
    u.lang = "ar";
    playing = { id: "test", u };
    u.onend = () => {
      if (stamp !== token) return;
      clearTimeout(timer);
      playing = null;
      put("testResult", "Did you hear “marḥaban” clearly?");
      hide("useSpeech", false);
    };
    u.onerror = fail;
    timer = setTimeout(fail, 12000);
    synth.speak(u);
  } catch (e) {
    fail();
  }
};
$("useSpeech").onclick = () => {
  confirmed = true;
  loadVoices();
  $("settings").close();
};
function loadVoices() {
  const old = $("voice").value;
  const rank = (v) =>
    /ma[jg]ed|ماجد/i.test(v.name)
      ? 0
      : /zariyah/i.test(v.name)
        ? 1
        : v.localService
          ? 2
          : 3;
  voices =
    synth && window.SpeechSynthesisUtterance
      ? synth
          .getVoices()
          .filter((v) => /^ar(?:[-_]|$)/i.test(v.lang))
          .sort((a, b) => rank(a) - rank(b))
      : [];
  if (!voices.length && confirmed) voices = [deviceVoice];
  hide(
    "voiceCheck",
    voices.length ||
      !synth ||
      !window.SpeechSynthesisUtterance ||
      !/android/i.test(navigator.userAgent),
  );
  $("voice").replaceChildren(
    ...voices.map(
      (v) =>
        new Option(
          v.name +
            " · " +
            v.lang +
            (v === deviceVoice
              ? " · system"
              : v.localService
                ? ""
                : " · online"),
          v.voiceURI,
        ),
    ),
  );
  const selected =
    voices.find((v) => v.voiceURI === preferredVoice) ||
    voices.find((v) => v.voiceURI === old);
  if (selected) $("voice").value = selected.voiceURI;
  if (!voices.length) $("voice").add(new Option("No Arabic voice", ""));
  $("voice").disabled = !voices.length;
  hide("voiceSelect", !voices.length);
  hide("playbackOptions", !voices.length);
  hide("warning", voices.length || !$("voiceCheck").hidden);
  if (!current || old !== $("voice").value) changeVoice(!old);
}
function changeVoice(resume = false) {
  put("voiceName", voice()?.name || "Set up voice");
  $("audioSettings").setAttribute(
    "aria-label",
    "Playback settings · " + voiceName(),
  );
  sets.forEach(updateOption);
  if (resume) {
    let saved;
    try {
      saved = localStorage.getItem(storeKey + "-set");
    } catch {}
    queue = sets[saved] || priorities;
    const next = queue.find((x) => !done(x));
    if (!next) {
      current = queue[queue.length - 1];
      finishList();
      return;
    }
    show(next);
  } else show(current);
}
$("audioSettings").onclick = () => openDialog("settings");
for (const n of ["voice", "speed"])
  $(n).onchange = () => {
    preferredVoice = $("voice").value;
    try {
      localStorage.setItem(storeKey + "-voice", preferredVoice);
      localStorage.setItem(storeKey + "-speed", $("speed").value);
    } catch {}
    changeVoice();
  };
function playerLabel() {
  const busy = !!playing;
  const text = busy ? "Stop" : !voice() ? "Set up voice" : "Play both";
  $("both").innerHTML = icon(busy ? "stop" : "play") + text;
}
function stop() {
  token++;
  clearTimeout(timer);
  clearTimeout(pause);
  clearTimeout(autoplay);
  const old = playing;
  playing = null;
  if (old && synth) synth.cancel();
  for (const id of ["a", "b"]) $(id).classList.remove("active");
  if (current) playerLabel();
}
function enableVotes() {
  const ready = heard.size === 2;
  for (const id of ["chooseA", "chooseB"])
    $(id).setAttribute("aria-disabled", String(!ready));
  for (const id of ["a", "b"]) $(id).classList.toggle("heard", heard.has(id));
}
function play(ids) {
  stop();
  if (!voice()) {
    openDialog("settings");
    return;
  }
  if (document.activeElement === document.body)
    $("both").focus({ preventScroll: true });
  const stamp = token,
    x = current;
  status("");
  const error = (message) => {
    if (stamp !== token) return;
    stop();
    status(message);
  };
  function say(i) {
    if (stamp !== token || x !== current) return;
    const id = ids[i],
      text = x[id];
    try {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = voice().lang.replace("_", "-").split("_")[0];
      if (voice() !== deviceVoice) u.voice = voice();
      u.rate = Number($("speed").value);
      playing = { id, u };
      playerLabel();
      $(id).classList.add("active");
      put(
        "announcer",
        id === "a" ? "Playing original" : "Playing marked reading",
      );
      timer = setTimeout(
        () => error("No audio. Try a different voice."),
        22000,
      );
      u.onerror = () => {
        if (playing?.u === u) error("Playback failed. Try another voice.");
      };
      u.onend = () => {
        if (stamp !== token || playing?.u !== u) return;
        clearTimeout(timer);
        $(id).classList.remove("active");
        heard.add(id);
        enableVotes();
        if (i + 1 < ids.length) pause = setTimeout(() => say(i + 1), 380);
        else {
          playing = null;
          playerLabel();
          put("announcer", "Playback complete");
        }
      };
      synth.speak(u);
    } catch (e) {
      error("Playback failed. Try another voice.");
    }
  }
  say(0);
}
function togglePlay() {
  if (playing) stop();
  else play(["a", "b"]);
}
$("both").onclick = togglePlay;
for (const id of ["a", "b"])
  $(id).onclick = () => (playing?.id === id ? stop() : play([id]));
function picture(parent, file) {
  const image = new Image();
  image.alt = "";
  image.width = 176;
  image.height = 176;
  if (images[file]) image.src = images[file];
  else image.dataset.file = file;
  parent.append(image);
}
// Let playback start before the artwork collection has downloaded.
function loadPictures() {
  for (let n = 0; n < 6; n++) {
    const script = document.createElement("script");
    script.src = "images" + n + ".js";
    script.onload = () => {
      for (const img of document.querySelectorAll("img[data-file]")) {
        const src = images[img.dataset.file];
        if (src) {
          img.src = src;
          delete img.dataset.file;
        }
      }
    };
    document.head.append(script);
  }
}
function progress() {
  $("export").disabled = $("download").disabled = !records.size;
  $("export").title = "Download " + records.size + " saved decisions as JSON";
  const n = queue.filter(done).length;
  const position = sets.indexOf(queue);
  picker.selectedIndex = position;
  updateOption(queue, position);
  put("listName", "Set " + (position + 1) + " of " + sets.length);
  try {
    localStorage.setItem(storeKey + "-set", String(position));
  } catch {}
  $("progress").max = queue.length;
  $("progress").value = n;
  $("progressText").innerHTML =
    n + " / " + queue.length + "<span> reviewed</span>";
  $("progress").setAttribute(
    "aria-valuetext",
    n + " of " + queue.length + " reviewed",
  );
  return n;
}
function fitText() {
  if (!current) return;
  const title = $("en");
  title.style.fontSize = "";
  let titleSize = parseFloat(getComputedStyle(title).fontSize);
  const details = $("details");
  while (details.scrollHeight > details.clientHeight && titleSize > 14)
    title.style.fontSize = --titleSize + "px";
  const nodes = [$("before"), $("after")];
  for (const el of nodes) el.style.fontSize = "";
  let size = parseFloat(getComputedStyle(nodes[0]).fontSize);
  const fits = () =>
    nodes.every(
      (el) =>
        !el.offsetWidth ||
        (el.scrollHeight <=
          el.parentNode.clientHeight -
            parseFloat(getComputedStyle(el.parentNode).gridTemplateRows) -
            3 &&
          el.scrollWidth <= el.clientWidth + 1),
    );
  while (!fits() && size > 15) {
    size -= 1;
    for (const el of nodes) el.style.fontSize = size + "px";
  }
}
function show(x, message = "") {
  stop();
  current = x;
  heard.clear();
  hide("work", false);
  hide("complete", true);
  progress();
  $("prev").disabled = x === priorities[0];
  const atEnd = x === queue[queue.length - 1];
  $("next").disabled = false;
  $("next").title = atEnd ? "Finish list" : "Skip to next item";
  $("next").setAttribute("aria-label", $("next").title);
  put("en", meaning(x));
  $("en").classList.toggle("long", meaning(x).length > 17);
  showCue(x);
  $("art").replaceChildren();
  const pictures = x.parts ? x.pic : x.pic.slice(0, 1);
  for (const f of pictures) picture($("art"), f);
  if (!pictures.length) $("art").innerHTML = icon("sound");
  put("before", x.a);
  put("after", x.b);
  const saved = reviewed(x);
  for (const [id, c] of Object.entries({ chooseA: "a", chooseB: "b" })) {
    $(id).setAttribute("aria-pressed", String(saved?.choice === c));
  }
  playerLabel();
  enableVotes();
  fitText();
  status(
    message ||
      (!voice()
        ? "An Arabic voice is needed to listen."
        : saved
          ? "Saved · " + verdict[saved.choice]
          : x.alias
            ? "Alternative wording"
            : ""),
  );
  put("announcer", "");
}
function move(by) {
  if ($("work").hidden) {
    if (by < 0) show(current);
    return;
  }
  if (by < 0 && current === queue[0] && queue !== priorities) {
    queue = sets[sets.indexOf(queue) - 1];
    show(queue[queue.length - 1]);
    return;
  }
  const x = queue[queue.indexOf(current) + by];
  if (x) show(x);
  else if (by > 0) finishList();
}
$("prev").onclick = () => move(-1);
$("next").onclick = () => move(1);
window.addEventListener("resize", fitText);
function decide(choice) {
  if (heard.size !== 2) {
    status("Listen to both first.");
    return;
  }
  const x = current,
    k = key(),
    old = records.get(k);
  stop();
  last.push({ k, old, x, queue });
  records.set(k, {
    id: x.id,
    meaning: x.en,
    source: x.src,
    a: x.a,
    b: x.b,
    choice,
    voice: voiceName(),
    rate: $("speed").value,
    note: old?.note || "",
    custom: old?.custom || "",
    lettersChanged: old?.lettersChanged || false,
    time: new Date().toISOString(),
  });
  persist();
  const next = queue.slice(queue.indexOf(x) + 1).find((y) => !done(y));
  if (!next) {
    finishList();
    return;
  }
  show(next, "Saved · " + verdict[choice]);
  $("both").focus({ preventScroll: true });
  if ($("auto").checked && voice()) autoplay = setTimeout(togglePlay, 260);
}
$("chooseA").onclick = () => decide("a");
$("chooseB").onclick = () => decide("b");
function nextSet() {
  return sets
    .slice(sets.indexOf(queue) + 1)
    .find((set) => set.some((x) => !done(x)));
}
function finishList() {
  stop();
  const count = progress();
  hide("work", true);
  hide("complete", false);
  $("prev").disabled = false;
  $("next").disabled = true;
  put("headline", count === queue.length ? "Set complete" : "End of set");
  put(
    "summary",
    count +
      " of " +
      queue.length +
      " reviewed." +
      (records.size ? " Send the exported file to Cboard." : ""),
  );
  hide("continue", !nextSet());
  hide("undoLast", !last.length);
  $(records.size ? "download" : "continue").focus({ preventScroll: true });
}
$("continue").onclick = () => selectSet(nextSet());
function undo() {
  const z = last.pop();
  if (!z) return;
  if (z.old) records.set(z.k, z.old);
  else records.delete(z.k);
  persist();
  queue = z.queue;
  show(z.x, "Last decision undone");
}
$("undo").onclick = $("undoLast").onclick = undo;
// Keep prompts neutral so a previous voice's result does not steer a choice.
const shortCues = {
  3023: [
    ["رِجْل", "leg"],
    ["رَجُل", "man"],
  ],
  2068: [
    ["جَزَر", "carrots"],
    ["جُزُر", "islands"],
  ],
  2895: "مَن asks who. Compare it with مِن in مِن فضلك.",
  249: [
    ["جَمَل", "camel"],
    ["جُمَل", "sentences"],
  ],
  727: "Does the speaker need the toilet right now?",
  2313: [
    ["ظَهْر", "back"],
    ["ظُهْر", "noon"],
  ],
  2327: "Listen for مَعِدَة, the stomach.",
  2318: [
    ["جُرْح", "a wound"],
    ["جَرَحَ", "he wounded"],
  ],
  2184: "Listen for the short i in مَعِدَة.",
  2117: "A body part or a time of day?",
  1738: "Listen for the final consonant in تَمْر.",
  2099: [
    ["سَلَطَة", "salad"],
    ["سُلْطَة", "authority"],
  ],
  427: [
    ["دُرْج", "drawer"],
    ["دَرَج", "stairs"],
  ],
  501: [
    ["دَرَج", "stairs"],
    ["دُرْج", "drawer"],
  ],
  646: [
    ["عِقْد", "necklace"],
    ["عَقْد", "contract"],
  ],
  2809: "Listen for the first vowel in جَدِّي.",
  1907: "Can you hear جَزَر in the soup’s name?",
  2011: [
    ["أَرُزّ", "rice"],
    ["أَرْز", "cedar"],
  ],
  2104: [
    ["ذُرَة", "corn"],
    ["ذَرَّة", "atom"],
  ],
  2937: [
    ["ذَرَّة", "atom"],
    ["ذُرَة", "corn"],
  ],
  290: "Does the final stop sound natural?",
  1861: "Listen for the short i and doubled ك.",
  1878: "Listen for the last two consonants.",
  37: "Listen for the first-person ending تُ.",
  75: "Listen for the first-person ending تُ.",
  4: "Does it sound like “and” or the letter name?",
  739: "Does it say “I write” or the command “Write”?",
  2205: "Does the speaker say “I take a bath”?",
  2903: "Compare مَن with مِن in مِن فضلك.",
  48: "Compare مِن in مِن فضلك with مَن in مَن أنت؟",
  271: [
    ["حَمَل", "lamb"],
    ["حِمْل", "load"],
  ],
  2801: [
    ["مُعَلِّم", "teacher"],
    ["مَعْلَم", "landmark"],
  ],
  3017: "Check the vowel on ق in أرقص.",
  2336: "Listen for أُذُن, meaning ear.",
};
function showCue(x) {
  const cue =
    shortCues[x.id] ??
    (x.parts
      ? "Do the words sound natural together?"
      : x.cat === "country flags" || x.kind === "flag"
        ? [
            ["عَلَم", "flag"],
            ["عِلْم", "knowledge"],
          ]
        : x.alias
          ? ""
          : x.tip);
  const line = $("cue");
  line.replaceChildren();
  if (Array.isArray(cue)) {
    for (const [word, translation] of cue) {
      const pair = document.createElement("span");
      const arabic = document.createElement("bdi");
      arabic.lang = "ar";
      arabic.dir = "rtl";
      arabic.textContent = word;
      pair.append(arabic, " " + translation);
      line.append(pair);
    }
    return;
  }
  cue.split(/([ء-يً-ْٰ]+(?: [ء-يً-ْٰ]+)*)/g).forEach((t, i) => {
    if (i % 2) {
      const b = document.createElement("bdi");
      b.dir = "rtl";
      b.lang = "ar";
      b.textContent = t;
      line.append(b);
    } else line.append(t);
  });
}
$("download").onclick = $("export").onclick = () => {
  let link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob([serialize()], { type: "application/json" }),
  );
  link.download = "Cboard-Arabic-" + records.size + ".json";
  document.body.append(link);
  link.click();
  setTimeout(() => {
    URL.revokeObjectURL(link.href);
    link.remove();
  }, 15000);
};
document.addEventListener("keydown", (e) => {
  if (e.target === picker || dialog() || e.altKey || e.metaKey || e.ctrlKey)
    return;
  if (e.key === "Escape") stop();
  else if (
    !e.shiftKey &&
    !e.isComposing &&
    /^[12١٢]$/.test(e.key) &&
    !$("work").hidden &&
    $("work").contains(e.target)
  ) {
    e.preventDefault();
    if (!e.repeat && heard.size === 2)
      decide(e.key === "1" || e.key === "١" ? "a" : "b");
  } else if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
    e.preventDefault();
    move(e.key === "ArrowRight" ? 1 : -1);
  } else if (
    !$("work").hidden &&
    e.key === " " &&
    !e.target.closest("button")
  ) {
    e.preventDefault();
    if (!e.repeat) togglePlay();
  }
});
synth?.addEventListener("voiceschanged", loadVoices);
window.addEventListener("pagehide", stop);
loadVoices();
document.documentElement.classList.add("ready");
loadPictures();
