// b: badge/border accent, t: text color, g: gradient background
// Midnight Season 2 pool. Key order is the filter-button order (BisTracker
// reads Object.keys), so the new Midnight dungeons lead and the returning
// ones follow.
export var DUNGEONS = {
  "The Blinding Vale": { b: "#3d8ecf", t: "#7dc4ff", g: "#0f2640" },
  "Altar of Fangs": { b: "#9b4dca", t: "#c88dff", g: "#25103a" },
  "Murder Row": { b: "#4dca6b", t: "#8dffaa", g: "#0f2818" },
  "Voidscar Arena": { b: "#ca7a3d", t: "#ffb86c", g: "#3a1a0f" },
  "Kings' Rest": { b: "#caca3d", t: "#ffff7d", g: "#33330f" },
  "Den of Nalorakk": { b: "#4d6dca", t: "#8da8ff", g: "#0f1a3a" },
  "Temple of Sethraliss": { b: "#6daa6d", t: "#a0dda0", g: "#0f280f" },
  "Ruby Life Pools": { b: "#aa6d9b", t: "#dda0cc", g: "#280f22" },
};

// The raids whose loot is farmable this season, named exactly as JournalInstance
// names them. Dungeons get the hand-maintained DUNGEONS list above; raids need
// the same treatment, because the client's loot table has every raid ever shipped
// in it and nothing in the data marks which one is current — DisplaySeasonID is 0
// on 23,902 of its 23,978 rows, and JournalInstance carries no season at all.
//
// A season runs more than one, and can gain one partway through. This one opened
// with two: the Vaults of Atal'Utek hold The Venomous Abyss, and The Tidebound
// Grotto sits beneath the same waves with Nymrissa Wavecaller in it. Patch 12.1.5
// added The Unbinding of Kith'ix, a single boss. All three hand over gear at ilvl
// 334, the Myth cap in TIERS below, and both publishers name items from all three.
// Holding one name meant a whole boss's loot could never become an alt.
//
// Sporefall is the nearest thing left out, deliberately: its gear tops out at
// 298, it sits in Harandar rather than Atal'Utek, and no guide picks anything
// from it. If that changes, it belongs here.
//
// Deriving the list instead (the instance holding the highest ItemID) happens to
// name one of these today, but it assumes Blizzard never adds an item to an older
// raid, and it cannot name a second raid at all. The pipeline uses it only to
// cross-check this constant and warn on a mismatch.
//
// Season swap: update this alongside DUNGEONS, before running the pipeline.
export var CURRENT_RAIDS = [
  "The Venomous Abyss",
  "The Tidebound Grotto",
  "The Unbinding of Kith'ix",
];

// The megadelve added in 12.1.5. It is neither a dungeon nor a raid: a BiS row
// naming it means a Myth-track piece bought there with Mythical Soul Fragments.
export var LABYRINTH = "The Labyrinth of Kindo'jan";

// hidden: graded like any other track, but never offered as a target.
export var TIERS = [
  { key: "adventurer", min: 266, max: 282, color: "#8a8a8a", bonusMin: 12817, bonusMax: 12824, tooltipBonus: 12822, hidden: true },
  { key: "veteran", min: 279, max: 295, color: "#6daa6d", bonusMin: 12825, bonusMax: 12832, tooltipBonus: 12830, hidden: true },
  { key: "champion", min: 292, max: 308, color: "#4d8ecf", bonusMin: 12833, bonusMax: 12840, tooltipBonus: 12838 },
  { key: "hero", min: 305, max: 321, color: "#9b4dca", bonusMin: 12841, bonusMax: 12848, tooltipBonus: 12846 },
  { key: "myth", min: 318, max: 334, color: "#ca7a3d", bonusMin: 12849, bonusMax: 12856, tooltipBonus: 12854 },
];

// What the player says they are going to run, and the upgrade track each piece
// of that content hands over. The item level is not stated here — it is read
// off TIERS — because a track's ceiling is the honest baseline: everything
// below it is reachable with crests, everything above it needs the item
// farmed again (ADR 0005).
//
// The Mythic+ axis has two bands rather than one per key level because the
// track is all that separates them. Rewards start at +2 on Champion and the
// chest turns Hero at +6; from there to +10 and beyond the chest stays Hero.
// What +10 adds is a Myth slot in the Great Vault, and the vault verdict reads
// the top grade directly and has never consulted this.
//
// Season swap: update this alongside DUNGEONS, CURRENT_RAIDS and TIERS.
export var FARMING_DIFFICULTY = {
  mplus: [
    { key: "keys2", grade: "champion" },
    { key: "keys6", grade: "hero" },
  ],
  raid: [
    { key: "normal", grade: "champion" },
    { key: "heroic", grade: "hero" },
    { key: "mythic", grade: "myth" },
  ],
};

