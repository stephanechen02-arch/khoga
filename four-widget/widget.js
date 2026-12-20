// Ce soir : une recette guidée au four air fryer, une par jour, avec l'étape en cours. D'abord 3 plats avec le stock du frigo et du placard.
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const P = (light, dark) => ({ light, dark });
const INK = P("#2A1E17", "#FFF4E8"), GRAY = P("#2A1E17B8", "#FFF4E8B8"), ACC = P("#B54708", "#FF9A52"), WELL = P("#E8BE98", "#4A3D34"), TRACK = P("#2A1E1726", "#FFF4E829");
const GROUND = P("#FFF1E6", "#241E1A");
const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: INK, lineLimit: 1, ...o });
const second = (s, font = 13, o = {}) => t(s, font, "regular", { color: GRAY, ...o });
const root = { containerBackground: { linear: [GROUND, GROUND] }, tint: ACC, color: INK, design: "rounded", lineGap: 2, padding: 4, ...FULL };
const LEFT = { textAlign: "leading", maxWidth: "infinity", frameAlign: "leading" };
const DAY = 86400000;
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });
const dayIndex = (now, zone) => { const p = {}; for (const { type, value } of new Intl.DateTimeFormat("en-US", { timeZone: zone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(new Date(now))) p[type] = +value; return Math.floor(Date.UTC(p.year, p.month - 1, p.day) / DAY); };
const ANCHOR = Date.UTC(2026, 11, 20) / DAY;   // le 20 décembre 2026 montre la 1re recette du stock, puis une de plus chaque jour

const R = [
  // Le stock : poulet découpé (boîte de 500 ml), 1 oignon, 1 carotte, ail, 2 paquets d'udon, 6 nouilles instantanées. Le poulet est cuit jusqu'au cœur.
  { nom: "Yaki udon au poulet", vs: "wok à emporter", min: 20, deg: 200, ing: ["1\u00a0udon", "1/3\u00a0poulet", "1/2\u00a0carotte", "1/4\u00a0oignon, ail", "1/2\u00a0sachet épices"], et: [
    "Carotte en bâtonnets, oignon émincé, ail haché, huile.", "Poulet et légumes, 200\u00a0°C, 12\u00a0min : plus de rose au centre.", "Udon dans l'eau bouillante, le temps du paquet. Égoutte.", "Mélange avec 1/2\u00a0sachet d'épices et un filet d'eau."] },
  { nom: "Ramen poulet-carotte", vs: "ramen livré", min: 15, deg: 200, ing: ["1\u00a0nouilles instantanées", "1/3\u00a0poulet", "1/2\u00a0carotte", "1/4\u00a0oignon, ail"], et: [
    "Poulet, ail, huile. 200\u00a0°C, 10\u00a0min : plus de rose au centre.", "Pendant ce temps : 50\u00a0cl d'eau, carotte râpée, oignon.", "À ébullition, nouilles 3\u00a0min. 1/2\u00a0sachet : moins salé.", "Verse dans un bol, le poulet doré par-dessus."] },
  { nom: "Udon oignon croustillant", vs: "Uber Eats", min: 20, deg: 190, ing: ["1\u00a0udon", "Fin du poulet", "1/2\u00a0oignon", "Ail", "1/2\u00a0sachet épices"], et: [
    "Oignon en fines lamelles, huile. 190\u00a0°C, 8\u00a0min.", "Poulet et ail, 10\u00a0min de plus : plus de rose au centre.", "Udon dans l'eau bouillante, le temps du paquet. Égoutte.", "Mélange avec 1/2\u00a0sachet, l'oignon croustillant dessus."] },
  { nom: "Nuggets maison", vs: "McDo", min: 20, deg: 200, ing: ["1\u00a0blanc de poulet", "1\u00a0œuf", "2\u00a0poignées de cornflakes", "Paprika, sel"], et: [
    "Poulet en cubes de 3\u00a0cm. Bats l'œuf, sel, paprika.", "Trempe dans l'œuf, puis roule dans les cornflakes.", "Un filet d'huile. 200\u00a0°C, 10\u00a0min, sans superposer.", "Retourne, 3 à 5\u00a0min : plus de rose au centre."] },
  { nom: "Burger-frites maison", vs: "Burger King", min: 30, deg: 200, ing: ["1\u00a0steak haché 5\u00a0%", "1\u00a0pain burger", "1\u00a0pomme de terre", "Salade, tomate", "Huile"], et: [
    "Pomme de terre en frites, rincée, séchée, huilée.", "200\u00a0°C, 18\u00a0min. Secoue le panier à mi-cuisson.", "Steak les 8\u00a0dernières\u00a0min, retourné à mi-temps.", "Pain toasté 1\u00a0min, salade, tomate, steak."] },
  { nom: "Saumon et brocoli", vs: "sushis livrés", min: 25, deg: 200, ing: ["1\u00a0pavé de saumon", "1/2\u00a0brocoli", "60\u00a0g de riz", "1\u00a0citron", "Huile"], et: [
    "Riz à la casserole, 10 à 12\u00a0min dans l'eau salée.", "Brocoli en fleurettes, huile, sel. 200\u00a0°C, 6\u00a0min.", "Ajoute le saumon, sel, citron. 8 à 10\u00a0min de plus.", "Le saumon s'effeuille à la fourchette : prêt."] },
  { nom: "Pizza pita", vs: "Domino's", min: 12, deg: 190, ing: ["1\u00a0pain pita", "Sauce tomate", "1/2\u00a0mozzarella", "Jambon, champignons", "Origan"], et: [
    "Étale la sauce tomate sur le pain pita.", "Jambon, champignons émincés, mozzarella déchirée.", "190\u00a0°C, 6 à 8\u00a0min : le fromage gratine.", "Origan, 1\u00a0min de repos, puis coupe."] },
  { nom: "Tofu croustillant", vs: "wok à emporter", min: 25, deg: 200, ing: ["200\u00a0g de tofu ferme", "Maïzena", "Sauce soja", "1\u00a0poivron", "60\u00a0g de riz"], et: [
    "Lance le riz. Tofu pressé, coupé en cubes.", "Tofu et soja, puis maïzena. Poivron en lanières.", "200\u00a0°C, 15\u00a0min ensemble. Secoue à mi-cuisson.", "Sers sur le riz avec un trait de soja."] },
  { nom: "Bowl pois chiches", vs: "kebab", min: 20, deg: 200, ing: ["1\u00a0boîte de pois chiches", "Cumin, paprika", "1\u00a0yaourt", "1/2\u00a0concombre", "1\u00a0pita"], et: [
    "Pois chiches rincés, séchés. Huile, cumin, paprika.", "200\u00a0°C, 15\u00a0min, secoue 2\u00a0fois : ils croustillent.", "Sauce : yaourt, concombre râpé, sel.", "Pita 1\u00a0min au four, garnis et mange."] },
  { nom: "Boulettes de bœuf", vs: "tacos", min: 25, deg: 190, ing: ["150\u00a0g de bœuf haché", "Chapelure", "1/2\u00a0oignon, ail", "150\u00a0g de haricots verts"], et: [
    "Bœuf, chapelure, oignon, ail, sel : 8\u00a0boulettes.", "Haricots verts avec un filet d'huile et du sel.", "190\u00a0°C, 12\u00a0min tout ensemble. Secoue à mi-cuisson.", "Plus de rose au centre : c'est prêt."] },
  { nom: "Crevettes à l'ail", vs: "poké livré", min: 15, deg: 200, ing: ["150\u00a0g de crevettes", "2\u00a0gousses d'ail", "1\u00a0citron", "80\u00a0g de nouilles", "1\u00a0courgette"], et: [
    "Lance les nouilles. Courgette en rondelles, huile.", "Crevettes, ail écrasé, huile, zeste de citron.", "200\u00a0°C : courgette 5\u00a0min, puis crevettes 6\u00a0min.", "Crevettes roses : mélange aux nouilles, citron."] },
  { nom: "Frittata légumes", vs: "sandwich", min: 20, deg: 170, ing: ["3\u00a0œufs", "1/2\u00a0poivron", "1\u00a0poignée d'épinards", "50\u00a0g de feta", "Sel, poivre"], et: [
    "Huile un petit moule qui entre dans le four.", "Œufs battus, sel, poivre, poivron, épinards, feta.", "Verse dans le moule. 170\u00a0°C, 12 à 15\u00a0min.", "Le centre ne tremble plus : démoule tiède."] },
  { nom: "Poulet rôti légumes", vs: "poulet frit", min: 30, deg: 200, ing: ["2\u00a0hauts de cuisse", "1\u00a0courgette", "1\u00a0oignon rouge", "1\u00a0poivron", "Herbes"], et: [
    "Légumes en gros morceaux, huile, sel, herbes.", "Poulet peau dessus, herbes. 200\u00a0°C, 12\u00a0min.", "Ajoute les légumes autour, 12 à 15\u00a0min de plus.", "Peau dorée, jus clair quand tu piques : prêt."] },
];

const pick = ctx => { const s = ctx.state, i = (((dayIndex(ctx.now, ctx.timeZone) - ANCHOR + s.decal) % R.length) + R.length) % R.length; return { i, r: R[i], k: s.cle === i ? Math.min(s.etape, 3) : 0 }; };
const ring = (k, n, r, z) => ZStack({ width: z, height: z },
  Circle({ stroke: TRACK, lineWidth: 7, padding: 4 }), Circle({ stroke: ACC, lineWidth: 7, trim: [0, (k + 1) / n], rotation: -90, lineCap: "round", padding: 4 }),
  VStack({ spacing: 0 }, t(r.min, 28, "bold", { accentable: true }), second("min", 15)));
const btn = (action, label, o = {}) => Button({ action, style: "plain", ...o }, label);
const head = () => HStack({ height: 32, ...LEFT }, second("Ce soir", 15, LEFT), btn("other", Icon("arrows-clockwise", { font: 17, color: ACC, label: "Autre idée", width: 32, height: 32, frameAlign: "trailing" })));

widget = {
  layout: 2,
  initialState: { decal: 0, etape: 0, cle: -1 }, refreshMinutes: 720,
  actions: {
    async other(ctx) { ctx.state.decal += 1; ctx.state.etape = 0; ctx.state.cle = -1; },
    async next(ctx) { const { i, k } = pick(ctx); ctx.state.cle = i; ctx.state.etape = Math.min(3, k + 1); },
    async prev(ctx) { const { i, k } = pick(ctx); ctx.state.cle = i; ctx.state.etape = Math.max(0, k - 1); },
  },
  leftOut: { small: ["next", "prev"], medium: ["next", "prev"] },
  timeline(ctx) { return midnights(ctx.now); },
  render(ctx) {
    const f = ctx.family, { r, k } = pick(ctx), n = r.et.length, base = { ...root, spacing: 0, align: "leading", padding: { horizontal: 4 } };
    if (f === "small") return VStack({ ...base, spacing: 4 }, second("Ce soir", 13, LEFT),
      t(r.nom, 15, "semibold", { lineLimit: 2, ...LEFT }), t(r.min + "\u00a0min · " + r.deg + "\u00a0°C", 13, "bold", { color: ACC, ...LEFT }), Spacer(),
      btn("other", t("Autre idée", 15, "semibold", { color: ACC }), { maxWidth: "infinity", height: 32, background: WELL, cornerRadius: 16 }));
    const top = HStack({ spacing: 14, ...LEFT }, ring(k, n, r, 80),
      VStack({ align: "leading", spacing: 8, ...LEFT }, t(r.nom, 20, "semibold", { minScale: 0.8, ...LEFT }), t(r.deg + " °C · " + r.ing.length + " ingrédients", 15, "semibold", { color: ACC, ...LEFT }), second("Au lieu de : " + r.vs, 15, LEFT)));
    if (f === "medium") return VStack({ ...base, spacing: 4 }, head(), top, Spacer());
    const ingr = VStack({ align: "leading", spacing: 6, ...LEFT }, second("Ingrédients", 13, LEFT), t(r.ing.join(" · "), 13, "regular", { lineLimit: 2, ...LEFT }));
    const step = HStack({ spacing: 8, height: 40 }, btn("prev", Icon("caret-left", { font: 17, color: INK, label: "Étape précédente" }), { width: 40, height: 40, background: WELL, cornerRadius: 20, hidden: k === 0 }),
      k < n - 1 ? btn("next", t("Étape suivante", 15, "semibold", { color: GROUND }), { maxWidth: "infinity", height: 40, background: ACC, cornerRadius: 20 })
        : btn("other", t("Bon appétit · autre idée", 15, "semibold"), { maxWidth: "infinity", height: 40, background: WELL, cornerRadius: 20 }));
    if (f === "large") return VStack({ ...base, spacing: 6 }, head(), top, ingr,
      VStack({ align: "leading", spacing: 4, height: 76, ...LEFT }, t("Étape " + (k + 1) + " / " + n, 13, "bold", { color: ACC, ...LEFT }), t(r.et[k], 15, "medium", { lineLimit: 3, ...LEFT }), Spacer()), Spacer(), step);
    const row = (s, j) => HStack({ spacing: 10, align: "top", ...LEFT }, ZStack({ width: 24, height: 24 }, Circle({ fill: j === k ? ACC : WELL }), t(j + 1, 13, "bold", { color: j === k ? GROUND : INK })),
      t(s, 15, j === k ? "semibold" : "regular", { lineLimit: 2, color: j < k ? GRAY : INK, ...LEFT }));
    return VStack({ ...base, spacing: 12 }, head(), top, ingr, VStack({ align: "leading", spacing: 12, ...LEFT }, ...r.et.map(row)), Spacer(), step);
  },
  extraWide: ctx => widget.render({ ...ctx, family: "large" }),
  lockScreen: {
    circular: ctx => { const { r } = pick(ctx); return VStack({ spacing: 0 }, Icon("cooking-pot", { font: 17 }), Text(r.min + "'", { font: 20, weight: "bold", lineLimit: 1 })); },
    rectangular: ctx => { const { r } = pick(ctx); return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" }, Text("Ce soir", { font: 15, weight: "semibold", lineLimit: 1 }),
      Text(r.nom, { font: 15, lineLimit: 1, minScale: 0.6 }), Text(r.min + "\u00a0min · " + r.deg + "\u00a0°C", { font: 15, color: "secondary", lineLimit: 1 })); },
    inline: ctx => { const { r } = pick(ctx); return Text(r.nom, { lineLimit: 1, minScale: 0.7 }); },
  },
};
