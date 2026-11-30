let LINES = [
    'me.keep("isih tak kangenni")',
    '{ held: "isih tak tunggoni" }',
    'it.wont("isih tak tangisi")',
    '{ feel: "kenangannnn sing wingiiiii" }',
    'me.say("MABURR DHUWURR")',
    '{ be: "melayangg-melayangggggggggg" }',
    'it.keep("terbang di atas awan.....")',
    '{ held: "ingin melepasss..." }',
    'me.say("Rinduuu"){ attitude: "SAYANGGGGGGG" }',
    "//NEGORO ANGIN, -Denny Caknan-",
];

let STARTS = [
    0.0, 4.01, 7.13, 10.22, 15.05, 17.22, 22.0, 25.21, 28.28, 33.2,
];
const END_AT = 35.0;
const COUNTDOWN = 3;
const TYPE_MAX = 0.11;

const cam = document.getElementById("cam");
const stage = document.getElementById("stage");
const hint = document.getElementById("hint");
const esc = (s) =>
    s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function hl(s) {
    return esc(s).replace(
        /("[^"]*"?)|\b(me|it)\b|\b([a-z_]+)(?=\()|\b([a-z_]+)(?=:)|([(){}])/gi,
        (m, str, who, fn, key, br) =>
            str
            ? `<span class="str">${str}</span>`
            : who
                ? `<span class="kw">${who}</span>`
            : fn
                ? `<span class="fn">${fn}</span>`
                : key
                    ? `<span class="kw">${key}</span>`
                    : `<span class="br">${br}</span>`,
    );
}

function follow(el, pan) {
    const cur = el.querySelector(".cur");
    const y =
        el.offsetTop +
        (cur ? cur.offsetTop + cur.offsetHeight / 2 : el.offsetHeight / 2);
    const x = cur ? -(cur.offsetLeft - cam.clientWidth * 0.5) * 0.3 : 0;
    cam.classList.toggle("pan", !!pan);
    cam.style.transform = `translate(calc(-50% + ${x}px), ${-y}px)`;
}

function depth(els, i) {
    els.forEach((e, k) => {
        const age = i - k;
        e.style.opacity = age === 0 ? 1 : Math.max(0.15, 0.8 - age * 0.22);
        e.style.filter =
          age === 0 ? "none" : `blur(${Math.min(age * 1.6, 5)}px)`;
    });
}

function getStarts() {
    if (STARTS.length === LINES.length) return STARTS;
  return LINES.map((_, i) => (i * END_AT * 0.95) / LINES.length);
}

let run = 0;

function play() {
    const id = ++run;
    const starts = getStarts();
    const els = [];
    stage.innerHTML = "";
    hint.classList.remove("show");
    cam.classList.remove("pan");
    cam.style.transform = "translate(-50%,0)";

    const lead = (i) =>
    i ? Math.min(0.7, 0.15 * (starts[i] - starts[i - 1])) : 0;

    const make = (i) => {
        const el = document.createElement("div");
        el.className = "line";
        el.innerHTML = '<span class="cur"></span>';
        stage.appendChild(el);
        els.push(el);
        depth(els, i);
        follow(el, false);
    };

    const finish = () => {
        while (els.length < LINES.length) make(els.length);
        els.forEach((e, i) => {
            e.style.opacity = 0.95;
        e.style.filter = "none";
        e.innerHTML = hl(LINES[i]);
});
    els[els.length - 1].innerHTML =
        hl(LINES[LINES.length - 1]) + '<span class="cur"></span>';
    const h = stage.offsetHeight;
    const s = Math.min(1, (innerHeight * 0.7) / h);
    cam.classList.remove("pan");
    cam.style.transform = `translate(-50%, ${-(h * s) / 2}px) scale(${s})`;
    hint.textContent = "ketuk layar untuk mengulang";
    hint.classList.add("show");
    };

    make(0);
    let lastA = -1,
        lastN = -1;
    const t0 = performance.now() + COUNTDOWN * 1000;

    const tick = () => {
        if (id !== run) return;
        const t = (performance.now() - t0) / 1000;

    if (t < 0) {
        hint.textContent = "mulai dalam " + Math.ceil(-t);
        hint.classList.add("show");
        return requestAnimationFrame(tick);
    }
    hint.classList.remove("show");

    while (
        els.length < LINES.length &&
        t >= starts[els.length] - lead(els.length)
    )
        make(els.length);

    let a = 0;
    for (let i = 0; i < els.length; i++) if (t >= starts[i]) a = i;

    for (let i = 0; i < a; i++) {
        if (els[i].dataset.done !== "1") {
            els[i].innerHTML = hl(LINES[i]);
            els[i].dataset.done = "1";
        }
    }

    const txt = LINES[a];
    const slot = (starts[a + 1] ?? END_AT) - starts[a];
    const dur = Math.max(
        0.1,
        Math.min(slot * 0.85, txt.length * TYPE_MAX),
    );
    const n = Math.max(
        0,
        Math.min(
            txt.length,
            Math.floor(((t - starts[a]) / dur) * txt.length),
        ),
    );

    if (a !== lastA || n !== lastN) {
        els[a].innerHTML =
            hl(txt.slice(0, n)) + '<span class="cur"></span>';
        if (a === els.length - 1) follow(els[a], true);
            lastA = a;
        lastN = n;
    }

    if (t >= END_AT) return finish();
        requestAnimationFrame(tick);
    };
        requestAnimationFrame(tick);
}

const panel = document.getElementById("panel"),
    box = document.getElementById("box");
const VERBS = ["keep", "say", "wont", "keep", "say"],
    ATTRS = ["held", "feel", "be", "attitude"];
function toCode(raw) {
    return raw
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean)
        .slice(0, 60)
        .map((l, n) => {
            const w = l.replace(/"/g, "'").split(/\s+/);
            const kw = w.slice(0, Math.min(2, Math.max(1, w.length - 1)));
            const rest = w.slice(kw.length);
            const key =
        kw
            .join("_")
            .toLowerCase()
            .replace(/[^a-z0-9_]/g, "") || "baris";
        const val = rest.length ? rest.join(" ") : w.join(" ");
        return `${n % 2 ? "it" : "me"}.${VERBS[n % VERBS.length]}("${key}"){ ${ATTRS[n % ATTRS.length]}: "${val}" }`;
    });
}
document
    .getElementById("toggle")
    .addEventListener("click", () => panel.classList.toggle("open"));
document.getElementById("go").addEventListener("click", () => {
    const out = toCode(box.value);
    if (!out.length) return;
    LINES = out;
    panel.classList.remove("open");
    play();
});
document.getElementById("scene").addEventListener("click", play);

stage.innerHTML = '<div class="line"><span class="cur"></span></div>';
hint.textContent = "ketuk layar untuk mulai";
hint.classList.add("show");