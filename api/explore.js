const SUPABASE_URL = "https://dhzkkpsdowpsneozkhvt.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_uLdZ-Lj2jEWMmyyFNl7W7w_oXlom5lN";
const SITE_URL = "https://walloraa.vercel.app";

const CATEGORIES = [
  "All",
  "Celebrities",
  "Abstract",
  "Nature",
  "Cars & Bikes",
  "Anime",
  "Animals",
  "Architecture",
  "Minimal",
  "AMOLED Dark"
];

const CATEGORY_DESCRIPTIONS = {
  All: "Browse the complete Walloraa 4K & 8K wallpaper archive across mobile and desktop displays. Filter by resolution, sort by trending downloads, or search by theme with zero watermarks.",
  Celebrities: "Curated high-definition portraits and 4K mobile wallpapers featuring popular actresses and models. Formatted for crisp vertical lockscreens and home screens without compression clutter.",
  "AMOLED Dark": "Deep pitch-black and high-contrast AMOLED wallpapers engineered for OLED and AMOLED smartphone screens to look sharp and save battery.",
  Anime: "Vibrant anime scenes, neon cityscapes, and high-resolution artwork tailored for 4K mobile lockscreens and widescreen monitors.",
  Abstract: "Bold gradients, 3D renders, silk waves, and modern digital compositions in 4K UHD and 8K RAW quality.",
  Nature: "Scenic landscapes, night skies, auroras, and natural horizons in high-clarity 4K resolution for phone and desktop backgrounds.",
  "Cars & Bikes": "Supercars, sport bikes, studio automotive shots, and night street builds in ultra-sharp 4K detail.",
  Animals: "Wildlife photography and expressive animal portraits captured with high clarity for mobile and desktop screens.",
  Architecture: "Modern buildings, geometric facades, urban skylines, and interior geometry in crisp high-definition quality.",
  Minimal: "Clean, clutter-free minimal wallpapers with balanced negative space for distraction-free home and lockscreens."
};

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
    const reqUrl = new URL(req.url, SITE_URL);
    const rawCat = req.query?.cat ?? reqUrl.searchParams.get("cat") ?? "All";
    const sort = req.query?.sort ?? reqUrl.searchParams.get("sort") ?? "newest";
    const q = (req.query?.q ?? reqUrl.searchParams.get("q") ?? "").trim();

    const matchedCat = CATEGORIES.find((c) => c.toLowerCase() === String(rawCat).toLowerCase());
    const activeCat = matchedCat || "All";
    const qLower = q.toLowerCase();

    let allItems = [];
    try {
      const response = await fetch(
        `${SUPABASE_URL}/rest/v1/wallpapers?select=id,title,category,resolution,image_url,colors,tags,downloads,created_at&order=created_at.desc&limit=5000`,
        {
          headers: {
            apikey: SUPABASE_ANON_KEY,
            Authorization: `Bearer ${SUPABASE_ANON_KEY}`
          }
        }
      );
      if (response.ok) {
        const rows = await response.json();
        if (Array.isArray(rows)) allItems = rows;
      }
    } catch (fetchErr) {
      console.error("Supabase Explore Fetch Error:", fetchErr);
    }

    let filtered = allItems.filter((item) => {
      const matchCat = activeCat === "All" || item.category === activeCat;
      const tags = Array.isArray(item.tags) ? item.tags : [];
      const matchQ =
        !qLower ||
        String(item.title || "").toLowerCase().includes(qLower) ||
        String(item.category || "").toLowerCase().includes(qLower) ||
        tags.some((t) => String(t).toLowerCase().includes(qLower));
      return matchCat && matchQ;
    });

    if (sort === "popular") {
      filtered = [...filtered].sort((a, b) => (b.downloads || 0) - (a.downloads || 0));
    }

    const initialSlice = filtered.slice(0, 16);

    const headingText =
      sort === "popular"
        ? "Trending 4K Wallpapers"
        : activeCat === "All"
          ? "Explore 4K Gallery"
          : `${activeCat} 4K Wallpapers`;

    const archiveTagText =
      sort === "popular"
        ? "ARCHIVE // TRENDING DOWNLOADS"
        : activeCat === "All"
          ? "ARCHIVE // ALL SECTORS"
          : `ARCHIVE // ${activeCat.toUpperCase()}`;

    const pageTitle = q
      ? `Search "${q}" 4K Wallpapers | Walloraa`
      : sort === "popular"
        ? "Trending 4K Wallpapers — Most Downloaded | Walloraa"
        : activeCat === "All"
          ? "Explore 4K Wallpapers — All Categories | Walloraa"
          : `${activeCat} 4K Wallpapers Free Download | Walloraa`;

    const metaDesc =
      CATEGORY_DESCRIPTIONS[activeCat] || CATEGORY_DESCRIPTIONS.All;

    const canonicalUrl =
      sort === "popular"
        ? `${SITE_URL}/explore.html?sort=popular`
        : activeCat !== "All"
          ? `${SITE_URL}/explore.html?cat=${encodeURIComponent(activeCat)}`
          : `${SITE_URL}/explore.html`;

    const ogImage = initialSlice[0]?.image_url || "";

    const pillsHtml = CATEGORIES.map((cat) => {
      const isActive = cat === activeCat;
      const cls = isActive
        ? "btn-cyber text-white shadow-md"
        : "bg-white/[0.05] text-slate-300 hover:text-white border border-white/10";
      return `<button onclick="selectCat('${escapeHtml(cat)}')" class="px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition cursor-pointer ${cls}">${escapeHtml(cat)}</button>`;
    }).join("");

    const gridHtml = initialSlice.length
      ? initialSlice.map(renderCardHtml).join("")
      : `<div class="col-span-full hud-card rounded-2xl p-12 text-center text-slate-400">No wallpapers matched your filter criteria.</div>`;

    const resultText = `SHOWING ${initialSlice.length} OF ${filtered.length} WALLPAPERS`;
    const showLoadMore = filtered.length > 16;

    const html = `<!DOCTYPE html>
<html lang="en" class="dark">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(pageTitle)}</title>
  <meta name="description" content="${escapeHtml(metaDesc)}" />
  <link rel="canonical" href="${escapeHtml(canonicalUrl)}" />
  ${q ? `<meta name="robots" content="noindex, follow" />` : ""}

  <!-- Open Graph / Social Preview -->
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="Walloraa 4K" />
  <meta property="og:url" content="${escapeHtml(canonicalUrl)}" />
  <meta property="og:title" content="${escapeHtml(pageTitle)}" />
  <meta property="og:description" content="${escapeHtml(metaDesc)}" />
  ${ogImage ? `<meta property="og:image" content="${escapeHtml(ogImage)}" />` : ""}

  <!-- Twitter / X Preview -->
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${escapeHtml(pageTitle)}" />
  <meta name="twitter:description" content="${escapeHtml(metaDesc)}" />
  ${ogImage ? `<meta name="twitter:image" content="${escapeHtml(ogImage)}" />` : ""}

  <style>html,body{background-color:#05060a;color:#f8fafc;}</style>
  <script src="https://cdn.tailwindcss.com"></script>
  <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
</head>
<body class="min-h-screen antialiased">

  <section class="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-4">
    <div class="hud-card rounded-3xl p-6 sm:p-8">
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span id="archiveTag" class="font-mono-tech text-[11px] text-cyan-400 uppercase tracking-widest">${escapeHtml(archiveTagText)}</span>
          <h1 id="pageHeading" class="font-display font-bold text-3xl sm:text-4xl text-white mt-1">${escapeHtml(headingText)}</h1>
          <p id="categoryBioText" class="text-slate-300/85 text-xs sm:text-sm max-w-2xl mt-2 leading-relaxed">${escapeHtml(metaDesc)}</p>
        </div>

        <!-- Search & Filters -->
        <div class="flex flex-wrap items-center gap-2.5 shrink-0">
          <input id="searchBox" type="text" value="${escapeHtml(q)}" placeholder="Filter by keyword..." oninput="applyFilters()" class="bg-white/[0.05] border border-white/15 focus:border-cyan-400 rounded-full px-4 py-2 text-xs sm:text-sm text-white placeholder-slate-400 focus:outline-none w-52 sm:w-64" />

          <select id="resFilter" onchange="applyFilters()" class="bg-[#0c0e18] border border-white/15 rounded-full px-3.5 py-2 text-xs text-slate-200 focus:outline-none cursor-pointer">
            <option value="All">All Resolutions</option>
            <option value="4K UHD">4K UHD</option>
            <option value="8K RAW">8K RAW</option>
            <option value="Mobile 4K">Mobile 4K</option>
            <option value="5K Retina">5K Retina</option>
          </select>

          <select id="sortFilter" onchange="applyFilters()" class="bg-[#0c0e18] border border-white/15 rounded-full px-3.5 py-2 text-xs text-slate-200 focus:outline-none cursor-pointer">
            <option value="newest"${sort !== "popular" ? " selected" : ""}>Newest First</option>
            <option value="popular"${sort === "popular" ? " selected" : ""}>Trending (Downloads)</option>
          </select>
        </div>
      </div>

      <!-- Category Pills -->
      <div id="catPills" class="flex items-center gap-2 overflow-x-auto no-scrollbar pt-5 mt-5 border-t border-white/10">${pillsHtml}</div>
    </div>
  </section>

  <!-- Gallery Results -->
  <main class="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-16">
    <p id="resultCount" class="font-mono-tech text-xs text-slate-400 mb-5">${escapeHtml(resultText)}</p>
    <div id="exploreGrid" class="masonry-grid">${gridHtml}</div>

    <div id="loadMoreWrap" class="${showLoadMore ? "" : "hidden "}text-center mt-10">
      <button onclick="loadMoreItems()" class="btn-cyber px-7 py-3 rounded-full text-xs sm:text-sm font-bold text-white shadow-lg cursor-pointer">
        Load More Wallpapers
      </button>
    </div>
  </main>

  <script src="/app.js"></script>
  <script>
    const CATEGORY_BIOS = ${safeJson(CATEGORY_DESCRIPTIONS)};
    const params = new URLSearchParams(window.location.search);
    let activeCat = ${safeJson(activeCat)};
    const initialSort = params.get('sort') || ${safeJson(sort)};

    renderShell(initialSort === 'popular' ? 'trending' : 'explore');

    let filteredList = [];
    let visibleCount = 16;

    function renderPills() {
      document.getElementById('catPills').innerHTML = CATEGORIES.map(cat => \`
        <button onclick="selectCat('\${cat}')" class="px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition cursor-pointer \${
          cat === activeCat
            ? 'btn-cyber text-white shadow-md'
            : 'bg-white/[0.05] text-slate-300 hover:text-white border border-white/10'
        }">\${cat}</button>
      \`).join('');
    }

    function selectCat(cat) {
      activeCat = cat;
      visibleCount = 16;
      renderPills();
      applyFilters();
    }

    function applyFilters() {
      const q = document.getElementById('searchBox').value.trim().toLowerCase();
      const res = document.getElementById('resFilter').value;
      const sort = document.getElementById('sortFilter').value;

      document.getElementById('pageHeading').textContent =
        sort === 'popular' ? 'Trending 4K Wallpapers' : (activeCat === 'All' ? 'Explore 4K Gallery' : \`\${activeCat} 4K Wallpapers\`);
      document.getElementById('categoryBioText').textContent =
        CATEGORY_BIOS[activeCat] || CATEGORY_BIOS.All;

      filteredList = allWallpapers.filter(item => {
        const matchCat = activeCat === 'All' || item.category === activeCat;
        const matchRes = res === 'All' || (item.resolution || '4K UHD') === res;
        const tags = Array.isArray(item.tags) ? item.tags : [];
        const matchQ = !q || item.title.toLowerCase().includes(q) || item.category.toLowerCase().includes(q) || tags.some(t => t.toLowerCase().includes(q));
        return matchCat && matchRes && matchQ;
      });

      if (sort === 'popular') {
        filteredList = [...filteredList].sort((a, b) => (b.downloads || 0) - (a.downloads || 0));
      }

      renderSlice();
    }

    function renderSlice() {
      const slice = filteredList.slice(0, visibleCount);
      document.getElementById('resultCount').textContent = \`SHOWING \${slice.length} OF \${filteredList.length} WALLPAPERS\`;
      document.getElementById('exploreGrid').innerHTML = slice.length
        ? slice.map(createWallpaperCardHTML).join('')
        : \`<div class="col-span-full hud-card rounded-2xl p-12 text-center text-slate-400">No wallpapers matched your filter criteria.</div>\`;

      document.getElementById('loadMoreWrap').classList.toggle('hidden', visibleCount >= filteredList.length);
    }

    function loadMoreItems() {
      visibleCount += 16;
      renderSlice();
    }

    (async function initExplore() {
      renderPills();
      await loadWalloraaData();
      applyFilters();
    })();
  </script>
</body>
</html>`;

    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.setHeader("Cache-Control", "s-maxage=300, stale-while-revalidate=600");
    return res.status(200).send(html);
  } catch (err) {
    console.error("Explore SSR Error:", err);
    return res.status(500).send("Error loading explore page");
  }
}
