/// <reference path="./plugin.d.ts" />

function init() {
  console.log("[dub-count-badge] loaded");

  $ui.register((ctx) => {
    console.log("[dub-count-badge] ui registered", Object.keys(ctx || {}));

    // Test browser/portal DOM directly outside #plugin-dom-container
    try {
      const doc = (globalThis as any).document;
      if (doc) {
        const btns = Array.from(doc.querySelectorAll("button")) as any[];
        const target = btns.find((b) => (b.textContent || "").includes("Switch to subs"));
        console.log("[dub-count-badge] doc buttons:", btns.length, "found:", Boolean(target));
        if (target && !target.querySelector(".dub-provider-tick")) {
          const tick = doc.createElement("span");
          tick.className = "dub-provider-tick";
          tick.textContent = " ✓";
          tick.style.color = "#34d399";
          tick.style.fontWeight = "700";
          target.appendChild(tick);
        }
      } else {
        console.log("[dub-count-badge] no global document");
      }
    } catch (e) {
      console.log("[dub-count-badge] doc error:", String(e));
    }
  });
}