// Crafting caps below the Myth ceiling and answers to neither axis.
export var CRAFTED_ILVL = 331;

// Class → expected armor type mapping
export var CLASS_ARMOR = {
  warrior: "Plate", paladin: "Plate", deathknight: "Plate",
  hunter: "Mail", shaman: "Mail", evoker: "Mail",
  rogue: "Leather", monk: "Leather", druid: "Leather", demonhunter: "Leather",
  mage: "Cloth", warlock: "Cloth", priest: "Cloth",
};

// Slots that have an armor type (exclude accessories/weapons/back)
export var ARMOR_SLOTS = new Set(["head", "shoulder", "chest", "wrist", "hands", "waist", "legs", "feet"]);

// Spec → primary stat mapping (by SPEC_KEY)
// Wowhead tooltip stat markers: <!--stat4--> Str, <!--stat3--> Int, <!--stat2--> Agi
// Hybrid: <!--stat72--> Agi/Str, <!--stat73--> Str/Int, <!--stat74--> Agi/Int, <!--stat71--> Agi/Str/Int
export var SPEC_PRIMARY_STAT = {
  "blood-dk": "str", "frost-dk": "str", "unholy-dk": "str",
  "havoc-dh": "agi", "devourer-dh": "int", "veng-dh": "agi",
  "balance-druid": "int", "feral-druid": "agi", "guardian-druid": "agi", "resto-druid": "int",
  "dev-evoker": "int", "pres-evoker": "int", "aug-evoker": "int",
  "bm-hunter": "agi", "mm-hunter": "agi", "surv-hunter": "agi",
  "arcane-mage": "int", "fire-mage": "int", "frost-mage": "int",
  "brew-monk": "agi", "ww-monk": "agi", "mw-monk": "int",
  "holy-paladin": "int", "prot-paladin": "str", "ret-paladin": "str",
  "disc-priest": "int", "holy-priest": "int", "shadow-priest": "int",
  "assa-rogue": "agi", "outlaw-rogue": "agi", "sub-rogue": "agi",
  "ele-shaman": "int", "enh-shaman": "agi", "resto-shaman": "int",
  "aff-lock": "int", "demo-lock": "int", "destro-lock": "int",
  "arms-warrior": "str", "fury-warrior": "str", "prot-warrior": "str",
};

