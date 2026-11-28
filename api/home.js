const SUPABASE_URL = "https://dhzkkpsdowpsneozkhvt.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_uLdZ-Lj2jEWMmyyFNl7W7w_oXlom5lN";
const SITE_URL = "https://walloraa.vercel.app";

const CATEGORIES = [
  "Celebrities",
  "AMOLED Dark",
  "Anime",
  "Abstract",
  "Nature",
  "Cars & Bikes",
  "Animals",
  "Architecture",
  "Minimal"
];

const FALLBACK_WALLPAPERS = [
  {
    id: "demo-1",
    title: "Chromatic Silk Waves",
    category: "Abstract",
    resolution: "8K RAW",
    image_url: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1600&q=90",
    colors: ["#7c3aed", "#ec4899", "#06b6d4"],
    downloads: 1420,
    featured: true
  }
];

function escapeHtml(str = "") {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function safeJson(obj) {
  return JSON.stringify(obj).replace(/</g, "\\u003c");
}

function buildSeoAlt(item) {
  const title = String(item.title || "Walloraa 4K").trim();
  const res = String(item.resolution || "4K UHD").trim();
  const cat = String(item.category || "4K").trim();
  const hasWp = /wallpaper/i.test(title);
  return `${title} ${res} ${cat}${hasWp ? "" : " Wallpaper"}`.replace(/\s+/g, " ").trim();
}

function renderCardHtml(item) {
  const colors = Array.isArray(item.colors) && item.colors.length
    ? item.colors
    : ["#00f0ff", "#a855f7", "#ec4899"];
  const safeId = encodeURIComponent(item.id);
  const rawId = escapeHtml(item.id);
  const alt = escapeHtml(buildSeoAlt(item));

  return `
    <article class="masonry-item group hud-card rounded-2xl overflow-hidden relative">
      <a href="/wallpaper.html?id=${safeId}" class="block relative overflow-hidden">
        <img
          src="${escapeHtml(item.image_url)}"
          alt="${alt}"
          loading="lazy"
          class="w-full h-auto object-cover block transition-transform duration-700 group-hover:scale-105"
        />
        <div class="absolute inset-0 bg-gradient-to-t from-[#05060a] via-black/20 to-transparent opacity-80 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-300"></div>

        <div class="absolute top-3 left-3 right-3 flex items-center justify-between">
          <span class="font-mono-tech px-2.5 py-1 rounded text-[10px] font-bold uppercase bg-black/70 backdrop-blur-md text-cyan-300 border border-cyan-500/30">
            ${escapeHtml(item.resolution || "4K UHD")}
          </span>
        </div>

        <div class="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-2 sm:translate-y-2 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100 transition-all duration-300">
          <div class="min-w-0">
            <span class="font-mono-tech text-[10px] uppercase text-cyan-300">${escapeHtml(item.category || "4K")}</span>
            <h3 class="font-display font-bold text-base text-white truncate">${escapeHtml(item.title || "Walloraa 4K")}</h3>
          </div>
          <button
            onclick="event.preventDefault(); event.stopPropagation(); triggerDownload('${rawId}')"
            title="Quick Download"
            class="shrink-0 w-9 h-9 rounded-full btn-cyber text-white flex items-center justify-center shadow-lg cursor-pointer"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>
          </button>
        </div>
      </a>

      <div class="px-3.5 py-2.5 flex items-center justify-between border-t border-white/[0.06] bg-black/30">
        <div class="flex items-center gap-1.5">
          ${colors.map((c) => `<span class="w-2.5 h-2.5 rounded-full border border-white/20" style="background:${escapeHtml(c)}"></span>`).join("")}
        </div>
        <span class="font-mono-tech text-[11px] text-slate-400">↓ ${(item.downloads || 0).toLocaleString()}</span>
      </div>
    </article>`;
}

export default async function handler(req, res) {
  try {
    let list = [];
    try {
      const response = await fetch(
        `${SUPABASE_URL}/rest/v1/wallpapers?select=id,title,category,resolution,image_url,colors,downloads,featured,created_at&order=created_at.desc&limit=5000`,
        {
          headers: {
            apikey: SUPABASE_ANON_KEY,
            Authorization: `Bearer ${SUPABASE_ANON_KEY}`
          }
        }
      );
      if (response.ok) {
        const rows = await response.json();
        if (Array.isArray(rows) && rows.length > 0) list = rows;
      }
    } catch (fetchErr) {
      console.error("Supabase Home Fetch Error:", fetchErr);
    }

    if (!list.length) list = FALLBACK_WALLPAPERS;

    const totalAssets = list.length;
    const totalDl = list.reduce((sum, w) => sum + (Number(w.downloads) || 0), 0);
    const formattedDl = totalDl >= 1000 ? `${(totalDl / 1000).toFixed(1)}K+` : String(totalDl);

    const feat = list.find((w) => w.featured) || list[0];
    const latest12 = list.slice(0, 12);

    const seedItems = [...latest12];
    if (feat && !seedItems.some((w) => String(w.id) === String(feat.id))) {
      seedItems.unshift(feat);
    }

    const pageTitle = "Walloraa — Free 4K & 8K Wallpapers for Mobile & Desktop";
    const pageDesc = `Explore ${totalAssets}+ free ultra-sharp 4K & 8K OLED wallpapers for mobile and desktop. Download AMOLED Dark, Celebrities, Anime, Nature, Cars, and Minimal wallpapers with zero watermarks.`;
    const ogImage = feat?.image_url || "";

    const websiteSchema = {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: "Walloraa",
      url: `${SITE_URL}/`,
      description: pageDesc,
      potentialAction: {
        "@type": "SearchAction",
        target: `${SITE_URL}/explore.html?q={search_term_string}`,
        "query-input": "required name=search_term_string"
      }
    };

    const featuredHtml = feat
      ? `
          <a href="/wallpaper.html?id=${encodeURIComponent(feat.id)}" class="group block relative rounded-2xl overflow-hidden border border-cyan-500/30 shadow-2xl aspect-[16/11] bg-black">
            <img src="${escapeHtml(feat.image_url)}" alt="${escapeHtml(buildSeoAlt(feat))}" fetchpriority="high" class="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
            <div class="absolute inset-0 bg-gradient-to-t from-[#05060a] via-black/20 to-transparent"></div>
            <div class="absolute top-3 left-3 flex gap-2">
              <span class="font-mono-tech px-2.5 py-1 rounded text-[10px] font-bold bg-cyan-500 text-black">★ SPOTLIGHT</span>
              <span class="font-mono-tech px-2.5 py-1 rounded text-[10px] bg-black/70 text-cyan-300 border border-white/10">${escapeHtml(feat.resolution || "4K UHD")}</span>
            </div>
            <div class="absolute bottom-4 left-4 right-4 flex items-end justify-between">
              <div>
                <p class="font-mono-tech text-[11px] text-cyan-300">${escapeHtml(feat.category || "4K")}</p>
                <h3 class="font-display font-bold text-xl text-white">${escapeHtml(feat.title || "Featured 4K Wallpaper")}</h3>
              </div>
              <span class="px-3.5 py-1.5 rounded-full bg-white text-black text-xs font-bold group-hover:bg-cyan-300 transition">Inspect →</span>
            </div>
          </a>`
      : "";

    const categoryPortalsHtml = CATEGORIES.map(
      (c) => `
        <a href="/explore.html?cat=${encodeURIComponent(c)}" class="hud-card rounded-xl p-3.5 text-center group">
          <p class="font-display font-bold text-sm text-white group-hover:text-cyan-300 transition">${escapeHtml(c)}</p>
          <p class="font-mono-tech text-[10px] text-slate-400 mt-0.5">EXPLORE →</p>
        </a>`
    ).join("");

    const homeGridHtml = latest12.map(renderCardHtml).join("");

    const html = `<!DOCTYPE html>
<html lang="en" class="dark">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(pageTitle)}</title>
  <meta name="description" content="${escapeHtml(pageDesc)}" />
  <link rel="canonical" href="${SITE_URL}/" />

  <!-- Open Graph / Social Preview -->
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="Walloraa 4K" />
  <meta property="og:url" content="${SITE_URL}/" />
  <meta property="og:title" content="${escapeHtml(pageTitle)}" />
  <meta property="og:description" content="${escapeHtml(pageDesc)}" />
  ${ogImage ? `<meta property="og:image" content="${escapeHtml(ogImage)}" />` : ""}

  <!-- Twitter / X Preview -->
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${escapeHtml(pageTitle)}" />
  <meta name="twitter:description" content="${escapeHtml(pageDesc)}" />
  ${ogImage ? `<meta name="twitter:image" content="${escapeHtml(ogImage)}" />` : ""}

  <script type="application/ld+json">${safeJson(websiteSchema)}</script>
  <style>html,body{background-color:#05060a;color:#f8fafc;}</style>
  <script src="https://cdn.tailwindcss.com"></script>
  <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
</head>
<body class="min-h-screen antialiased">

  <!-- HERO HUD -->
  <section class="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-6">
    <div class="hud-card rounded-3xl p-6 sm:p-10 relative overflow-hidden">
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div class="lg:col-span-7 space-y-5">
          <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-400/30 font-mono-tech text-[11px] text-cyan-300">
            <span class="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></span>
            SYSTEM ONLINE // FREE 4K &amp; 8K ARCHIVE
          </div>

          <h1 class="font-display font-bold text-4xl sm:text-5xl lg:text-[54px] leading-[1.06] tracking-tight text-white">
            Next-Gen Visuals for <br/>
            <span class="gradient-cyber">OLED &amp; 8K Displays.</span>
          </h1>

          <p class="text-slate-300/90 text-sm sm:text-base max-w-xl leading-relaxed">
            Curated ultra-sharp mobile &amp; desktop wallpapers, AMOLED dark scenes, celebrity portraits, and digital art. Zero watermarks. Free forever.
          </p>

          <!-- Quick Search Bar -->
          <form onsubmit="goSearch(event)" class="max-w-md relative">
            <input id="homeSearch" type="text" placeholder="Search AMOLED, anime, celebrities, 8K..." class="w-full bg-white/[0.05] border border-white/15 focus:border-cyan-400 rounded-full pl-5 pr-28 py-3 text-sm text-white placeholder-slate-400 focus:outline-none" />
            <button type="submit" class="btn-cyber absolute right-1.5 top-1.5 bottom-1.5 px-5 rounded-full text-xs font-bold text-white cursor-pointer">Search</button>
          </form>

          <!-- Telemetry Stats -->
          <div class="grid grid-cols-3 gap-4 pt-3 border-t border-white/10 max-w-md">
            <div>
              <p id="statTotal" class="font-display font-bold text-2xl text-white">${totalAssets}</p>
              <p class="font-mono-tech text-[10px] text-slate-400 uppercase">4K Assets</p>
            </div>
            <div>
              <p id="statDownloads" class="font-display font-bold text-2xl text-cyan-300">${escapeHtml(formattedDl)}</p>
              <p class="font-mono-tech text-[10px] text-slate-400 uppercase">Downloads</p>
            </div>
            <div>
              <p class="font-display font-bold text-2xl text-fuchsia-400">FREE</p>
              <p class="font-mono-tech text-[10px] text-slate-400 uppercase">No Watermark</p>
            </div>
          </div>
        </div>

        <!-- Featured Spotlight -->
        <div id="featuredSlot" class="lg:col-span-5">${featuredHtml}</div>
      </div>
    </div>
  </section>

  <!-- CATEGORY PORTALS -->
  <section class="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
    <div class="flex items-center justify-between mb-4">
      <h2 class="font-display font-bold text-lg text-white">Browse Sectors</h2>
      <a href="/explore.html" class="font-mono-tech text-xs text-cyan-400 hover:underline">VIEW ALL →</a>
    </div>
    <div id="categoryPortals" class="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">${categoryPortalsHtml}</div>
  </section>

  <!-- LATEST DROPS GRID (12 ITEMS FOR FAST LOAD) -->
  <main class="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-12">
    <div class="flex items-center justify-between mb-6">
      <div>
        <span class="font-mono-tech text-[10px] text-cyan-400 uppercase tracking-widest">RECENT UPLOADS</span>
        <h2 class="font-display font-bold text-2xl text-white">Latest 4K Drops</h2>
      </div>
      <div class="flex gap-2">
        <button onclick="openRandom()" class="px-4 py-2 rounded-full text-xs font-semibold bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-cyan-300 transition cursor-pointer">⚡ Random Drop</button>
        <a href="/explore.html" class="btn-cyber px-4 py-2 rounded-full text-xs font-semibold text-white">Full Catalog</a>
      </div>
    </div>

    <div id="homeGrid" class="masonry-grid">${homeGridHtml}</div>

    <div class="text-center mt-10">
      <a href="/explore.html" class="inline-flex items-center gap-2 px-7 py-3.5 rounded-full hud-card text-sm font-bold text-cyan-300 hover:text-white">
        Explore Full 4K Archive →
      </a>
    </div>
  </main>

  <script src="/app.js"></script>
  <script>
    const SERVER_HOME_ITEMS = ${safeJson(seedItems)};
    allWallpapers = [...SERVER_HOME_ITEMS];
    renderShell('home');

    function goSearch(e) {
      e.preventDefault();
      const q = document.getElementById('homeSearch').value.trim();
      window.location.href = q ? '/explore.html?q=' + encodeURIComponent(q) : '/explore.html';
    }

    function openRandom() {
      if (!allWallpapers.length) return;
      const pick = allWallpapers[Math.floor(Math.random() * allWallpapers.length)];
      window.location.href = '/wallpaper.html?id=' + encodeURIComponent(pick.id);
    }

    (async function hydrateHome() {
      const list = await loadWalloraaData();
      if (currentUser) {
        document.getElementById('homeGrid').innerHTML = list.slice(0, 12).map(createWallpaperCardHTML).join('');
      }
    })();
  </script>
</body>
</html>`;

    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.setHeader("Cache-Control", "s-maxage=300, stale-while-revalidate=600");
    return res.status(200).send(html);
  } catch (err) {
    console.error("Home SSR Error:", err);
    return res.status(500).send("Error loading homepage");
  }
}
