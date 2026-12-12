// FreshShresh News — data layer
//
// Headlines come straight from publisher RSS feeds, fetched in the browser.
// No server, no API key, no build step: the whole app is static files on
// Firebase Hosting.
//
// Most publishers do not send `access-control-allow-origin`, so a browser
// cannot read their feeds directly. Each feed is therefore routed through
// rss2json, a free public RSS-to-JSON service that reflects the caller's
// Origin and returns the article image alongside the text. If it is ever
// unreachable the app falls back to Google News RSS through the same service,
// which carries no photos but always answers.
//
// The article shape the UI expects is unchanged: title, description, content,
// url, image, imageKind, source, publishedAt.

const RSS2JSON = "https://api.rss2json.com/v1/api.json";

// Publisher feeds, grouped by country and category. `l` is the language.
const FEEDS = [  { c: "in", g: "general", l: "en", n: "The Hindu", u: "https://www.thehindu.com/news/national/feeder/default.rss" },
  { c: "in", g: "general", l: "en", n: "The Indian Express", u: "https://indianexpress.com/section/india/feed/" },
  { c: "in", g: "general", l: "en", n: "Hindustan Times", u: "https://www.hindustantimes.com/feeds/rss/india-news/rssfeed.xml" },
  { c: "in", g: "general", l: "en", n: "The Times of India", u: "https://timesofindia.indiatimes.com/rssfeedstopstories.cms" },
  { c: "in", g: "general", l: "en", n: "NDTV", u: "https://feeds.feedburner.com/ndtvnews-top-stories" },
  { c: "in", g: "general", l: "en", n: "News18", u: "https://www.news18.com/rss/india.xml" },
  { c: "in", g: "general", l: "en", n: "India Today", u: "https://www.indiatoday.in/rss/1206578" },
  { c: "in", g: "nation", l: "en", n: "The Times of India", u: "https://timesofindia.indiatimes.com/rssfeeds/-2128936835.cms" },
  { c: "in", g: "world", l: "en", n: "The Times of India", u: "https://timesofindia.indiatimes.com/rssfeeds/296589292.cms" },
  { c: "in", g: "business", l: "en", n: "Business Standard", u: "https://www.business-standard.com/rss/home_page_top_stories.rss" },
  { c: "in", g: "business", l: "en", n: "The Hindu BusinessLine", u: "https://www.thehindubusinessline.com/feeder/default.rss" },
  { c: "in", g: "business", l: "en", n: "Mint", u: "https://www.livemint.com/rss/news" },
  { c: "in", g: "business", l: "en", n: "The Times of India", u: "https://timesofindia.indiatimes.com/rssfeeds/1898055.cms" },
  { c: "in", g: "technology", l: "en", n: "Economic Times Tech", u: "https://economictimes.indiatimes.com/tech/rssfeeds/13357270.cms" },
  { c: "in", g: "technology", l: "en", n: "The Times of India", u: "https://timesofindia.indiatimes.com/rssfeeds/66949542.cms" },
  { c: "in", g: "sports", l: "en", n: "The Times of India", u: "https://timesofindia.indiatimes.com/rssfeeds/4719148.cms" },
  { c: "in", g: "sports", l: "en", n: "NDTV Sports", u: "https://feeds.feedburner.com/ndtvsports-latest" },
  { c: "in", g: "sports", l: "en", n: "ESPNcricinfo", u: "https://www.espncricinfo.com/rss/content/story/feeds/0.xml" },
  { c: "in", g: "entertainment", l: "en", n: "Bollywood Hungama", u: "https://www.bollywoodhungama.com/rss/news.xml" },
  { c: "in", g: "entertainment", l: "en", n: "The Times of India", u: "https://timesofindia.indiatimes.com/rssfeeds/1081479906.cms" },
  { c: "in", g: "entertainment", l: "en", n: "NDTV Movies", u: "https://feeds.feedburner.com/ndtvmovies-latest" },
  { c: "in", g: "health", l: "en", n: "The Times of India", u: "https://timesofindia.indiatimes.com/rssfeeds/3908999.cms" },
  { c: "in", g: "science", l: "en", n: "The Times of India", u: "https://timesofindia.indiatimes.com/rssfeeds/-2128672765.cms" },
  { c: "in", g: "general", l: "hi", n: "NDTV Khabar", u: "https://feeds.feedburner.com/ndtvkhabar-latest" },
  { c: "in", g: "general", l: "hi", n: "Dainik Bhaskar", u: "https://www.bhaskar.com/rss-feed/1061/" },
  { c: "us", g: "general", l: "en", n: "The New York Times", u: "https://rss.nytimes.com/services/xml/rss/nyt/World.xml" },
  { c: "us", g: "general", l: "en", n: "NPR", u: "https://feeds.npr.org/1001/rss.xml" },
  { c: "us", g: "general", l: "en", n: "ABC News", u: "https://abcnews.go.com/abcnews/topstories" },
  { c: "us", g: "general", l: "en", n: "NBC News", u: "https://feeds.nbcnews.com/nbcnews/public/news" },
  { c: "us", g: "business", l: "en", n: "MarketWatch", u: "https://feeds.content.dowjones.io/public/rss/mw_topstories" },
  { c: "us", g: "business", l: "en", n: "Fortune", u: "https://fortune.com/feed/" },
  { c: "us", g: "business", l: "en", n: "Forbes", u: "https://www.forbes.com/business/feed/" },
  { c: "us", g: "technology", l: "en", n: "Wired", u: "https://www.wired.com/feed/rss" },
  { c: "us", g: "technology", l: "en", n: "Ars Technica", u: "https://feeds.arstechnica.com/arstechnica/index" },
  { c: "us", g: "technology", l: "en", n: "Engadget", u: "https://www.engadget.com/rss.xml" },
  { c: "us", g: "sports", l: "en", n: "CBS Sports", u: "https://www.cbssports.com/rss/headlines/" },
  { c: "us", g: "sports", l: "en", n: "Yahoo Sports", u: "https://sports.yahoo.com/rss/" },
  { c: "us", g: "science", l: "en", n: "Space.com", u: "https://www.space.com/feeds/all" },
  { c: "us", g: "science", l: "en", n: "Live Science", u: "https://www.livescience.com/feeds/all" },
  { c: "us", g: "health", l: "en", n: "NPR Health", u: "https://feeds.npr.org/1128/rss.xml" },
  { c: "us", g: "health", l: "en", n: "Healthline", u: "https://www.healthline.com/rss/health-news" },
  { c: "us", g: "entertainment", l: "en", n: "Variety", u: "https://variety.com/feed/" },
  { c: "gb", g: "general", l: "en", n: "BBC News", u: "https://feeds.bbci.co.uk/news/rss.xml" },
  { c: "gb", g: "general", l: "en", n: "Sky News", u: "https://feeds.skynews.com/feeds/rss/world.xml" },
  { c: "gb", g: "general", l: "en", n: "The Independent", u: "https://www.independent.co.uk/news/world/rss" },
  { c: "gb", g: "business", l: "en", n: "BBC News", u: "https://feeds.bbci.co.uk/news/business/rss.xml" },
  { c: "gb", g: "technology", l: "en", n: "BBC News", u: "https://feeds.bbci.co.uk/news/technology/rss.xml" },
  { c: "gb", g: "sports", l: "en", n: "BBC Sport", u: "https://feeds.bbci.co.uk/sport/rss.xml" },
  { c: "gb", g: "science", l: "en", n: "BBC News", u: "https://feeds.bbci.co.uk/news/science_and_environment/rss.xml" },
  { c: "gb", g: "health", l: "en", n: "BBC News", u: "https://feeds.bbci.co.uk/news/health/rss.xml" },
  { c: "gb", g: "entertainment", l: "en", n: "BBC News", u: "https://feeds.bbci.co.uk/news/entertainment_and_arts/rss.xml" },
  { c: "au", g: "general", l: "en", n: "ABC News", u: "https://www.abc.net.au/news/feed/51120/rss.xml" },
  { c: "au", g: "general", l: "en", n: "The Sydney Morning Herald", u: "https://www.smh.com.au/rss/feed.xml" },
  { c: "au", g: "general", l: "en", n: "The Age", u: "https://www.theage.com.au/rss/feed.xml" },
  { c: "nl", g: "general", l: "en", n: "NOS", u: "https://feeds.nos.nl/nosnieuwsalgemeen" },
  { c: "nl", g: "general", l: "en", n: "DutchNews.nl", u: "https://www.dutchnews.nl/feed/" },
  { c: "ch", g: "general", l: "en", n: "NZZ", u: "https://www.nzz.ch/recent.rss" },
  { c: "ch", g: "general", l: "en", n: "Tages-Anzeiger", u: "https://www.tagesanzeiger.ch/rss.html" },
  { c: "ch", g: "general", l: "en", n: "Blick", u: "https://www.blick.ch/rss.xml" },
  { c: "ca", g: "general", l: "en", n: "CBC", u: "https://www.cbc.ca/webfeed/rss/rss-topstories" },
  { c: "ca", g: "general", l: "en", n: "The Globe and Mail", u: "https://www.theglobeandmail.com/arc/outboundfeeds/rss/category/canada/?outputType=xml" },
  { c: "ca", g: "general", l: "en", n: "Global News", u: "https://globalnews.ca/feed/" },
  { c: "fr", g: "general", l: "en", n: "France 24", u: "https://www.france24.com/en/rss" },
  { c: "fr", g: "general", l: "en", n: "Le Monde", u: "https://www.lemonde.fr/rss/une.xml" },
  { c: "fr", g: "general", l: "en", n: "RFI", u: "https://www.rfi.fr/en/rss" },
  { c: "fr", g: "general", l: "en", n: "Le Figaro", u: "https://www.lefigaro.fr/rss/figaro_actualites.xml" },
  { c: "de", g: "general", l: "en", n: "Der Spiegel", u: "https://www.spiegel.de/international/index.rss" },
  { c: "de", g: "general", l: "en", n: "Die Zeit", u: "https://newsfeed.zeit.de/index" },
  { c: "de", g: "general", l: "en", n: "FAZ", u: "https://www.faz.net/rss/aktuell/" },
  { c: "es", g: "general", l: "en", n: "El País", u: "https://feeds.elpais.com/mrss-s/pages/ep/site/elpais.com/portada" },
  { c: "es", g: "general", l: "en", n: "El Mundo", u: "https://e00-elmundo.uecdn.es/elmundo/rss/portada.xml" },
  { c: "jp", g: "general", l: "en", n: "The Japan Times", u: "https://www.japantimes.co.jp/feed/" },
  { c: "cn", g: "general", l: "en", n: "SCMP", u: "https://www.scmp.com/rss/91/feed" },
  { c: "hk", g: "general", l: "en", n: "SCMP", u: "https://www.scmp.com/rss/2/feed" },
  { c: "sg", g: "general", l: "en", n: "CNA", u: "https://www.channelnewsasia.com/api/v1/rss-outbound-feed?_format=xml" },
  { c: "pk", g: "general", l: "en", n: "The Express Tribune", u: "https://tribune.com.pk/feed/home" },
  { c: "ie", g: "general", l: "en", n: "The Irish Times", u: "https://www.irishtimes.com/arc/outboundfeeds/rss/?outputType=xml" },
  { c: "ie", g: "general", l: "en", n: "RTÉ", u: "https://www.rte.ie/feeds/rss/?index=/news/" },
  { c: "il", g: "general", l: "en", n: "The Times of Israel", u: "https://www.timesofisrael.com/feed/" },
  { c: "ua", g: "general", l: "en", n: "Ukrinform", u: "https://www.ukrinform.net/rss/block-lastnews" },
  { c: "no", g: "general", l: "en", n: "NRK", u: "https://www.nrk.no/toppsaker.rss" },
  { c: "se", g: "general", l: "en", n: "Dagens Nyheter", u: "https://www.dn.se/rss/" },
  { c: "se", g: "general", l: "en", n: "Aftonbladet", u: "https://rss.aftonbladet.se/rss2/small/pages/sections/senastenytt/" },
  { c: "ph", g: "general", l: "en", n: "Inquirer", u: "https://newsinfo.inquirer.net/feed" },
  { c: "ph", g: "general", l: "en", n: "Rappler", u: "https://www.rappler.com/feed/" },
  { c: "pe", g: "general", l: "en", n: "El Comercio", u: "https://elcomercio.pe/arcio/rss/" },
  { c: "ng", g: "general", l: "en", n: "Punch", u: "https://punchng.com/feed/" },
  { c: "bd", g: "general", l: "en", n: "The Daily Star", u: "https://www.thedailystar.net/rss.xml" },
  { c: "ae", g: "general", l: "en", n: "The National", u: "https://www.thenationalnews.com/arc/outboundfeeds/rss/?outputType=xml" },
  { c: "sa", g: "general", l: "en", n: "Arab News", u: "https://www.arabnews.com/rss.xml" },
  { c: "vn", g: "general", l: "en", n: "VnExpress", u: "https://e.vnexpress.net/rss/news.rss" },
  { c: "br", g: "general", l: "en", n: "UOL", u: "https://rss.uol.com.br/feed/noticias.xml" },
  { c: "gr", g: "general", l: "en", n: "iefimerida", u: "https://www.iefimerida.gr/rss.xml" },
  { c: "pt", g: "general", l: "en", n: "Observador", u: "https://observador.pt/feed/" },
  { c: "ro", g: "general", l: "en", n: "Adevărul", u: "https://adevarul.ro/rss/" },
  { c: "ru", g: "general", l: "en", n: "Meduza", u: "https://meduza.io/rss/en/all" },
];

