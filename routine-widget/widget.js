// Ma routine : skincare matin et soir, étirements le soir, lecture d'un livre. Une case par étape, tout repart à zéro chaque jour à 4 h.
const TURN = 4;      // le jour change à 4 h : une lecture après minuit compte encore pour la veille
const EVENING = 14;  // dès 14 h, l'étape suivante est d'abord celle du soir
const STEPS = [      // l'heure place seulement le point sur l'arc du jour (6 h à minuit)
  { id: "peauMatin", name: "Skincare", when: "matin", full: "Skincare matin", hour: 7 },
  { id: "etirements", name: "Étirements", when: "soir", full: "Étirements", hour: 19 },
  { id: "peauSoir", name: "Skincare", when: "soir", full: "Skincare soir", hour: 21 },
  { id: "lecture", name: "Lecture", when: "soir", full: "Lecture", hour: 23 },
];
const ALL = STEPS.length;

// from start.js, as they are
const DAY = 86400000;
const dayAt = (year, month, day) => Date.UTC(year, month - 1, day) / DAY;
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };
const dayOf = (when, zone) => {
  if (typeof when === "string" && /^\d{4}-\d{2}-\d{2}([T ][\d:.]+)?$/.test(when)) return dayAt(+when.slice(0, 4), +when.slice(5, 7), +when.slice(8, 10));
  if (typeof when === "number" && Math.abs(when) < 1e7) return when;
  const date = new Date(typeof when === "number" && when >= 1e9 && when < 4e9 ? when * 1000 : when ?? NaN), p = {};
  if (isNaN(date)) return NaN;
  for (const { type, value } of formatOf("en-US", { timeZone: zone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(date)) p[type] = +value;
  return dayAt(p.year, p.month, p.day);
};
const partsOf = day => { const d = new Date(day * DAY); return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, n: d.getUTCDate(), weekday: d.getUTCDay() }; };
const sayDay = (day, locale, options = { weekday: "short", month: "short", day: "numeric" }) => formatOf(locale, { ...options, timeZone: "UTC" }).format(new Date(day * DAY));
const daysFrom = (first, n) => Array.from({ length: n }, (_, i) => first + i);
const weekOf = (day, firstWeekday = 0) => daysFrom(day - (partsOf(day).weekday - firstWeekday + 7) % 7, 7);
const weekdayLabels = (locale, firstWeekday = 0, width = "narrow") => daysFrom(3 + firstWeekday, 7).map(day => sayDay(day, locale, { weekday: width }));
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    main: (label, action, args, o) => Button({ action, args, hidden: o?.hidden }, pill(label, ground, { height: 40, padding: { horizontal: 16 }, background: ink, ...o, hidden: undefined })),
    quiet: (label, action, args, o) => Button({ action, args, hidden: o?.hidden }, pill(label, ink, { height: 32, padding: { horizontal: 12 }, border: { color: { color: ink, opacity: 0.2 }, width: 1 }, ...o, hidden: undefined })),
    round: (icon, label, action, args, o) => Button({ action, args, hidden: o?.hidden }, Icon(icon, { label, font: 17, color: gray, width: 32, height: 32, ...o, hidden: undefined })),
    tile: (name, o = {}) => Icon(name, { font: 20, color: accent, width: 36, height: 36, background: well, cornerRadius: 12, ...o }),
    hero: (label, value, font = 34, o = {}) => VStack({ align: "leading", spacing: 2 }, t(label, 15, "regular", { color: gray }), t(value, font, "bold", { contentTransition: "numericText", accentable: true, ...o })),
    pair: (title, line, font = 15, o = {}) => VStack({ align: "leading", spacing: font > 13 ? 6 : 4, maxWidth: "infinity", frameAlign: "leading" }, t(title, font, "semibold", o), line ? t(line, font, "regular", { color: gray, ...o }) : null),
    chip: (value, font = 15, o = {}) => t(value, font, "bold", { color: ground, background: accent, cornerRadius: 10, height: 36, padding: { horizontal: 8 }, ...o }),
    box: (o, ...kids) => VStack({ align: "leading", spacing: 6, padding: 12, background: well, cornerRadius: 16, ...o }, kids),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };

const { t, main, quiet, round, hero, root, accent, gray, muted, ink } = system({ ground: { light: "#121214", dark: "#121214" }, well: { light: "#232326", dark: "#232326" }, ink: { light: "#FFFFFF", dark: "#FFFFFF" }, gray: { light: "#FFFFFFB3", dark: "#FFFFFFB3" }, accent: { light: "#FEC394", dark: "#FEC394" }, muted: { light: "#FFFFFF8C", dark: "#FFFFFF8C" } });
const FAINT = { color: ink, opacity: 0.15 }, LEFT = { textAlign: "leading", maxWidth: "infinity", frameAlign: "leading" };

