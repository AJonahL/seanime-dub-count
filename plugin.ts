/// <reference path="./plugin.d.ts" />

interface DubInfo {
  dubbedEpisodes: number;
  totalEpisodes: number;
}

// In-memory cache so we don't spam the API every time you scroll
const dubCache = new Map<string, DubInfo>();

function init() {
  $ui.register((ctx) => {
    // Helper: Look up dub count using MAL ID
    // (Replace the URL with whichever dub-tracker JSON/API you prefer)
    async function fetchDubCount(malId: string): Promise<DubInfo | null> {
      if (dubCache.has(malId)) return dubCache.get(malId)!;

      try {
        const res = await fetch(`https://api.mydublist.com/v1/anime/mal/${malId}`);
        if (!res.ok) return null;
        const data = await res.json();

        const info: DubInfo = {
          dubbedEpisodes: data.dubbedEpisodes ?? 0,
          totalEpisodes: data.totalEpisodes ?? 0,
        };
        dubCache.set(malId, info);
        return info;
      } catch {
        return null;
      }
    }

    // 1. Add the top-left "9/13" badge to anime cards in your library
    async function injectCardDubBadges() {
      const cards = await ctx.dom.queryAll("[data-media-card-mal-id]");

      for (const card of cards) {
        const malId = await card.getAttribute("data-media-card-mal-id");
        if (!malId) continue;

        // Skip if already injected
        const existing = await card.query(".dub-count-top-left");
        if (existing) continue;

        const info = await fetchDubCount(malId);
        if (!info || info.dubbedEpisodes <= 0) continue;

        // Create the top-left pill styled to match Seanime's dark overlay badges
        const badgeHtml = `
          <div class="dub-count-top-left" style="
            position: absolute;
            top: 8px;
            left: 8px;
            z-index: 20;
            background: rgba(15, 15, 20, 0.85);
            backdrop-filter: blur(4px);
            border: 1px solid rgba(129, 140, 248, 0.5);
            color: #e0e7ff;
            font-size: 11px;
            font-weight: 700;
            padding: 2px 7px;
            border-radius: 9999px;
            pointer-events: none;
            display: flex;
            align-items: center;
            gap: 4px;
          ">
            <span style="color: #818cf8;">DUB</span>
            <span>${info.dubbedEpisodes}/${info.totalEpisodes || "?"}</span>
          </div>
        `;

        await card.appendChild(badgeHtml);
      }
    }

    // 2. Add a green tick next to the active Online Streaming provider if it has the dub
    async function injectProviderTick(malId: string, providerEpCount: number) {
      const info = await fetchDubCount(malId);
      if (!info || info.dubbedEpisodes === 0) return;

      const providerBtn = await ctx.dom.query("[data-online-streaming-provider]");
      if (!providerBtn) return;

      const hasFullDub = providerEpCount >= info.dubbedEpisodes;
      const tickHtml = hasFullDub
        ? `<span class="dub-provider-tick" style="color: #34d399; margin-left: 6px; font-weight: bold;" title="Provider has all ${info.dubbedEpisodes} dubbed episodes">✓</span>`
        : `<span class="dub-provider-tick" style="color: #fbbf24; margin-left: 6px; font-size: 11px;" title="Provider only has ${providerEpCount}/${info.dubbedEpisodes} dubbed episodes">(${providerEpCount}/${info.dubbedEpisodes})</span>`;

      await providerBtn.appendChild(tickHtml);
    }

    // Re-run whenever you navigate to a new page/show in Seanime
    ctx.screen.onNavigate(async () => {
      await $sleep(500); // wait briefly for React cards to render
      await injectCardDubBadges();
    });

    // Initial run
    injectCardDubBadges();
  });
}