// Fetch stats from Wowhead tooltip API for unknown items
export function fetchItemStats(ids) {
  var stats = {};
  var armorTypes = {};
  var primaryStats = {};
  var promises = ids.map(function(id) {
    return fetch("https://nether.wowhead.com/tooltip/item/" + id + "?dataEnv=1&locale=0")
      .then(function(r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then(function(data) {
        var html = data.tooltip || "";
        var s = [];
        if (html.indexOf("<!--rtg32-->") >= 0) s.push("crit");
        if (html.indexOf("<!--rtg36-->") >= 0) s.push("haste");
        if (html.indexOf("<!--rtg49-->") >= 0) s.push("mastery");
        if (html.indexOf("<!--rtg40-->") >= 0) s.push("vers");
        stats[id] = s;
        // Extract armor type from tooltip HTML (e.g. <span class="q1">Plate</span>)
        var am = html.match(/<span class="q1">(Plate|Mail|Leather|Cloth)<\/span>/);
        if (am) armorTypes[id] = am[1];
        // Extract primary stat: fixed (stat4=str, stat5=int, stat3=agi) or hybrid (stat72/73/74)
        var ps = [];
        if (html.indexOf("<!--stat4-->") >= 0) ps.push("str");
        if (html.indexOf("<!--stat5-->") >= 0) ps.push("int");
        if (html.indexOf("<!--stat3-->") >= 0) ps.push("agi");
        // Hybrid primary stats (adapts to spec)
        if (html.indexOf("<!--stat72-->") >= 0) ps = ["agi", "str"];
        else if (html.indexOf("<!--stat73-->") >= 0) ps = ["agi", "int"];
        else if (html.indexOf("<!--stat74-->") >= 0) ps = ["str", "int"];
        primaryStats[id] = ps;
      })
      .catch(function() { stats[id] = null; });
  });
  return Promise.all(promises).then(function() { return { stats: stats, armorTypes: armorTypes, primaryStats: primaryStats }; });
}

export function resolveSlots(forSlot) {
  if (forSlot === "ring") return ["finger1", "finger2"];
  if (forSlot === "trinket") return ["trinket1", "trinket2"];
  if (forSlot === "weapon") return ["main_hand", "off_hand"];
  if (forSlot === "off_hand") return ["off_hand"];
  return [forSlot];
}

export var GEAR_SLOTS = [
  "head", "neck", "shoulder", "back", "chest", "wrist", "hands", "waist",
  "legs", "feet", "finger1", "finger2", "trinket1", "trinket2", "main_hand", "off_hand",
];

// The addon writes its commented item lines under '### ' headers, and every one
// of those lines has the same shape. Only two of the sections are items the
// player has any claim on: what is in their bags, and what the Great Vault is
// offering. A vendor's stock and an item someone linked in chat are neither, so
// they are dropped here rather than read as owned further down.
var SIMC_SECTIONS = {
  "gear from bags": "bag",
  "weekly reward choices": "vault",
};

export function parseSimC(text) {
  var lines = text.split("\n"), gear = {}, bag = [], vault = [], ci = {}, pend = null, sp = GEAR_SLOTS.join("|");
  // Exports predating the headers put bag items straight after the equipped
  // gear with nothing above them, so the bag is where an unlabelled line goes.
  var section = "bag";
  for (var i = 0; i < lines.length; i++) {
    var t = lines[i].trim();
    var sm = t.match(/^###\s*(.+?)\s*$/);
    if (sm) { section = SIMC_SECTIONS[sm[1].toLowerCase()] || null; pend = null; continue; }
    var cm0 = t.match(/^(paladin|warrior|mage|priest|shaman|druid|hunter|warlock|rogue|monk|deathknight|demonhunter|evoker)="(.+)"$/);
    if (cm0) { ci.className = cm0[1]; ci.name = cm0[2]; continue; }
    if (t.indexOf("level=") === 0) { ci.level = t.split("=")[1]; continue; }
    if (t.indexOf("spec=") === 0) { ci.spec = t.split("=")[1]; continue; }
    if (t.indexOf("region=") === 0) { ci.region = t.split("=")[1]; continue; }
    var cm = t.match(/^#\s+(.+?)\s*\((\d+)\)\s*$/);
    if (cm) { pend = { name: cm[1], ilvl: parseInt(cm[2], 10) }; continue; }
    var gm = t.match(new RegExp("^(" + sp + ")=([^,]*),id=(\\d+)"));
    if (gm) {
      var rn = gm[2], fb = rn ? rn.replace(/_/g, " ").replace(/\b\w/g, function(c) { return c.toUpperCase(); }) : null;
      var bMatch = t.match(/bonus_id=([0-9/]+)/);
      gear[gm[1]] = { id: parseInt(gm[3], 10), name: pend ? pend.name : (fb || "Item #" + gm[3]), ilvl: pend ? pend.ilvl : null, bonus: bMatch ? bMatch[1].replace(/\//g, ":") : null };
      pend = null; continue;
    }
    var bm = t.match(new RegExp("^#\\s*(" + sp + ")=([^,]*),id=(\\d+)"));
    if (bm) {
      var target = section === "bag" ? bag : section === "vault" ? vault : null;
      if (target) {
        var brn = bm[2], bfb = brn ? brn.replace(/_/g, " ").replace(/\b\w/g, function(c) { return c.toUpperCase(); }) : null;
        var bMatch2 = t.match(/bonus_id=([0-9/]+)/);
        target.push({ slot: bm[1], id: parseInt(bm[3], 10), name: pend ? pend.name : (bfb || "Item #" + bm[3]), ilvl: pend ? pend.ilvl : null, bonus: bMatch2 ? bMatch2[1].replace(/\//g, ":") : null });
      }
      pend = null; continue;
    }
    if (t.charAt(0) !== "#") pend = null;
  }
  var ilvls = Object.values(gear).map(function(g) { return g.ilvl || 0; }).filter(function(v) { return v > 0; });
  ci.avgIlvl = ilvls.length > 0 ? Math.round(ilvls.reduce(function(a, b) { return a + b; }, 0) / ilvls.length) : 0;
  return { ci: ci, gear: gear, bag: bag, vault: vault, cnt: Object.keys(gear).length };
}