const today = ctx => dayOf(ctx.now - TURN * 3600000, ctx.timeZone);   // avant 4 h, c'est encore la veille
const doneOf = ctx => (ctx.state.day === today(ctx) ? ctx.state.done.filter(id => STEPS.some(s => s.id === id)) : []);
const hourOf = ctx => { const p = {}; for (const { type, value } of formatOf("en-US", { timeZone: ctx.timeZone, hour: "numeric", minute: "numeric", hourCycle: "h23" }).formatToParts(new Date(ctx.now))) p[type] = +value; return (p.hour % 24) + p.minute / 60; };
const nextOf = (ctx, done) => { const h = hourOf(ctx), open = STEPS.filter(s => !done.includes(s.id)); return ((h >= EVENING || h < TURN) && open.find(s => s.hour >= EVENING)) || open[0]; };

// L'arc du jour : du soleil (matin) à la lune (soir), un point par étape, plein quand elle est faite.
const arc = (w, h, d, done, ends) => {
  const ix = ends === true ? 28 : 0, iy = ends === true ? h - 20 : 0, x0 = ix + d / 2, x1 = w - ix - d / 2, yb = h - d / 2, cy = d - yb;   // cy : le point de contrôle, pour que le haut de la courbe soit à d / 2
  const at = s => { const u = (s.hour - 6) / 18; return [x0 + (x1 - x0) * u, yb + 2 * u * (1 - u) * (cy - yb)]; };
  return ZStack({ align: "topLeading", width: w, height: h, frameAlign: "topLeading", label: "Journée, " + done.length + " étapes sur " + ALL + " faites" },
    Path({ d: [["M", x0 / w, yb / h], ["Q", (x0 + x1) / 2 / w, cy / h, x1 / w, yb / h]], width: w, height: h, stroke: FAINT, lineWidth: Math.round(d * 0.55), lineCap: "round" }),
    ends ? Icon("sun", { font: 17, style: "fill", color: accent, label: "Matin", offset: { x: 0, y: iy } }) : null,
    ends ? Icon("moon", { font: 17, style: "fill", color: gray, label: "Soir", offset: { x: w - 20, y: iy } }) : null,
    STEPS.map(s => { const [x, y] = at(s), on = done.includes(s.id), z = on ? d : Math.round(d * 0.6);
      return Circle({ fill: on ? accent : { color: accent, opacity: 0.45 }, width: z, height: z, offset: { x: x - z / 2, y: y - z / 2 } }); }));
};

// Une étape : une case vide, cochée quand elle est faite. Toucher à nouveau la décoche.
const row = (s, h, done) => { const on = done.includes(s.id);
  return Button({ action: "mark", args: { id: s.id, on: !on } }, HStack({ spacing: 10, height: h, maxWidth: "infinity" },
    Icon(on ? "check-circle" : "circle", { font: 20, style: on ? "fill" : "bold", color: on ? accent : gray, label: (on ? "Fait, " : "À faire, ") + s.full }),
    HStack({ spacing: 5 }, t(s.name, 15, "semibold", { color: on ? muted : ink }), t(s.when, 15, "regular", { color: muted, fixedSize: true })),
    Spacer({ minLength: 0 }))); };

// Les semaines, du lundi au dimanche : un point par jour, plus plein quand plus d'étapes sont faites.
const week = (ctx, n, weeks, d) => { const day = today(ctx), first = weekOf(day, 1)[0] - (weeks - 1) * 7, g = d * 0.3;
  const data = daysFrom(first, weeks * 7).map(x => (x === day ? n / ALL : x > day ? 0 : ctx.state.log[x] ?? 0));
  return VStack({ align: "leading", spacing: 4 }, t(weeks > 1 ? "4 dernières semaines" : "Cette semaine", 13, "regular", { color: muted }),
    HStack({ spacing: g }, weekdayLabels("fr-FR", 1).map(l => t(l, 13, "regular", { color: muted, width: d, textAlign: "center" }))),
    Dots({ data, columns: 7, gap: 0.3, shape: "circle", color: accent, empty: FAINT, today: day - first, width: 7 * d + 6 * g, height: weeks * d + (weeks - 1) * g, label: "Routine faite par jour" }));
};

