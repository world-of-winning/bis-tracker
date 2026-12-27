/**
 * Fetching and caching Wowhead BiS guide pages.
 *
 * The parser is in ./wowhead-guide.mjs and knows nothing about the network.
 * This is the other half: the request Wowhead's edge will accept, and a cache
 * of pages as they arrived.
 *
 * Requests go out with Node's own default headers. Wowhead's edge answers a
 * request dressed as Chrome with an AWS WAF challenge: a 202 carrying a
 * script and no guide. robots.txt permits /guide/ to * and sets no crawl
 * delay; requests are paced regardless. See ADR 0006.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "fs";
import { dirname, resolve } from "path";
import { fileURLToPath } from "url";
import { guideMarkup } from "./wowhead-guide.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const CACHE_DIR = resolve(__dirname, ".wowhead-guide-cache");
const DAY_MS = 24 * 60 * 60 * 1000;

export const GUIDE_MAX_AGE_DAYS = 14;

// The class slug is the SimC class with a hyphen at the word boundary; the
// spec slug is the SimC spec verbatim, with one exception. Checked against
// all forty specs, every one a 200.
const SPEC_SLUG_FIXES = { beastmastery: "beast-mastery" };
const CLASS_SLUG_FIXES = {
    deathknight: "death-knight",
    demonhunter: "demon-hunter",
};

export function guideUrl(simcClass, simcSpec) {
    const cls = CLASS_SLUG_FIXES[simcClass] ?? simcClass;
    const spec = SPEC_SLUG_FIXES[simcSpec] ?? simcSpec;
    return `https://www.wowhead.com/guide/classes/${cls}/${spec}/bis-gear`;
}

function readIndex(indexFile) {
    if (!existsSync(indexFile)) return {};
    try {
        return JSON.parse(readFileSync(indexFile, "utf8"));
    } catch {
        return {};
    }
}

const delay = (ms) => new Promise((r) => setTimeout(r, ms));

/**
 * The guide page for one spec, from cache when it is young enough.
 *
 * A page that cannot be refetched is used stale and reported, the way the
 * page cache in generate-priority-stats already behaves: an old page beats no
 * page, and the caller is told which it got.
 *
 * Only a page with a guide body in it counts, on the way in and on the way
 * out: a challenge page is a success by status code, and once cached it would
 * stand in for the guide until it expired.
 */
export async function fetchGuidePage(
    key,
    simcClass,
    simcSpec,
    {
        maxAgeDays = GUIDE_MAX_AGE_DAYS,
        pacingMs = 4000,
        cacheDir = CACHE_DIR,
    } = {},
) {
    if (!existsSync(cacheDir)) mkdirSync(cacheDir, { recursive: true });
    const file = resolve(cacheDir, `${key}.html`);
    const indexFile = resolve(cacheDir, "index.json");
    const index = readIndex(indexFile);
    const stored = existsSync(file) ? readFileSync(file, "utf8") : null;
    const cached = stored && guideMarkup(stored) ? stored : null;
    const age = index[key] ? Date.now() - index[key] : Infinity;
    if (cached && age <= maxAgeDays * DAY_MS) {
        return { html: cached, from: "cache" };
    }

    const url = guideUrl(simcClass, simcSpec);
    try {
        await delay(pacingMs);
        const res = await fetch(url);
        const waf = res.headers.get("x-amzn-waf-action");
        if (waf) throw new Error(`HTTP ${res.status}, WAF ${waf} for ${url}`);
        if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
        const html = await res.text();
        if (!guideMarkup(html))
            throw new Error(`HTTP ${res.status} with no guide body for ${url}`);
        writeFileSync(file, html, "utf8");
        index[key] = Date.now();
        writeFileSync(indexFile, JSON.stringify(index), "utf8");
        return { html, from: "network" };
    } catch (err) {
        if (cached) return { html: cached, from: "stale", error: err.message };
        throw err;
    }
}
