"use strict";
const $ = (x) => document.getElementById(x),
  icons = {
    sound: "M3 10v4M7 6v12M12 3v18M17 7v10M21 10v4",
    play: "M7 4l12 8-12 8z",
    stop: "M6 6h12v12H6z",
    check: "M4 13l5 5L20 6",
    left: "M15 5l-7 7 7 7",
    right: "M9 5l7 7-7 7",
    undo: "M20 6v6h-6M20 12a8 8 0 10-1 5",
    equal: "M5 9h14M5 15h14",
    flag: "M5 21V4q4-2 8 0t7 0v10q-3 2-7 0t-8 0",
    help: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4 3q-1 .5-1 2M12 17h.01",
    search: "M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6",
    export: "M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4",
    import: "M12 15V3m-5 5 5-5 5 5M4 16v4h16v-4",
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
const put = (id, t) => ($(id).textContent = t),
  hide = (id, t) => ($(id).hidden = !!t),
  norm = (t) =>
    t
      .normalize("NFC")
      .replace(/[ـً-ْٰ]/g, "")
      .toLowerCase()
      .trim();
const labels = {
  try: "Suggested marks",
  review: "Needs a second listen",
  word: "Check the meaning",
  flag: "Flags",
  keep: "Control",
  phrase: "In a phrase",
};
const origins = {
  phase: "Phase 1 suggestion",
  current: "Selected wording",
  draft: "Unsubmitted draft",
  option: "Earlier alternative",
  phrase: "Combined tiles",
};
const verdict = {
  a: "Original",
  b: "Marked",
  same: "No difference",
  flag: "Follow up",
  edit: "Note or edit",
};
const index = new Map(items.map((x) => [x.id, x])),
  groups = {
    top: "Priorities",
    phrase: "Phrases",
    try: "Suggested marks",
    changed: "Changed on Majed",
    review: "Needs a second listen",
    flag: "Flags",
    word: "Check meaning",
    keep: "Controls",
    alternative: "Other wordings",
    board: "On a board",
    all: "All items",
  };
const priorities = items
  .filter((x) => !x.alias && x.kind !== "phrase")
  .slice(0, 50);
function member(x, g) {
  return (
    g === "all" ||
    (g === "top"
      ? priorities.includes(x)
      : g === "changed"
        ? x.changed
        : g === "board"
          ? !!x.where
          : g === "alternative"
            ? x.alias
            : g === x.kind)
  );
}
for (let [key, name] of Object.entries(groups))
  $("group").add(
    new Option(
      name + " (" + items.filter((x) => member(x, key)).length + ")",
      key,
    ),
  );
for (let x of items)
  x.search = norm([x.a, x.b, x.en, x.cat, x.where].join(" "));
let returnTo = null,
  records = new Map(),
  last = [],
  drafts = new Map(),
  page = 0,
  queue = [],
  current = null,
  heard = new Set(),
  synth = window.speechSynthesis,
  voices = [],
  token = 0,
  timer,
  pause,
  playing = null;
const per = 30,
  storeKey = "cboard-listen-" + revision;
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
    { revision, decisions: [...records.values()] },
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
    if (!lock) localStorage.setItem(storeKey, serialize());
  } catch (e) {
    trouble("Could not save in this browser. Export your work before leaving.");
  }
}
function stop() {
  token++;
  clearTimeout(timer);
  clearTimeout(pause);
  if (playing && synth) synth.cancel();
  playing = null;
  for (let id of ["a", "b", "preview"]) $(id).classList.remove("active");
  hide("stop", true);
}
function play(ids) {
  stop();
  let v = voice(),
    x = current;
  const id = token;
  if (!v || !synth) {
    put("msg", "Choose an Arabic voice first.");
    return;
  }
  const finishError = () => {
    if (token === id) {
      stop();
      put("msg", "Playback failed. Try a different voice.");
    }
  };
  function next(i) {
    if (token !== id || x !== current) return;
    if (i === ids.length) {
      stop();
      put("msg", "Playback complete");
      return;
    }
    let n = ids[i],
      t = n === "preview" ? $("custom").value.trim() : x[n];
    if (!t) {
      stop();
      put("msg", "Enter a word first.");
      return;
    }
    try {
      const u = new SpeechSynthesisUtterance(t);
      u.lang = v.lang;
      u.voice = v;
      u.rate = Number($("speed").value);
      playing = u;
      $(n).classList.add("active");
      hide("stop", false);
      put(
        "msg",
        n === "a"
          ? "Playing original…"
          : n === "b"
            ? "Playing marked version…"
            : "Playing your text…",
      );
      timer = setTimeout(finishError, 22000);
      u.onerror = () => {
        if (u === playing) finishError();
      };
      u.onend = () => {
        if (token !== id || u !== playing) return;
        clearTimeout(timer);
        $(n).classList.remove("active");
        heard.add(n);
        refreshHeard();
        pause = setTimeout(() => next(i + 1), i + 1 === ids.length ? 0 : 450);
      };
      synth.speak(u);
    } catch (e) {
      finishError();
    }
  }
  next(0);
}
function refreshHeard() {
  for (let n of ["a", "b"])
    $(n).querySelector(".heard").innerHTML = heard.has(n) ? icon("check") : "";
}
function loadVoices() {
  let prev = $("voice").value;
  const priority = (v) =>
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
          .sort((a, b) => priority(a) - priority(b))
      : [];
  $("voice").replaceChildren();
  for (let v of voices)
    $("voice").add(
      new Option(
        v.name + " · " + v.lang + (v.localService ? "" : " ☁"),
        v.voiceURI,
      ),
    );
  if (voices.some((v) => v.voiceURI === prev)) $("voice").value = prev;
  if (!voices.length) $("voice").add(new Option("No Arabic voice", ""));
  $("voice").disabled = !voices.length;
  hide("warning", voices.length);
  put(
    "warning",
    "No Arabic voice found. Add an Arabic voice in your device’s speech settings and reload, or try another browser. You can still browse and save notes.",
  );
  if (!current || prev !== $("voice").value) refresh(prev ? current?.id : null);
}
function selection() {
  let q = norm($("query").value),
    g = $("group").value,
    s = $("origin").value;
  return items.filter(
    (x) =>
      member(x, g) &&
      (!q || x.search.includes(q)) &&
      (s === "all" || s === x.src),
  );
}
function refresh(id, offset = 0) {
  let all = selection(),
    n = all.filter(done).length,
    f = $("filter").value;
  $("progress").max = all.length || 1;
  $("progress").value = n;
  put("progressText", n + " of " + all.length + " reviewed");
  queue = all.filter(
    (x) =>
      f === "any" ||
      (f === "open"
        ? !done(x)
        : f === "done"
          ? done(x)
          : ["flag", "edit"].includes(
              records.get(recordKey(x.id, voiceName(), $("speed").value))
                ?.choice,
            )),
  );
  put("count", queue.length + " items");
  hide("empty", queue.length);
  hide("work", !queue.length);
  let pos = queue.findIndex((x) => x.id === id);
  if (!id && !$("query").value && f === "any")
    pos = queue.findIndex((x) => !done(x));
  if (pos < 0) pos = Math.min(offset, queue.length - 1);
  show(pos);
}
function picture(parent, x) {
  let el = document.createElement("img");
  el.alt = "";
  el.src = images[x];
  parent.append(el);
}
function listing() {
  let box = $("results");
  box.replaceChildren();
  let start = page * per;
  for (let x of queue.slice(start, start + per)) {
    const button = document.createElement("button");
    button.className = "entry";
    button.onclick = () => show(queue.indexOf(x), true);
    if (current === x) button.setAttribute("aria-current", "true");
    let thumb = document.createElement("span");
    thumb.className = "thumb";
    if (x.pic[0]) picture(thumb, x.pic[0]);
    else thumb.innerHTML = icon("sound");
    let desc = document.createElement("span");
    desc.className = "grow";
    let a = document.createElement("b");
    a.lang = "ar";
    a.dir = "rtl";
    a.textContent = x.a;
    let b = document.createElement("small");
    b.dir = "ltr";
    b.lang = "en";
    b.textContent = x.en + (x.alias ? " · ↔" : "");
    desc.append(a, b);
    button.append(thumb, desc);
    if (done(x)) {
      button.insertAdjacentHTML("beforeend", icon("check"));
      button.setAttribute("aria-label", x.a + ", reviewed");
    }
    box.append(button);
  }
  $("backPage").disabled = !page;
  $("nextPage").disabled = start + per >= queue.length;
  put(
    "page",
    queue.length
      ? start + 1 + " – " + Math.min(start + per, queue.length)
      : "—",
  );
  let active = box.querySelector("[aria-current]");
  if (active)
    box.scrollTop = Math.max(0, active.offsetTop - box.clientHeight / 2 + 35);
}
function show(pos, collapse = false) {
  stop();
  heard.clear();
  refreshHeard();
  put("msg", "");
  current = queue[pos];
  page = Math.max(0, Math.floor(pos / per));
  listing();
  if (collapse) toggle(false);
  if (!current) return;
  $("work").setAttribute("aria-label", "Review " + current.en);
  const x = current,
    pair = isPair(x),
    saved = records.get(key()),
    d = drafts.get(x.id) || saved;
  put("position", pos + 1 + " / " + queue.length);
  $("prev").disabled = pos <= 0;
  $("next").disabled = pos >= queue.length - 1;
  put("badge", labels[x.kind]);
  $("badge").classList.toggle("test", ["review", "word"].includes(x.kind));
  put("source", origins[x.src] + (x.alias ? " · alternative" : ""));
  put("en", x.en);
  put("place", x.where || x.cat);
  put(
    "context",
    x.tip ||
      (x.kind === "review"
        ? "This is a trial. Check the meaning and listen for any new pronunciation issues."
        : ""),
  );
  const pics = $("art");
  pics.replaceChildren();
  pics.classList.toggle("multi", x.pic.length > 1);
  for (let f of x.pic) picture(pics, f);
  hide("alt", !x.other);
  if (x.other) {
    put(
      "alt",
      (x.alias ? "Selected wording" : "Other wording") +
        " · " +
        index.get(x.other).a,
    );
    $("alt").onclick = () => jump(x.other);
  }
  const phrase = items.find((t) => t.parts?.includes(x.id));
  hide("phrase", !phrase && !x.parts);
  if (phrase) {
    put("phrase", "Hear in a phrase");
    $("phrase").onclick = () => {
      returnTo = {
        id: x.id,
        group: $("group").value,
        filter: $("filter").value,
        origin: $("origin").value,
        query: $("query").value,
      };
      jump(phrase.id);
    };
  }
  if (x.parts) {
    put("phrase", "Back to the symbol");
    $("phrase").onclick = () => {
      if (returnTo && x.parts.includes(returnTo.id)) {
        for (let n of ["group", "filter", "origin", "query"])
          $(n).value = returnTo[n];
        refresh(returnTo.id);
        returnTo = null;
      } else
        jump(
          x.parts.find((k) => index.get(k).changed) ||
            x.parts[x.parts.length - 1],
        );
    };
  }
  const cue = $("context");
  if (cue.textContent) {
    const parts = cue.textContent.split(/([ء-يً-ْٰ]+(?: [ء-يً-ْٰ]+)*)/g);
    cue.replaceChildren();
    parts.forEach((t, i) => {
      if (i % 2) {
        const b = document.createElement("bdi");
        b.dir = "rtl";
        b.lang = "ar";
        b.textContent = t;
        cue.append(b);
      } else cue.append(t);
    });
  }
  put("before", x.a);
  put("after", x.b);
  hide("b", !pair);
  $("pair").style.gridTemplateColumns = pair ? "" : "1fr";
  for (let n of ["a", "b"]) $(n).classList.toggle("long", x[n].length > 15);
  put(
    "bLabel",
    x.kind === "review" || x.kind === "keep" ? "Trial marks" : "With marks",
  );
  $("both").innerHTML = icon("sound") + (pair ? "Play both" : "Play original");
  hide("both", !pair);
  for (let id of ["a", "b", "both", "preview"]) $(id).disabled = !voice();
  put(
    "result",
    !pair
      ? "Single reading for review"
      : x.changed
        ? "Audio changed on Majed · Mac"
        : "Identical audio in the Majed test on Mac",
  );
  $("chooseA").innerHTML = icon("check") + (pair ? "Original" : "Sounds right");
  put(
    "prompt",
    pair ? "Which sounds clearer?" : "Does this reading fit the meaning?",
  );
  put("saved", saved ? "Your choice · " + verdict[saved.choice] : "");
  for (let [id, c] of [
    ["chooseA", "a"],
    ["chooseB", "b"],
    ["same", "same"],
    ["flag", "flag"],
  ]) {
    let el = $(id);
    el.setAttribute("aria-pressed", String(saved?.choice === c));
    el.disabled = c !== "flag" && !voice();
    el.onclick = () => decide(c);
    el.hidden = !pair && ["b", "same"].includes(c);
  }
  $("edit").open = !!(d?.note || d?.custom);
  $("custom").value = d?.custom || "";
  $("note").value = d?.note || "";
  checkSpelling();
}
function checkSpelling() {
  let s = $("custom").value.trim();
  put(
    "spelling",
    s
      ? norm(s) === norm(current.a)
        ? "The underlying spelling is unchanged."
        : "Letters changed too. This will be recorded as a wording change."
      : "",
  );
  $("spelling").className = s && norm(s) !== norm(current.a) ? "warn" : "";
}
function toggle(b) {
  $("list").classList.toggle("open", b);
  $("menu").setAttribute("aria-expanded", String(b));
}
function jump(id) {
  $("group").value = "all";
  $("origin").value = "all";
  $("filter").value = "any";
  $("query").value = "";
  toggle(false);
  refresh(id);
}
function decide(choice) {
  let x = current,
    k = key();
  if (!x) return;
  if (
    ["a", "b", "same"].includes(choice) &&
    (!heard.has("a") || (isPair(x) && !heard.has("b")))
  ) {
    put(
      "msg",
      isPair(x) ? "Listen to both readings before choosing." : "Listen first.",
    );
    return;
  }
  let note = $("note").value.trim(),
    custom = $("custom").value.trim();
  if (choice === "edit" && !note && !custom) {
    put("msg", "Enter a suggestion or a note.");
    return;
  }
  let pos = queue.indexOf(x),
    next = queue
      .slice(pos + 1)
      .concat(queue.slice(0, pos))
      .find((y) => !done(y));
  last.push([k, records.get(k), x.id]);
  $("undo").disabled = false;
  records.set(k, {
    id: x.id,
    meaning: x.en,
    source: x.src,
    a: x.a,
    b: x.b,
    choice,
    voice: voiceName(),
    rate: $("speed").value,
    note,
    custom,
    lettersChanged: !!custom && norm(custom) !== norm(x.a),
    time: new Date().toISOString(),
  });
  drafts.delete(x.id);
  persist();
  refresh(next?.id || x.id, pos);
  put(
    "action",
    "Saved · " +
      x.a +
      " · " +
      verdict[choice] +
      (next ? "" : " · List complete"),
  );
}
$("undo").onclick = () => {
  let [k, row, id] = last.pop();
  if (row) records.set(k, row);
  else records.delete(k);
  persist();
  $("undo").disabled = !last.length;
  refresh(id);
  if (current?.id !== id) jump(id);
  put("action", "Last decision undone");
};
$("query").oninput = () => {
  $("group").value = "all";
  $("filter").value = "any";
  $("origin").value = "all";
  refresh();
};
for (let n of ["group", "origin", "filter"])
  $(n).onchange = () => {
    if (n === "group") $("query").value = "";
    refresh();
  };