const GOOGLE_NEWS = (country, language, category) =>
  `https://news.google.com/rss?hl=${language}-${country}&gl=${country}&ceid=${country}:${language}`;

function stripHtml(value) {
  if (!value) return "";
  return String(value)
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();
}

function proxied(feedUrl) {
  return `${RSS2JSON}?rss_url=${encodeURIComponent(feedUrl)}&count=20`;
}

async function fetchJson(url, timeoutMs = 9000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) throw new Error(`Feed request failed (${res.status})`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

// rss2json returns { status, feed, items }. An item carries title, link,
// pubDate, description, content, thumbnail and enclosure.link.
function toArticle(item, feedName) {
  const image =
    item.thumbnail ||
    (item.enclosure && item.enclosure.link) ||
    "";
  const body = item.content || item.description || "";
  return {
    title: stripHtml(item.title) || "No title available",
    description: stripHtml(item.description) || "No description available.",
    content: stripHtml(body) || "No description available.",
    url: item.link || "#",
    image: /^https?:\/\//i.test(image) ? image : "",
    imageKind: image ? "photo" : "logo",
    source: { name: feedName || "News" },
    publishedAt: item.pubDate || "",
  };
}

function dedupe(articles) {
  const seen = new Set();
  return articles.filter((a) => {
    const key = (a.title || "").toLowerCase().replace(/\W+/g, " ").trim().slice(0, 80);
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function sortByDateDesc(articles) {
  return articles.sort((a, b) => {
    const da = Date.parse(a.publishedAt) || 0;
    const db = Date.parse(b.publishedAt) || 0;
    return db - da;
  });
}

async function fetchFeed({ country, language, category, query, year }) {
  const c = String(country || "in").toLowerCase();
  const l = String(language || "en").toLowerCase();
  const g = String(category || "general").toLowerCase();
  const q = String(query || "").trim().toLowerCase();

  // A past year cannot come from publisher feeds — they only carry the last
  // few days — so the archive is served by Google News search instead.
  const currentYear = new Date().getFullYear();
  const wantsArchive = Number.isFinite(year) && year < currentYear;

  let feeds = FEEDS.filter((f) => f.c === c && f.g === g);
  if (l !== "en") {
    const localized = feeds.filter((f) => f.l === l);
    if (localized.length) feeds = localized;
  }
  if (!feeds.length) feeds = FEEDS.filter((f) => f.c === c).slice(0, 6);
  if (!feeds.length) feeds = FEEDS.filter((f) => f.c === "in" && f.g === "general");

  const sources = wantsArchive
    ? [{ n: "Google News", u: GOOGLE_NEWS(c, l, g) }]
    : feeds.slice(0, 8);

  const settled = await Promise.allSettled(
    sources.map(async (feed) => {
      const data = await fetchJson(proxied(feed.u));
      if (!data || data.status !== "ok" || !Array.isArray(data.items)) {
        throw new Error("bad payload");
      }
      return data.items.map((item) => toArticle(item, feed.n));
    })
  );

  let articles = settled
    .filter((r) => r.status === "fulfilled")
    .flatMap((r) => r.value);

  // Every publisher failed — fall back to Google News so the page is never
  // empty. It carries no photos, so those cards show the source name instead.
  if (!articles.length) {
    try {
      const data = await fetchJson(proxied(GOOGLE_NEWS(c, l, g)));
      if (data && data.status === "ok" && Array.isArray(data.items)) {
        articles = data.items.map((item) => toArticle(item, "Google News"));
      }
    } catch {
      /* nothing left to try */
    }
  }

  if (q) {
    const tokens = q.split(/\s+/).filter(Boolean);
    const matched = articles.filter((a) => {
      const hay = `${a.title} ${a.description}`.toLowerCase();
      return tokens.every((t) => hay.includes(t));
    });
    if (matched.length) articles = matched;
  }

  if (wantsArchive) {
    articles = articles.filter((a) => {
      const d = new Date(a.publishedAt);
      return !Number.isNaN(d.getTime()) && d.getFullYear() === year;
    });
  }

  return sortByDateDesc(dedupe(articles)).slice(0, 40);
}

window.FreshShresh = { fetchFeed };
