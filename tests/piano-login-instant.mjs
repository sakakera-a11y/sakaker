import { chromium } from "playwright";

const browser = await chromium.launch({ headless: true, channel: "chrome" });
const results = [];
try {
  for (const [width,height] of [[390,844],[1366,768]]) {
    const page = await browser.newPage({ viewport: { width, height } });
    await page.addInitScript(() => {
      window.__sakFakeSynthStarts = 0;
      window.__sakNativePlayCalls = 0;
      window.__sakNativePlaySources = [];
      class FakeParam {
        setValueAtTime() {}
        exponentialRampToValueAtTime() {}
        cancelScheduledValues() {}
        setTargetAtTime() {}
      }
      class FakeNode {
        connect() { return this; }
      }
      class FakeOscillator extends FakeNode {
        constructor() {
          super();
          this.frequency = new FakeParam();
          this.detune = new FakeParam();
          this.type = "sine";
        }
        start() { window.__sakFakeSynthStarts++; }
        stop() {}
      }
      class FakeGain extends FakeNode {
        constructor() {
          super();
          this.gain = new FakeParam();
        }
      }
      class FakeFilter extends FakeNode {
        constructor() {
          super();
          this.frequency = new FakeParam();
          this.type = "lowpass";
        }
      }
      class FakeAudioContext {
        constructor() {
          this.state = "running";
          this.currentTime = 0;
          this.destination = new FakeNode();
        }
        resume() {
          this.state = "running";
          return Promise.resolve();
        }
        createOscillator() { return new FakeOscillator(); }
        createGain() { return new FakeGain(); }
        createBiquadFilter() { return new FakeFilter(); }
      }
      Object.defineProperty(window, "AudioContext", { configurable: true, value: FakeAudioContext });
      Object.defineProperty(window, "webkitAudioContext", { configurable: true, value: FakeAudioContext });
      HTMLMediaElement.prototype.play = function () {
        window.__sakNativePlayCalls++;
        window.__sakNativePlaySources.push(this.currentSrc || this.src || "");
        return Promise.resolve();
      };
      HTMLMediaElement.prototype.pause = function () {};
    });
    await page.route("**/*", route => {
      const url = route.request().url();
      if (url.startsWith("http://127.0.0.1:9001/")) route.continue();
      else route.abort();
    });
    const response = await page.goto("http://127.0.0.1:9001/index.html", {
      waitUntil: "domcontentloaded",
      timeout: 60000
    });
    await page.waitForFunction(
      () => window.__sakPianoLoginInstantV3 === true && window.__sakPianoBackgroundKeyboardV2 === true,
      null,
      { timeout: 30000 }
    );
    await page.waitForFunction(
      () => Number(window.__sakPianoLoginPrimeRequested || 0) > 0,
      null,
      { timeout: 5000 }
    );
    await page.evaluate(() => {
      document.body.classList.add("locked");
      if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    });
    const before = await page.evaluate(() => ({
      synth: window.__sakFakeSynthStarts,
      native: window.__sakNativePlayCalls,
      panel: !!document.getElementById("emPanel"),
      locked: document.body.classList.contains("locked"),
      prime: window.__sakPianoLoginPrimeRequested
    }));
    await page.keyboard.down("1");
    await page.waitForTimeout(30);
    const during = await page.evaluate(() => ({
      synth: window.__sakFakeSynthStarts,
      native: window.__sakNativePlayCalls,
      panel: !!document.getElementById("emPanel"),
      locked: document.body.classList.contains("locked"),
      tones: window.__sakPianoInstantToneCount || 0,
      sources: [...window.__sakNativePlaySources]
    }));
    await page.keyboard.up("1");
    if (!before.locked || !during.locked) throw new Error(`Login state changed at ${width}x${height}`);
    if (before.panel || during.panel) throw new Error(`Piano window opened on login at ${width}x${height}`);
    if (during.synth <= before.synth || during.tones < 1) {
      throw new Error(`First login note was not synthesized instantly at ${width}x${height}`);
    }
    if (during.native !== before.native) {
      console.log(`Other media calls during ${width}x${height}: ${JSON.stringify(during.sources || [])}`);
    }
    results.push({
      viewport: `${width}x${height}`,
      httpStatus: response?.status() || null,
      before,
      during
    });
    await page.close();
  }
} finally {
  await browser.close();
}
console.log(JSON.stringify({ passed: true, results }, null, 2));
