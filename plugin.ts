function init() {
  console.log("[dub-count-badge] loaded");

  try {
    const doc = globalThis.document;
    if (!doc) {
      console.log("[dub-count-badge] no document");
      return;
    }

    const buttons = Array.from(doc.querySelectorAll("button"));
    const target = buttons.find((b) => (b.textContent || "").includes("Switch to subs"));
    console.log("[dub-count-badge] found button:", Boolean(target));

    if (target && !target.querySelector(".dub-provider-tick")) {
      const tick = doc.createElement("span");
      tick.className = "dub-provider-tick";
      tick.textContent = " ✓";
      tick.style.color = "#34d399";
      tick.style.fontWeight = "700";
      target.appendChild(tick);
    }
  } catch (err) {
    console.log("[dub-count-badge] error:", String(err));
  }
}