widget = {
  layout: 2,
  initialState: { day: 0, done: [], log: {} },
  refreshMinutes: 720,
  actions: {
    mark(ctx, a) {
      const s = ctx.state, k = today(ctx), done = doneOf(ctx);
      if (done.includes(a.id) === a.on) return;   // un toucher sur une image ancienne
      const now = a.on ? [...done.filter(id => id !== a.id), a.id] : done.filter(id => id !== a.id);
      Object.assign(s, { day: k, done: now });
      s.log = Object.fromEntries([...Object.entries(s.log).filter(([d]) => +d !== k && +d > k - 40), [String(k), now.length / ALL]]);
    },
  },
  timeline(ctx) { const d = new Date(ctx.now), out = [];
    for (let i = 0; i < 3; i++) for (const h of [TURN, 6, 10, EVENING, 20]) { const at = new Date(d.getFullYear(), d.getMonth(), d.getDate() + i, h, 0, 1).getTime(); if (at > ctx.now) out.push({ at, state: {} }); }
    return out; },
  relevantNow(ctx) { const h = hourOf(ctx), done = doneOf(ctx); return (h >= 6 && h < 10 && !done.includes(STEPS[0].id)) || ((h >= 20 || h < TURN) && STEPS.some(s => s.hour >= EVENING && !done.includes(s.id))); },
  render(ctx) {
    const f = ctx.family, W = ctx.width, H = ctx.height, done = doneOf(ctx), n = done.length, all = n === ALL, next = nextOf(ctx, done), last = done.at(-1);
    const count = n + " sur " + ALL, base = { ...root, design: "rounded", align: "leading", spacing: 0 };
    if (f === "small") return VStack(base, arc(W - 40, 34, 12, done, false), Spacer({ minLength: 0 }),
      VStack({ align: "leading", spacing: 2 }, t("Routine " + n + "/" + ALL, 15, "regular", { color: gray }), t(all ? "Tout est fait" : next.full, 17, "semibold", { minScale: 0.8, accentable: true, ...LEFT })),
      HStack({ spacing: 8, padding: { top: 8 }, margin: { horizontal: -4, bottom: -4 } },
        all ? quiet("Annuler", "mark", { id: last, on: false }, { height: 36, maxWidth: "infinity", padding: { horizontal: 8 } }) : main("Fait", "mark", { id: next.id, on: true }, { height: 36, maxWidth: "infinity", padding: { horizontal: 8 } }),
        round("arrow-bend-up-left", "Annuler", "mark", { id: last ?? STEPS[0].id, on: false }, { hidden: !last || all, width: 36, height: 36 })));
    if (f === "medium") return HStack({ ...base, spacing: 12, align: "top" },
      VStack({ align: "leading", spacing: 0, width: 126, maxHeight: "infinity" }, hero(all ? "Tout est fait" : "Aujourd'hui", count, 28, { color: all ? accent : ink }), Spacer({ minLength: 0 }), arc(126, 60, 16, done, "top")),
      VStack({ spacing: 0, maxWidth: "infinity", margin: { vertical: -4 } }, STEPS.map(s => row(s, 32, done))));
    const wide = f === "extraWide", xl = f === "extraLarge", w = wide ? (W - 72) / 2 : W - 40, room = H - 40;
    const head = HStack({ align: "top", maxWidth: "infinity", height: 61 }, hero(all ? "Tout est fait" : "Routine du jour", count, 34, { color: all ? accent : ink }), Spacer({ minLength: 8 }),
      xl || wide ? VStack({ align: "trailing", spacing: 2 }, t(all ? "Demain" : "Ensuite", 15, "regular", { color: gray }), t(all ? STEPS[0].full : next.full, 17, "semibold")) : week(ctx, n, 1, 14));
    const list = rh => List({ id: "steps", spacing: 0 }, STEPS.map(s => row(s, rh, done)));
    if (wide) return HStack({ ...base, spacing: 32, align: "top" },
      VStack({ align: "leading", spacing: 16, width: w, maxHeight: "infinity" }, head, arc(w, room - 77, 16, done, true)),
      VStack({ align: "leading", spacing: 16, width: w, maxHeight: "infinity" }, week(ctx, n, 1, 16), list(56)));
    const top = 61 + 16 + 64 + 16 + (xl ? 177 + 16 : 0);
    return VStack(base, VStack({ align: "leading", spacing: 16, height: top, padding: { bottom: 16 } }, head, arc(w, 64, 14, done, true), xl ? week(ctx, n, 4, 28) : null),
      list(Math.floor((room - top) / ALL)));
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => { const n = doneOf(ctx).length; return Gauge({ value: n, min: 0, max: ALL, valueLabel: n + "/" + ALL, label: "Routine", style: "circularCapacity" }); },
    rectangular: ctx => { const done = doneOf(ctx), n = done.length, next = nextOf(ctx, done);
      return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" }, Text("Routine", { font: 15, weight: "semibold", lineLimit: 1 }),
        Text(n + " sur " + ALL + " étapes", { font: 15, lineLimit: 1 }), Text(n === ALL ? "Tout est fait" : "Ensuite : " + next.full, { font: 15, lineLimit: 1, minScale: 0.6, color: "secondary" })); },
    inline: ctx => Text("Routine " + doneOf(ctx).length + " sur " + ALL),
  },
};
