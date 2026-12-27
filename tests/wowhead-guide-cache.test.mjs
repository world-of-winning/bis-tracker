import { mkdtempSync, readFileSync, rmSync, writeFileSync, existsSync } from "fs";
import { tmpdir } from "os";
import { join } from "path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fetchGuidePage } from "../scripts/wowhead-guide-cache.mjs";

const GUIDE = '<script>WH.markup.printHtml("[tabs name=bis_items][/tabs]")</script>';
const CHALLENGE = '<div id="challenge-container"></div>';

let cacheDir;
const get = (opts) =>
    fetchGuidePage("blood-dk", "deathknight", "blood", {
        pacingMs: 0,
        cacheDir,
        ...opts,
    });
const answer = (body, init) =>
    vi.stubGlobal("fetch", vi.fn(async () => new Response(body, init)));
const seed = (html, at) => {
    writeFileSync(join(cacheDir, "blood-dk.html"), html);
    writeFileSync(join(cacheDir, "index.json"), JSON.stringify({ "blood-dk": at }));
};

beforeEach(() => {
    cacheDir = mkdtempSync(join(tmpdir(), "guide-cache-"));
});
afterEach(() => {
    vi.unstubAllGlobals();
    rmSync(cacheDir, { recursive: true });
});

describe("fetchGuidePage", () => {
    it("refuses a 202 challenge and caches nothing", async () => {
        answer(CHALLENGE, {
            status: 202,
            headers: { "x-amzn-waf-action": "challenge" },
        });
        await expect(get()).rejects.toThrow(/202, WAF challenge/);
        expect(existsSync(join(cacheDir, "blood-dk.html"))).toBe(false);
    });

    it("refuses a page with no guide body even when nothing names the WAF", async () => {
        answer(CHALLENGE, { status: 200 });
        await expect(get()).rejects.toThrow(/no guide body/);
    });

    it("falls back to an expired guide, and leaves it in place", async () => {
        seed(GUIDE, 0);
        answer(CHALLENGE, { status: 202 });
        expect(await get()).toMatchObject({ html: GUIDE, from: "stale" });
        expect(readFileSync(join(cacheDir, "blood-dk.html"), "utf8")).toBe(GUIDE);
    });

    it("refetches over a challenge page already cached as fresh", async () => {
        seed(CHALLENGE, Date.now());
        answer(GUIDE, { status: 200 });
        expect(await get()).toEqual({ html: GUIDE, from: "network" });
        expect(await get()).toEqual({ html: GUIDE, from: "cache" });
    });
});
