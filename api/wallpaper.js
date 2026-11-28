const SUPABASE_URL = "https://dhzkkpsdowpsneozkhvt.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_uLdZ-Lj2jEWMmyyFNl7W7w_oXlom5lN";
const SITE_URL = "https://walloraa.vercel.app";

const CELEBRITY_PROFILES = [
  {
    keys: ["pranali rathod", "pranali"],
    name: "Pranali Rathod",
    bio: "Pranali Rathod is a popular Indian television actress celebrated for her expressive screen presence and memorable roles in hit Hindi dramas such as Yeh Rishta Kya Kehlata Hai and Barrister Babu. Known for her graceful ethnic ensembles, pastel sarees, and contemporary red-carpet styling, her portrait photography is widely admired by fans looking for clean, aesthetic mobile lockscreen and home screen wallpapers."
  },
  {
    keys: ["sreeleela", "shrileela", "shreeleela"],
    name: "Sreeleela",
    bio: "Sreeleela is a prominent Indian film actress known for her vibrant performances and energetic dance numbers across Telugu and Kannada cinema, including popular films like Dhamaka and Guntur Kaaram. Her high-resolution photoshoot portraits highlight a blend of traditional South Indian festive attire and modern editorial fashion, making her visuals a popular choice for crisp 4K smartphone displays."
  },
  {
    keys: ["shiny doshi", "shiny"],
    name: "Shiny Doshi",
    bio: "Shiny Doshi is an acclaimed Indian television actress recognized for her versatile roles in Saraswatichandra, Sarojini, and Pandya Store. Admired for her poised elegance and effortless fashion sense, her curated portrait sessions feature rich lighting, classic ethnic silhouettes, and modern studio aesthetics tailored for high-definition vertical screens."
  },
  {
    keys: ["preity mukhundhan", "preity", "mukhundhan"],
    name: "Preity Mukhundhan",
    bio: "Preity Mukhundhan is a rising Indian actress, trained classical dancer, and model who gained widespread recognition through popular music videos and South Indian cinema appearances. Her visual portraits combine expressive classical grace with contemporary editorial photography, offering sharp detail and balanced color tones ideal for OLED mobile wallpapers."
  },
  {
    keys: ["khushi mali", "khushi"],
    name: "Khushi Mali",
    bio: "Khushi Mali is an Indian television actress and model known for her refreshing screen presence and appearances in popular Hindi entertainment shows such as Taarak Mehta Ka Ooltah Chashmah. Her portrait photography showcases natural daylight aesthetics, stylish casual wear, and traditional festive looks optimized for clean, clutter-free phone backgrounds."
  },
  {
    keys: ["maheen parizada", "maheen", "parizada"],
    name: "Maheen Parizada",
    bio: "Maheen Parizada is a noted fashion model and digital creator recognized for her refined editorial shoots and contemporary style curation. Her high-definition portraits emphasize sharp composition, balanced studio contrast, and modern fashion aesthetics suited for high-resolution mobile and tablet screens."
  },
  {
    keys: ["kalash rohilla", "kalash", "rohilla"],
    name: "Kalash Rohilla",
    bio: "Kalash Rohilla is an Indian model and digital fashion personality admired for her expressive portrait photography and versatile styling across traditional and modern themes. Captured in high clarity with rich color depth, these curated visuals are formatted to preserve sharpness on modern AMOLED and Retina displays."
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

function formatSeoData(item) {
  const rawTitle = String(item.title || "Walloraa 4K").trim();
  const res = String(item.resolution || "4K UHD").trim();
  const cat = String(item.category || "4K Gallery").trim();

  const numMatch = rawTitle.match(/^(.*?)\s*(#\d+)$/);
  const baseName = numMatch ? numMatch[1].trim() : rawTitle;
  const numTag = numMatch ? ` (${numMatch[2]})` : "";
  const numSuffix = numMatch ? ` ${numMatch[2]}` : "";

  const hasWallpaperWord = /wallpaper/i.test(baseName);
  const hasResWord = /\b(4k|8k|5k|hd|uhd)\b/i.test(baseName);
  const isMobileFocused = cat === "Celebrities" || /mobile/i.test(res);

  const cleanRes = /mobile/i.test(res) ? "4K" : res;
  const resPart = hasResWord ? "" : ` ${cleanRes}`;
  const wpPart = hasWallpaperWord ? "" : (isMobileFocused ? " Mobile Wallpaper" : " Wallpaper");

  const seoHeadline = `${baseName}${resPart}${wpPart}${numTag}`.replace(/\s+/g, " ").trim();
  const pageTitle = `${seoHeadline} | Walloraa`;
  const altText = `${baseName}${resPart} ${cat}${hasWallpaperWord ? "" : " Wallpaper"}${numSuffix} Free Download`.replace(/\s+/g, " ").trim();

  const tags = Array.isArray(item.tags) && item.tags.length ? item.tags : [cat.toLowerCase(), "4k", "walloraa"];
  const desc = `Download ${baseName} in ${res} ultra-sharp resolution for mobile and desktop. Free ${cat} wallpaper (${tags.slice(0, 5).join(", ")}) with zero watermarks on Walloraa.`;

  return { rawTitle, baseName, numTag, res, cat, seoHeadline, pageTitle, altText, desc, tags };
}

function getEditorialText(item, seo) {
  const tagText = seo.tags.length ? seo.tags.slice(0, 4).join(", ") : seo.cat.toLowerCase();
  const seed = String(item.id).split("").reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const templates = [
    `Download "${seo.rawTitle}" in crisp ${seo.res} resolution from Walloraa's curated ${seo.cat} archive. Formatted to preserve fine edge clarity, balanced contrast, and natural color accuracy, this wallpaper fits modern Android, iPhone, and desktop screens without compression artifacts. Tagged under ${tagText}, it can be previewed live on both Phone Lockscreen and Desktop Monitor modes before downloading.`,
    `Explore "${seo.rawTitle}", a high-definition ${seo.res} visual featured in our ${seo.cat} collection. Optimized for sharp pixel density on OLED, AMOLED, and Retina displays, this image delivers clean framing and vibrant tonal balance (${tagText}) with zero watermarks. Use the interactive preview switcher above to inspect how it aligns with your lockscreen clock or desktop dock.`,
    `This "${seo.rawTitle}" wallpaper is archived in ${seo.res} quality under Walloraa's ${seo.cat} section. Carefully processed for fast loading and maximum visual sharpness across ${tagText} themes, it offers a clean, distraction-free background for smartphones, tablets, and widescreen monitors.`
  ];

  const searchCorpus = `${seo.rawTitle} ${seo.tags.join(" ")}`.toLowerCase();
  const matchedCeleb = CELEBRITY_PROFILES.find((p) =>
    p.keys.some((k) => searchCorpus.includes(k))
  );

  return {
    body: templates[seed % templates.length],
    celeb: matchedCeleb || null
  };
}

async function fetchWallpaperById(id) {
  const endpoint = id
    ? `${SUPABASE_URL}/rest/v1/wallpapers?id=eq.${encodeURIComponent(id)}&select=*&limit=1`
    : `${SUPABASE_URL}/rest/v1/wallpapers?select=*&order=created_at.desc&limit=1`;

  const response = await fetch(endpoint, {
    headers: {
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${SUPABASE_ANON_KEY}`
    }
  });

  if (!response.ok) return null;
  const rows = await response.json();
  return Array.isArray(rows) && rows.length > 0 ? rows[0] : null;
}

export default async function handler(req, res) {
  try {
    const reqUrl = new URL(req.url, SITE_URL);
    const id = req.query?.id || reqUrl.searchParams.get("id");

    const item = await fetchWallpaperById(id);

    if (!item) {
      res.setHeader("Content-Type", "text/html; charset=utf-8");
      return res.status(404).send(`<!DOCTYPE html>
<html lang="en" class="dark">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Wallpaper Not Found | Walloraa</title>
  <meta name="robots" content="noindex" />
  <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="bg-[#05060a] text-white min-h-screen flex flex-col items-center justify-center p-6 text-center">
  <h1 class="text-2xl font-bold mb-2">Wallpaper Not Found</h1>
  <p class="text-slate-400 text-sm mb-6">This wallpaper may have been removed or the link is incorrect.</p>
  <a href="/explore.html" class="px-5 py-2.5 rounded-full bg-cyan-400 text-black font-semibold text-sm">Browse All 4K Wallpapers</a>
</body>
</html>`);
    }

    const seo = formatSeoData(item);
    const editorial = getEditorialText(item, seo);
    const colors = Array.isArray(item.colors) && item.colors.length
      ? item.colors
      : ["#00f0ff", "#a855f7", "#ec4899"];
    const canonicalUrl = `${SITE_URL}/wallpaper.html?id=${encodeURIComponent(item.id)}`;

    const imageSchema = {
      "@context": "https://schema.org",
      "@type": "ImageObject",
      name: seo.seoHeadline,
      description: seo.desc,
      contentUrl: item.image_url,
      thumbnailUrl: item.image_url,
      url: canonicalUrl,
      representativeOfPage: true,
      acquireLicensePage: canonicalUrl,
      creditText: "Walloraa 4K Archive",
      keywords: seo.tags.join(", ")
    };

    const colorsHtml = colors
      .map((hex) => {
        const safeHex = escapeHtml(hex);
        return `
        <button onclick="copyHex('${safeHex}')" class="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.12] border border-white/10 transition cursor-pointer">
          <span class="w-3.5 h-3.5 rounded-full border border-white/20" style="background:${safeHex}"></span>
          <span class="font-mono-tech text-[11px] text-slate-300">${safeHex}</span>
        </button>`;
      })
      .join("");

    const tagsHtml = seo.tags
      .map(
        (t) =>
          `<a href="/explore.html?q=${encodeURIComponent(t)}" class="font-mono-tech text-[11px] bg-white/[0.05] hover:border-cyan-400/50 text-slate-300 px-2.5 py-1 rounded-full border border-white/10 transition">#${escapeHtml(t)}</a>`
      )
      .join("");

    const celebHtml = editorial.celeb
      ? `<div id="celebrityBioBox" class="pt-3 border-t border-white/10">
          <h3 id="celebrityBioTitle" class="font-display font-bold text-base sm:text-lg text-cyan-300 mb-1.5">About ${escapeHtml(editorial.celeb.name)}</h3>
          <p id="celebrityBioText" class="text-slate-300/90 text-sm leading-relaxed">${escapeHtml(editorial.celeb.bio)}</p>
        </div>`
      : "";

    const html = `<!DOCTYPE html>
<html lang="en" class="dark">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(seo.pageTitle)}</title>
  <meta name="description" content="${escapeHtml(seo.desc)}" />
  <link rel="canonical" href="${escapeHtml(canonicalUrl)}" />

  <!-- Open Graph / Social Preview -->
  <meta property="og:type" content="article" />
  <meta property="og:site_name" content="Walloraa 4K" />
  <meta property="og:url" content="${escapeHtml(canonicalUrl)}" />
  <meta property="og:title" content="${escapeHtml(seo.pageTitle)}" />
  <meta property="og:description" content="${escapeHtml(seo.desc)}" />
  <meta property="og:image" content="${escapeHtml(item.image_url)}" />
  <meta property="og:image:alt" content="${escapeHtml(seo.altText)}" />

  <!-- Twitter / X Preview -->
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${escapeHtml(seo.pageTitle)}" />
  <meta name="twitter:description" content="${escapeHtml(seo.desc)}" />
  <meta name="twitter:image" content="${escapeHtml(item.image_url)}" />

  <script type="application/ld+json">${safeJson(imageSchema)}</script>
  <script src="https://cdn.tailwindcss.com"></script>
  <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
</head>
<body class="min-h-screen antialiased">

  <main class="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-16">
    <div class="mb-4">
      <a href="/explore.html" class="inline-flex items-center gap-2 font-mono-tech text-xs text-slate-400 hover:text-cyan-300 transition">
        ← BACK TO ARCHIVE
      </a>
    </div>

    <!-- MAIN STAGE -->
    <div class="hud-card rounded-3xl overflow-hidden grid grid-cols-1 lg:grid-cols-12">
      <!-- Interactive Device Stage -->
      <div class="lg:col-span-8 bg-[#040508] relative flex flex-col items-center justify-center min-h-[420px] sm:min-h-[600px] p-5 sm:p-8 overflow-hidden">
        <div id="ambientGlow" class="absolute inset-0 opacity-25 blur-3xl pointer-events-none" style="background: radial-gradient(circle, ${escapeHtml(colors[0])}, transparent 70%);"></div>

        <!-- Mode Switcher -->
        <div class="relative z-20 flex items-center gap-1.5 bg-white/[0.06] backdrop-blur-md p-1 rounded-full border border-white/10 mb-6">
          <button onclick="setMode('raw')" id="btnRaw" class="px-4 py-1.5 rounded-full text-xs font-semibold bg-cyan-400 text-black transition cursor-pointer">Full Art</button>
          <button onclick="setMode('phone')" id="btnPhone" class="px-4 py-1.5 rounded-full text-xs font-semibold text-slate-300 hover:text-white transition cursor-pointer">Phone Lockscreen</button>
          <button onclick="setMode('desktop')" id="btnDesktop" class="px-4 py-1.5 rounded-full text-xs font-semibold text-slate-300 hover:text-white transition cursor-pointer">Desktop Monitor</button>
        </div>

        <div id="viewRaw" class="relative z-10 flex items-center justify-center w-full">
          <img id="imgRaw" src="${escapeHtml(item.image_url)}" alt="${escapeHtml(seo.altText)}" fetchpriority="high" class="max-h-[66vh] w-auto object-contain rounded-2xl shadow-2xl border border-white/10" />
        </div>

        <div id="viewPhone" class="hidden relative z-10 w-[245px] h-[495px] rounded-[40px] border-[6px] border-slate-800 bg-black shadow-2xl overflow-hidden">
          <div class="absolute top-2.5 left-1/2 -translate-x-1/2 w-20 h-5 bg-black rounded-full z-20"></div>
          <img id="imgPhone" src="${escapeHtml(item.image_url)}" alt="${escapeHtml(seo.altText)}" loading="lazy" class="w-full h-full object-cover" />
          <div class="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/50 z-10 flex flex-col justify-between p-5 text-center">
            <div class="pt-7">
              <p class="font-mono-tech text-[10px] text-white/80">LOCKED // OLED PREVIEW</p>
              <p class="font-display font-bold text-5xl text-white mt-1">09:41</p>
            </div>
            <div class="w-24 h-1 bg-white/80 rounded-full mx-auto"></div>
          </div>
        </div>

        <div id="viewDesktop" class="hidden relative z-10 w-full max-w-2xl">
          <div class="rounded-2xl border-[6px] border-slate-800 bg-black overflow-hidden shadow-2xl aspect-video relative">
            <img id="imgDesktop" src="${escapeHtml(item.image_url)}" alt="${escapeHtml(seo.altText)}" loading="lazy" class="w-full h-full object-cover" />
            <div class="absolute bottom-3 left-1/2 -translate-x-1/2 px-4 py-1.5 rounded-2xl bg-white/15 backdrop-blur-xl border border-white/20 flex items-center gap-2.5">
              <span class="w-5 h-5 rounded-md bg-cyan-400"></span>
              <span class="w-5 h-5 rounded-md bg-violet-500"></span>
              <span class="w-5 h-5 rounded-md bg-fuchsia-500"></span>
              <span class="w-5 h-5 rounded-md bg-emerald-400"></span>
            </div>
          </div>
          <div class="w-24 h-5 bg-slate-800 mx-auto rounded-b-lg"></div>
        </div>
      </div>

      <!-- Telemetry & Download Sidebar -->
      <div class="lg:col-span-4 p-6 sm:p-8 flex flex-col justify-between border-t lg:border-t-0 lg:border-l border-white/10 bg-[#080a12]/90">
        <div>
          <a id="wpCatLink" href="/explore.html?cat=${encodeURIComponent(seo.cat)}" class="inline-block font-mono-tech text-xs uppercase tracking-widest text-cyan-300 bg-cyan-500/10 border border-cyan-500/30 px-3 py-1 rounded-full">${escapeHtml(seo.cat)}</a>
          <h1 id="wpTitle" class="font-display font-bold text-2xl sm:text-3xl text-white mt-4 leading-tight">${escapeHtml(seo.seoHeadline)}</h1>
          <p class="font-mono-tech text-[11px] text-slate-400 mt-1.5">SOURCE: WALLORAA STUDIO • FREE WALLPAPER USE</p>

          <div class="mt-6">
            <span class="font-mono-tech text-[10px] uppercase text-slate-400 block mb-2">EXTRACTED PALETTE (CLICK TO COPY)</span>
            <div id="wpColors" class="flex flex-wrap gap-2">${colorsHtml}</div>
          </div>

          <div class="mt-6 bg-white/[0.03] rounded-2xl p-4 border border-white/10 space-y-3 text-xs">
            <div class="flex justify-between">
              <span class="text-slate-400">Resolution</span>
              <span id="wpRes" class="font-mono-tech font-bold text-cyan-300">${escapeHtml(seo.res)}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-slate-400">Total Downloads</span>
              <span id="wpDownloads" class="font-mono-tech font-bold text-white">${(item.downloads || 0).toLocaleString()}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-slate-400">Format & Quality</span>
              <span id="wpFormat" class="font-mono-tech text-emerald-400">Lossless 4K WebP / JPG</span>
            </div>
          </div>

          <div class="mt-6">
            <span class="font-mono-tech text-[10px] uppercase text-slate-400 block mb-2">NEURAL TAGS</span>
            <div id="wpTags" class="flex flex-wrap gap-1.5">${tagsHtml}</div>
          </div>
        </div>

        <div class="pt-6 mt-8 border-t border-white/10 space-y-2.5">
          <button id="downloadBtn" class="w-full btn-cyber py-3.5 px-5 rounded-2xl font-bold text-sm text-white flex items-center justify-center gap-2 shadow-xl cursor-pointer">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>
            Download Original 4K
          </button>
          <button onclick="copyShareUrl()" class="w-full bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-slate-200 font-semibold py-2.5 px-4 rounded-xl text-xs transition cursor-pointer">
            Copy Direct Share Link
          </button>
        </div>
      </div>
    </div>

    <!-- EDITORIAL OVERVIEW & TECHNICAL SPECS -->
    <section class="mt-8 hud-card rounded-3xl p-6 sm:p-8 border border-white/10">
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div class="lg:col-span-8 space-y-4">
          <span class="font-mono-tech text-[10px] uppercase tracking-widest text-cyan-400">EDITORIAL OVERVIEW // VISUAL DETAILS</span>
          <h2 id="editorialHeading" class="font-display font-bold text-xl sm:text-2xl text-white">${escapeHtml(seo.rawTitle)} — ${escapeHtml(seo.res)} ${escapeHtml(seo.cat)} Wallpaper</h2>
          <p id="editorialDynamicText" class="text-slate-300 text-sm sm:text-base leading-relaxed">${escapeHtml(editorial.body)}</p>
          ${celebHtml}
        </div>

        <div class="lg:col-span-4 bg-white/[0.03] rounded-2xl p-5 border border-white/10 space-y-3 text-xs">
          <h3 class="font-display font-bold text-sm text-white uppercase tracking-wide">Display & Compatibility</h3>
          <div class="flex justify-between py-1.5 border-b border-white/[0.06]">
            <span class="text-slate-400">Category</span>
            <span id="specCategory" class="font-mono-tech text-white">${escapeHtml(seo.cat)}</span>
          </div>
          <div class="flex justify-between py-1.5 border-b border-white/[0.06]">
            <span class="text-slate-400">Recommended Devices</span>
            <span class="font-mono-tech text-cyan-300">iPhone, Android, Desktop</span>
          </div>
          <div class="flex justify-between py-1.5 border-b border-white/[0.06]">
            <span class="text-slate-400">Screen Optimization</span>
            <span class="font-mono-tech text-white">OLED / AMOLED / Retina</span>
          </div>
          <div class="flex justify-between py-1.5">
            <span class="text-slate-400">License</span>
            <span class="font-mono-tech text-emerald-400">Personal Wallpaper Use</span>
          </div>
        </div>
      </div>
    </section>

    <!-- RELATED WALLPAPERS -->
    <section class="mt-14">
      <h2 class="font-display font-bold text-xl text-white mb-5">Related 4K Visuals</h2>
      <div id="relatedGrid" class="masonry-grid"></div>
    </section>
  </main>

  <script src="/app.js"></script>
  <script>
    const SERVER_ITEM = ${safeJson(item)};
    renderShell('explore');

    function setMode(mode) {
      document.getElementById('viewRaw').classList.toggle('hidden', mode !== 'raw');
      document.getElementById('viewPhone').classList.toggle('hidden', mode !== 'phone');
      document.getElementById('viewDesktop').classList.toggle('hidden', mode !== 'desktop');

      const btns = { raw: 'btnRaw', phone: 'btnPhone', desktop: 'btnDesktop' };
      Object.entries(btns).forEach(([k, id]) => {
        document.getElementById(id).className = k === mode
          ? 'px-4 py-1.5 rounded-full text-xs font-semibold bg-cyan-400 text-black transition cursor-pointer'
          : 'px-4 py-1.5 rounded-full text-xs font-semibold text-slate-300 hover:text-white transition cursor-pointer';
      });
    }

    function copyShareUrl() {
      navigator.clipboard?.writeText(window.location.href);
      showToast('Wallpaper link copied!');
    }

    function copyHex(hex) {
      navigator.clipboard?.writeText(hex);
      showToast('Copied ' + hex);
    }

    document.getElementById('downloadBtn').onclick = () => {
      if (!allWallpapers.find(w => String(w.id) === String(SERVER_ITEM.id))) {
        allWallpapers.unshift(SERVER_ITEM);
      }
      triggerDownload(SERVER_ITEM.id);
      const current = allWallpapers.find(w => String(w.id) === String(SERVER_ITEM.id)) || SERVER_ITEM;
      document.getElementById('wpDownloads').textContent = (current.downloads || 0).toLocaleString();
    };

    (async function loadRelated() {
      const list = await loadWalloraaData();
      const related = list.filter(w => w.category === SERVER_ITEM.category && String(w.id) !== String(SERVER_ITEM.id)).slice(0, 6);
      const fallback = related.length ? related : list.filter(w => String(w.id) !== String(SERVER_ITEM.id)).slice(0, 6);
      document.getElementById('relatedGrid').innerHTML = fallback.map(createWallpaperCardHTML).join('');
    })();
  </script>
</body>
</html>`;

    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.setHeader("Cache-Control", "s-maxage=3600, stale-while-revalidate=600");
    return res.status(200).send(html);
  } catch (err) {
    console.error("Wallpaper SSR Error:", err);
    return res.status(500).send("Error loading wallpaper page");
  }
}
