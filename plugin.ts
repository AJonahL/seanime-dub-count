/// <reference path="./plugin.d.ts" />

function init() {
  console.log("[dub-count-badge] loaded");

  $ui.register((ctx) => {
    async function run() {
      // 1. Try finding the streaming toolbar (where "AnimeX" and "Switch to subs" live)
      const allButtons = await ctx.dom.queryAll("button");
      for (const btn of allButtons) {
        const text = (await btn.textContent()) || "";
        if (text.includes("Switch to subs")) {
          const existing = await btn.query(".dub-provider-tick");
          if (!existing) {
            await btn.append(
              `<span class="dub-provider-tick" style="color:#34d399;margin-left:6px;font-weight:700;">✓</span>`
            );
          }
          break;
        }
      }

      // 2. Check if the placeholder dub endpoint responds from Seanime's network sandbox
      try {
        const res = await fetch("https://api.mydublist.com/v1/anime/mal/1");
        console.log("[dub-count-badge] api status:", res.status);
      } catch (err) {
        console.log("[dub-count-badge] api error:", String(err));
      }
    }

    ctx.screen.onNavigate(async () => {
      await $sleep(600);
      await run();
    });

    run();
  });
}