for (let n of ["voice", "speed"]) $(n).onchange = () => refresh(current?.id);
$("prev").onclick = () => show(queue.indexOf(current) - 1);
$("next").onclick = () => show(queue.indexOf(current) + 1);
$("nextPage").onclick = () => {
  page++;
  listing();
  $("results").scrollTop = 0;
};
$("backPage").onclick = () => {
  page--;
  listing();
  $("results").scrollTop = 0;
};
for (let n of ["a", "b", "preview"]) $(n).onclick = () => play([n]);
$("both").onclick = () => play(isPair(current) ? ["a", "b"] : ["a"]);
$("stop").onclick = () => {
  stop();
  put("msg", "Stopped");
};
$("menu").onclick = () => toggle(!$("list").classList.contains("open"));
$("reset").onclick = () => jump(items[0].id);
$("help").onclick = () => {
  stop();
  $("guide").showModal();
};
$("close").onclick = () => $("guide").close();
for (let n of ["note", "custom"])
  $(n).oninput = () => {
    drafts.set(current.id, {
      note: $("note").value,
      custom: $("custom").value,
    });
    checkSpelling();
  };
$("save").onclick = () => decide("edit");
$("export").onclick = () => {
  if (
    drafts.size &&
    !confirm("Some notes are unsaved. Export saved decisions only?")
  )
    return;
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
  put("action", "Decisions exported · " + records.size);
};
$("import").onclick = () => $("file").click();
$("file").onchange = async () => {
  try {
    let file = $("file").files[0];
    if (!file) return;
    if (file.size > 25000000) throw Error();
    let incoming = readFile(JSON.parse(await file.text())),
      n = 0;
    for (let [k, r] of incoming)
      if (!records.has(k)) {
        records.set(k, r);
        n++;
      }
    persist();
    refresh(current?.id);
    put("action", "Imported " + n + " · Already saved " + (incoming.size - n));
  } catch (e) {
    put("action", "Import failed. Check the file and list version.");
  } finally {
    $("file").value = "";
  }
};
document.addEventListener("keydown", (e) => {
  if (
    !current ||
    $("guide").open ||
    e.altKey ||
    e.metaKey ||
    e.ctrlKey ||
    e.target.closest("input,button,textarea,select,summary,a")
  )
    return;
  const id = {
    ArrowLeft: "prev",
    ArrowRight: "next",
    1: "a",
    2: "b",
    "١": "a",
    "٢": "b",
    " ": isPair(current) ? "both" : "a",
    Escape: "stop",
  }[e.key];
  if (id && !$(id).hidden) {
    e.preventDefault();
    $(id).click();
  }
});
if (synth && synth.addEventListener)
  synth.addEventListener("voiceschanged", loadVoices);
window.addEventListener("pagehide", stop);
loadVoices();
