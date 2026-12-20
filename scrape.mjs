// scrape.mjs
import { writeFileSync, mkdirSync } from "node:fs";

// bronnen.mjs
var instellingen = {
  minWachttijdMs: 2500,
  // minimale pauze tussen twee verzoeken aan dezelfde site
  minBronIntervalSec: 50,
  // een bron niet vaker dan dit bezoeken
  gelijktijdig: 8,
  // aantal bronnen dat tegelijk wordt opgehaald
  vertragingGratisMin: 0,
  // testfase: meldingen direct. Zet op 30 voor het gratis plan.
  bewaarDagen: 14,
  // woningen die zo lang niet meer gezien zijn, vervallen
  maxWoningen: 2e4
};
var b = (naam, start, extra = {}) => ({ naam, start, actief: true, ...extra });
var bronnen_default = [
  // Landelijk
  { naam: "vb&t Verhuurmakelaars", urls: ["https://vbtverhuurmakelaars.nl/woningen"], actief: true },
  { naam: "HouseHunting", urls: ["https://househunting.nl/woningaanbod/"], actief: true },
  { naam: "Vastgoed Nederland", urls: ["https://aanbod.vastgoednederland.nl/huurwoningen"], actief: true },
  b("Interhouse", "https://interhouse.nl/"),
  b("123Wonen", "https://www.123wonen.nl/"),
  { naam: "Rotsvast", urls: ["https://www.rotsvast.nl/wonen/"], actief: true },
  b("NederWoon", "https://www.nederwoon.nl/"),
  b("Ik wil huren (MVGM)", "https://ikwilhuren.nu/"),
  { naam: "Van der Linden", urls: ["https://www.vanderlinden.nl/woning-huren/"], actief: true },
  b("Wonen bij Bouwinvest", "https://www.wonenbijbouwinvest.nl/"),
  b("Huurgarant", "https://www.huurgarant.com/"),
  b("Woonzeker", "https://www.woonzeker.com/"),
  { naam: "Hausing", urls: ["https://hausing.com/for-rent"], stad: "Amsterdam", actief: true },
  { naam: "NMG Wonen", urls: ["https://nmgwonen.nl/huur/"], actief: true },
  b("Maxx", "https://www.maxxhuren.nl/"),
  // Amsterdam en omgeving
  { naam: "Amsterdam Wonen", urls: ["https://www.amsterdamwonen.nl/aanbod"], actief: true },
  b("365 Real Estate", "https://www.365realestate.nl/"),
  b("Perfect Rent", "https://www.perfectrent.nl/"),
  b("Expat Rentals", "https://www.expatrentals.eu/"),
  // Rotterdam en omgeving
  b("Ooms", "https://ooms.com/"),
  b("365 Makelaardij", "https://365makelaardij.nl/"),
  b("Rental Rotterdam", "https://www.rentalrotterdam.nl/", { stad: "Rotterdam" }),
  b("Rotterdam Apartments", "https://www.rotterdamapartments.com/", { stad: "Rotterdam" }),
  b("VERRA Makelaars", "https://www.verra.nl/"),
  b("Kolpa van der Hoek", "https://www.kolpavanderhoek.nl/"),
  b("Verhuurtbeter", "https://www.verhuurtbeter.nl/"),
  b("Tweelwonen", "https://www.tweelwonen.nl/"),
  { naam: "Staffhousing", urls: ["https://staffhousing.com/woningen"], actief: true },
  // Den Haag en Leiden
  b("Mevrouw de Verhuurmakelaar", "https://www.mevrouwdeverhuurmakelaar.nl/"),
  b("Hooghlanden", "https://www.hooghlanden.nl/"),
  b("De Verhuurmakelaar", "https://www.deverhuurmakelaar.nl/"),
  // Utrecht
  b("Trust Vastgoedbeheer", "https://www.trustvastgoedbeheer.nl/"),
  { naam: "Covers Wonen", urls: ["https://coverswonen.nl/aanbod/huur"], actief: true },
  b("Your-House", "https://www.your-house.nl/"),
  // Brabant en Limburg
  b("Friendly Housing", "https://www.friendlyhousing.nl/"),
  b("Lightcity Housing", "https://www.lightcityhousing.nl/", { stad: "Eindhoven" }),
  b("ViaDaan", "https://www.viadaan.nl/"),
  // Noord en oost
  b("Gruno Verhuur", "https://www.grunoverhuur.nl/", { stad: "Groningen" }),
  b("Woldring Verhuur", "https://www.woldringverhuur.nl/", { stad: "Groningen" }),
  b("Solide Verhuur", "https://www.solideverhuur.nl/", { stad: "Groningen" }),
  b("Ben-S", "https://www.ben-s.nl/"),
  { naam: "Van der Meulen Makelaars", urls: ["https://www.vandermeulenmakelaars.nl/huurwoningen/"], actief: true },
  b("Groningse Panden", "https://www.groningsepanden.nl/", { stad: "Groningen" }),
  b("Pandomo", "https://www.pandomo.nl/", { stad: "Groningen" }),
  b("Schep Vastgoedmanagers", "https://www.schepvastgoedmanagers.nl/"),
  // Toegevoegd december 2026: extra kandidaten, de scraper zoekt zelf de aanbodpagina
  b("Keij & Stefels", "https://www.keijstefels.nl/", { stad: "Amsterdam" }),
  b("Perfect Housing", "https://www.perfecthousing.com/"),
  b("Dutch Housing Centre", "https://www.dutchhousing.nl/"),
  b("Expat Housing Network", "https://www.expathousing.com/"),
  b("JLG Real Estate", "https://www.jlgrealestate.com/"),
  b("Hoekstra en van Eck", "https://www.hoekstraenvaneck.nl/"),
  b("Ram\xF3n Mossel", "https://www.ramonmossel.nl/"),
  b("Broersma Wonen", "https://www.broersma.nl/"),
  b("Peter Bruin", "https://www.peterbruin.nl/"),
  b("Rappange", "https://www.rappange.com/"),
  b("Amstel Housing", "https://www.amstelhousing.nl/", { stad: "Amsterdam" }),
  b("HB Housing", "https://www.hbhousing.nl/"),
  b("Amsterdam Housing", "https://www.amsterdamhousing.com/", { stad: "Amsterdam" }),
  b("27 Huis", "https://www.27huis.nl/"),
  b("Brockhoff", "https://www.brockhoff.nl/"),
  b("Lankhuijzen", "https://www.lankhuijzen.nl/"),
  b("Atta Makelaars", "https://www.atta.nl/"),
  b("Riva Rentals", "https://www.rivarentals.nl/"),
  b("Burgdorffer", "https://www.burgdorffer.nl/"),
  b("Estata", "https://www.estata.nl/"),
  b("Frisia Makelaars", "https://www.frisiamakelaars.nl/"),
  b("Haagen & Partners", "https://www.haagenpartners.nl/"),
  b("Welp Makelaardij", "https://www.welpmakelaardij.nl/"),
  b("Beumer", "https://www.beumer.nl/"),
  b("Lauteslager", "https://www.lauteslager.nl/"),
  b("Punt Makelaars", "https://www.puntmakelaars.nl/"),
  b("Domvast", "https://www.domvast.nl/"),
  b("Brecheisen", "https://www.brecheisen.nl/"),
  b("Stoit Groep", "https://www.stoit.nl/"),
  b("Goeth Vastgoed", "https://www.goethvastgoed.nl/"),
  b("De Huissleutel", "https://www.dehuissleutel.nl/"),
  b("Nova Vastgoed", "https://www.novavastgoed.com/", { stad: "Groningen" }),
  b("Bulten Vastgoed", "https://www.bultenvastgoed.nl/", { stad: "Groningen" }),
  b("Hans Janssen", "https://www.hansjanssen.nl/"),
  b("Maastricht Housing", "https://www.maastrichthousing.com/", { stad: "Maastricht" }),
  b("Makelaardij Hoekstra", "https://www.makelaardijhoekstra.nl/"),
  b("Altijd Wonen", "https://www.altijdwonen.nl/"),
  b("Wonam", "https://www.wonam.nl/"),
  b("Newomij", "https://www.newomij.nl/"),
  b("Hoen Vastgoed", "https://www.hoenvastgoed.nl/"),
  b("Amvest", "https://www.amvest.nl/"),
  b("Livable", "https://www.livable.nl/"),
  b("Wolf Huisvestingsgroep", "https://www.wolfhuisvestingsgroep.nl/"),
  b("Change=", "https://www.change-is.com/"),
  b("Stadgenoot vrije sector", "https://www.stadgenoot.nl/"),
  b("Thoma Post", "https://www.thomapost.nl/"),
  b("Smit & Heinen", "https://www.smitenheinen.nl/"),
  b("Eefje Voogd", "https://www.eefjevoogd.nl/"),
  b("Leiden Housing", "https://www.leidenhousing.nl/", { stad: "Leiden" }),
  b("Rotterdam Rental Service", "https://www.rotterdamrentalservice.nl/", { stad: "Rotterdam" })
];

// src/robots.mjs
function parseRobots(text) {
  const groepen = [];
  let huidig = null;
  let vorigeWasAgent = false;
  for (const ruw of String(text || "").split(/\r?\n/)) {
    const regel = ruw.replace(/#.*$/, "").trim();
    if (!regel) continue;
    const i = regel.indexOf(":");
    if (i < 0) continue;
    const sleutel2 = regel.slice(0, i).trim().toLowerCase();
    const waarde = regel.slice(i + 1).trim();
    if (sleutel2 === "user-agent") {
      if (!huidig || !vorigeWasAgent) {
        huidig = { agents: [], regels: [], delay: null };
        groepen.push(huidig);
      }
      huidig.agents.push(waarde.toLowerCase());
      vorigeWasAgent = true;
      continue;
    }
    vorigeWasAgent = false;
    if (!huidig) continue;
    if (sleutel2 === "allow" || sleutel2 === "disallow") {
      huidig.regels.push({ allow: sleutel2 === "allow", pad: waarde });
    } else if (sleutel2 === "crawl-delay") {
      const n = Number(waarde.replace(",", "."));
      if (Number.isFinite(n) && n >= 0) huidig.delay = n;
    }
  }
  return groepen;
}
function groepVoor(groepen, userAgent) {
  const token = String(userAgent || "").toLowerCase().split(/[\/\s]/)[0];
  let beste = null;
  let lengte = -1;
  for (const g of groepen) {
    for (const a of g.agents) {
      if (a === "*") {
        if (lengte < 0) {
          beste = g;
          lengte = 0;
        }
      } else if (a && token.includes(a) && a.length > lengte) {
        beste = g;
        lengte = a.length;
      }
    }
  }
  return beste;
}
function patroon(pad) {
  const anker = pad.endsWith("$");
  const kern = anker ? pad.slice(0, -1) : pad;
  const re = kern.split("*").map((s) => s.replace(/[.+?^${}()|[\]\\]/g, "\\$&")).join(".*");
  return new RegExp("^" + re + (anker ? "$" : ""));
}
function isAllowed(groepen, userAgent, padMetQuery) {
  const g = groepVoor(groepen, userAgent);
  if (!g) return true;
  let beste = null;
  for (const r of g.regels) {
    if (!r.pad) continue;
    if (!patroon(r.pad).test(padMetQuery)) continue;
    if (!beste || r.pad.length > beste.pad.length || r.pad.length === beste.pad.length && r.allow) beste = r;
  }
  return beste ? beste.allow : true;
}
function crawlDelay(groepen, userAgent) {
  const g = groepVoor(groepen, userAgent);
  return g && g.delay != null ? g.delay : null;
}

// src/fetcher.mjs
function createFetcher({
  userAgent,
  minWachttijdMs = 2500,
  maxWachttijdMs = 2e4,
  timeoutMs = 1e4,
  fetchImpl = fetch,
  sleep = (ms) => new Promise((r) => setTimeout(r, ms)),
  now = () => Date.now()
} = {}) {
  if (!userAgent) throw new Error("userAgent is verplicht");
  const robots = /* @__PURE__ */ new Map();
  const laatste = /* @__PURE__ */ new Map();
  async function wacht(origin, pauze) {
    const vorige = laatste.get(origin);
    if (vorige != null) {
      const rest = vorige + pauze - now();
      if (rest > 0) await sleep(rest);
    }
  }
  async function robotsVoor(origin) {
    if (robots.has(origin)) return robots.get(origin);
    let uitkomst;
    try {
      const res = await fetchImpl(origin + "/robots.txt", {
        headers: { "user-agent": userAgent },
        redirect: "follow",
        signal: AbortSignal.timeout(timeoutMs)
      });
      if (res.ok) uitkomst = { groepen: parseRobots(await res.text()) };
      else if (res.status >= 400 && res.status < 500) uitkomst = { groepen: [] };
      else uitkomst = { onbereikbaar: true };
    } catch {
      uitkomst = { onbereikbaar: true };
    }
    laatste.set(origin, now());
    robots.set(origin, uitkomst);
    return uitkomst;
  }
  async function get(url, { etag, lastModified } = {}) {
    let u;
    try {
      u = new URL(url);
    } catch {
      return { status: 0, reden: "ongeldige-url" };
    }
    if (u.protocol !== "https:" && u.protocol !== "http:") return { status: 0, reden: "ongeldige-url" };
    const rb = await robotsVoor(u.origin);
    if (rb.onbereikbaar) return { status: 0, reden: "robots-onbereikbaar" };
    if (!isAllowed(rb.groepen, userAgent, u.pathname + u.search)) return { status: 0, reden: "robots" };
    const cd = crawlDelay(rb.groepen, userAgent);
    const pauze = Math.max(minWachttijdMs, cd != null ? cd * 1e3 : 0);
    if (pauze > maxWachttijdMs) return { status: 0, reden: "crawl-delay" };
    await wacht(u.origin, pauze);
    const headers = {
      "user-agent": userAgent,
      accept: "text/html,application/xhtml+xml",
      "accept-language": "nl,en;q=0.8"
    };
    if (etag) headers["if-none-match"] = etag;
    if (lastModified) headers["if-modified-since"] = lastModified;
    let res;
    try {
      res = await fetchImpl(u.href, { headers, redirect: "follow", signal: AbortSignal.timeout(timeoutMs) });
    } catch {
      laatste.set(u.origin, now());
      return { status: 0, reden: "netwerk" };
    }
    laatste.set(u.origin, now());
    if (res.status === 304) return { status: 304 };
    if (res.status === 401 || res.status === 403 || res.status === 429) {
      return { status: res.status, reden: "geweigerd", retryAfter: res.headers.get("retry-after") };
    }
    if (!res.ok) return { status: res.status, reden: "http" };
    const soort = res.headers.get("content-type") || "";
    if (soort && !/html|xml/i.test(soort)) return { status: res.status, reden: "geen-html" };
    const html = await res.text();
    if (html.length > 3e6) return { status: res.status, reden: "te-groot" };
    return {
      status: 200,
      html,
      url: res.url || u.href,
      etag: res.headers.get("etag"),
      lastModified: res.headers.get("last-modified")
    };
  }
  return { get };
}

// src/run.mjs
import * as cheerio2 from "cheerio";

// src/extract.mjs
import * as cheerio from "cheerio";
var WOONTYPES = /* @__PURE__ */ new Set(["Apartment", "House", "SingleFamilyResidence", "Residence", "Accommodation", "Room", "RealEstateListing", "Product", "ApartmentComplex"]);
var PRIJS = /€\s*\d[\d.,]*/;
var OVERSLAAN = /^(script|style|noscript|svg|template|head)$/;
function tekstVan(el) {
  const delen = [];
  (function loop(n) {
    if (n.type === "text") delen.push(n.data);
    else if (n.type === "tag" && !OVERSLAAN.test(n.name)) {
      for (const c of n.children || []) loop(c);
      delen.push(" ");
    }
  })(el);
  return delen.join(" ").replace(/\s+/g, " ").trim();
}
function absoluut(href, basis) {
  if (!href || /^(#|javascript:|mailto:|tel:)/i.test(href.trim())) return null;
  try {
    return new URL(href, basis).href;
  } catch {
    return null;
  }
}
function metSelectors($, basis, sel) {
  const uit2 = [];
  $(sel.item).each((_, el) => {
    const $el = $(el);
    const kies = (s) => s ? tekstVan($el.find(s).get(0) || { type: "text", data: "" }) : "";
    const $link = sel.link ? $el.find(sel.link).first() : $el.is("a[href]") ? $el : $el.find("a[href]").first();
    const url = absoluut($link.attr("href"), basis);
    if (!url) return;
    uit2.push({
      url,
      titel: kies(sel.titel) || tekstVan($link.get(0)),
      prijsTekst: kies(sel.prijs),
      oppervlakTekst: kies(sel.oppervlak),
      kamersTekst: kies(sel.kamers),
      stad: kies(sel.stad),
      tekst: tekstVan(el)
    });
  });
  return uit2;
}
function verzamelLd(n, uit2, diepte = 0) {
  if (!n || diepte > 8) return;
  if (Array.isArray(n)) {
    for (const x of n) verzamelLd(x, uit2, diepte + 1);
    return;
  }
  if (typeof n !== "object") return;
  for (const k of ["@graph", "itemListElement", "mainEntity"]) if (n[k]) verzamelLd(n[k], uit2, diepte + 1);
  if (n.item && typeof n.item === "object") verzamelLd(n.item, uit2, diepte + 1);
  if (n.itemOffered && typeof n.itemOffered === "object") {
    const io = { ...n.itemOffered };
    if (!io.offers) io.offers = { price: n.price };
    if (!io.url) io.url = n.url;
    verzamelLd(io, uit2, diepte + 1);
  }
  const types = [].concat(n["@type"] || []).map(String);
  if (types.some((t) => WOONTYPES.has(t))) uit2.push(n);
}
var getal = (v) => {
  if (v == null) return null;
  if (typeof v === "object") return getal(v.value ?? v.price);
  const n = Number(String(v).replace(/[^\d.,]/g, "").replace(/[.,]\d{2}$/, "").replace(/[.,]/g, ""));
  return Number.isFinite(n) && n > 0 ? n : null;
};
function uitJsonLd($, basis) {
  const knopen = [];
  $('script[type="application/ld+json"]').each((_, s) => {
    try {
      verzamelLd(JSON.parse($(s).contents().text()), knopen);
    } catch {
    }
  });
  const uit2 = [];
  for (const n of knopen) {
    const url = absoluut(n.url || n["@id"], basis);
    const aanbod = Array.isArray(n.offers) ? n.offers[0] : n.offers;
    const huur = getal(aanbod && (aanbod.price ?? aanbod.priceSpecification)) ?? getal(n.price);
    if (!url || !huur) continue;
    const adres = n.address && typeof n.address === "object" ? n.address : {};
    uit2.push({
      url,
      huur,
      titel: n.name || adres.streetAddress || "",
      stad: adres.addressLocality || "",
      postcode: adres.postalCode || "",
      m2: getal(n.floorSize),
      kamers: getal(n.numberOfRooms) ?? (getal(n.numberOfBedrooms) != null ? getal(n.numberOfBedrooms) + 1 : null),
      tekst: [n.name, typeof n.address === "string" ? n.address : "", n.description ? String(n.description).slice(0, 300) : ""].join(" ")
    });
  }
  return uit2;
}
function uitKaarten($, basis) {
  const host = new URL(basis).host;
  const uit2 = [];
  $("body *").each((_, el) => {
    if (el.type !== "tag" || OVERSLAAN.test(el.name)) return;
    const kort = $(el).text();
    if (kort.length > 60 || !PRIJS.test(kort.replace(/\s+/g, " "))) return;
    if ($(el).closest("nav,header,footer,aside,form").length) return;
    let kaart = el;
    let gevonden = null;
    for (let i = 0; i < 7 && kaart && kaart.type === "tag" && kaart.name !== "body"; i++, kaart = kaart.parent) {
      const $k2 = $(kaart);
      if ($k2.is("a[href]") || $k2.find("a[href]").length) {
        gevonden = kaart;
        break;
      }
    }
    if (!gevonden) return;
    const $k = $(gevonden);
    const tekst = tekstVan(gevonden);
    const links = $k.is("a[href]") ? $k : $k.find("a[href]");
    if (tekst.length > 1500 || links.length > 12) return;
    if (!$k.find("h1,h2,h3,h4,h5").length && !/\d\s*m\s?(?:²|2)|kamer|room/i.test(tekst)) return;
    const $kop = $k.find("h1,h2,h3,h4,h5,[class*=title],[class*=titel],[class*=address],[class*=adres],[class*=street],[class*=straat]").first();
    let $link = $kop.find("a[href]").first();
    if (!$link.length) $link = $kop.closest("a[href]");
    if (!$link.length) $link = links.filter((_2, a) => !!absoluut($(a).attr("href"), basis)).first();
    const url = absoluut($link.attr("href"), basis);
    if (!url) return;
    try {
      if (new URL(url).host !== host) return;
    } catch {
      return;
    }
    const titel = ($kop.length ? tekstVan($kop.get(0)) : "") || $link.attr("title") || tekstVan($link.get(0)) || $k.find("img[alt]").attr("alt") || "";
    uit2.push({ url, titel: titel.replace(PRIJS, "").trim(), tekst });
  });
  return uit2;
}
function uitLinkgroepen($, basis) {
  const b2 = new URL(basis);
  const basisPad = b2.pathname.replace(/\/$/, "");
  const groepen = /* @__PURE__ */ new Map();
  const padVan = (a) => {
    const url = absoluut($(a).attr("href"), basis);
    if (!url) return null;
    let u;
    try {
      u = new URL(url);
    } catch {
      return null;
    }
    if (u.host !== b2.host) return null;
    const pad = u.pathname.replace(/\/$/, "");
    if (!pad || pad === basisPad || /\.(jpe?g|png|webp|gif|pdf|svg)$/i.test(pad) || /\/(page|pagina|p)\/\d+$/i.test(pad)) return null;
    return { pad, url: u.origin + u.pathname + u.search };
  };
  $("a[href]").each((_, a) => {
    if ($(a).closest("nav,header,footer,aside").length) return;
    const p = padVan(a);
    if (!p) return;
    const voor = p.pad.split("/").slice(0, -1).join("/") || "/";
    if (!groepen.has(voor)) groepen.set(voor, /* @__PURE__ */ new Map());
    const g = groepen.get(voor);
    if (!g.has(p.pad) && g.size < 200) g.set(p.pad, { el: a, url: p.url });
  });
  const HEEFT_PRIJS = /€\s*\d|\d{3}(?:[.,]-)?\s*(?:p\/m|p\.m\.|per maand|\/\s?mnd|\/\s?maand)/i;
  let beste = [];
  for (const g of groepen.values()) {
    if (g.size < 3) continue;
    const aantalIn = (el) => {
      const s = /* @__PURE__ */ new Set();
      $(el).find("a[href]").each((_, a) => {
        const p = padVan(a);
        if (p && g.has(p.pad)) s.add(p.pad);
      });
      return s.size;
    };
    const kaarten = [];
    for (const { el, url } of g.values()) {
      let k = el;
      while (k.parent && k.parent.type === "tag" && k.parent.name !== "body" && k.parent.name !== "html" && aantalIn(k.parent) <= 1) k = k.parent;
      const tekst = tekstVan(k);
      if (tekst.length > 1500 || !HEEFT_PRIJS.test(tekst)) continue;
      const $k = $(k);
      const $kop = $k.find("h1,h2,h3,h4,h5,[class*=title],[class*=titel],[class*=address],[class*=adres],[class*=street],[class*=straat]").first();
      const voorPrijs = tekst.split(/€|\d{3}(?:[.,]-)?\s*p\/m/)[0].trim();
      const slug = decodeURIComponent(url.split("?")[0].split("/").filter(Boolean).pop() || "").replace(/[-_]+/g, " ");
      const titel = ($kop.length ? tekstVan($kop.get(0)) : "") || $(el).attr("title") || (voorPrijs.length >= 5 && voorPrijs.length <= 110 ? voorPrijs : "") || $k.find("img[alt]").attr("alt") || slug;
      kaarten.push({ url, titel: titel.replace(PRIJS, "").trim(), tekst });
    }
    if (kaarten.length >= 3 && kaarten.length > beste.length) beste = kaarten;
  }
  return beste;
}
function extract(html, basisUrl, bron = {}) {
  const $ = cheerio.load(html);
  let methode = "geen";
  let ruw = [];
  if (bron.selectors && bron.selectors.item) {
    ruw = metSelectors($, basisUrl, bron.selectors);
    methode = "selectors";
  }
  if (!ruw.length) {
    ruw = uitJsonLd($, basisUrl);
    if (ruw.length) methode = "json-ld";
  }
  if (!ruw.length) {
    ruw = uitKaarten($, basisUrl);
    if (ruw.length) methode = "automatisch";
  }
  if (ruw.length < 3) {
    const groep = uitLinkgroepen($, basisUrl);
    if (groep.length > ruw.length) {
      ruw = groep;
      methode = "linkgroep";
    }
  }
  const gezien = /* @__PURE__ */ new Set();
  ruw = ruw.filter((r) => {
    const k = r.url.split("#")[0];
    if (gezien.has(k) || k === basisUrl.split("#")[0]) return false;
    gezien.add(k);
    return true;
  });
  return { methode: ruw.length ? methode : "geen", ruw };
}

// src/normalize.mjs
import { createHash } from "node:crypto";
var PLAATSEN = ["Nieuwerkerk aan den IJssel", "Ouderkerk aan de Amstel", "Capelle aan den IJssel", "Krimpen aan den IJssel", "Alphen aan den Rijn", "Berkel en Rodenrijs", "Koog aan de Zaan", "Roelofarendsveen", "Geertruidenberg", "Kootwijkerbroek", "Nieuw-Amsterdam", "'s-Gravenzande", "Bergen op Zoom", "Berkel-Enschot", "Hellevoetsluis", "Oud-Beijerland", "Raamsdonksveer", "Sint-Oedenrode", "Son en Breugel", "'s-Heerenberg", "Anna Paulowna", "Bergschenhoek", "Biddinghuizen", "Heerhugowaard", "Honselersdijk", "Lichtenvoorde", "Almere-Haven", "Badhoevedorp", "Bovenkarspel", "Duivendrecht", "Hilvarenbeek", "IJsselmuiden", "Klazienaveen", "Leidschendam", "Middelharnis", "Monnickendam", "Musselkanaal", "Nieuw-Vennep", "Scherpenzeel", "Valkenswaard", "Barendrecht", "Berg en Dal", "Bloemendaal", "Dedemsvaart", "Eelderwolde", "Grootebroek", "Haaksbergen", "Hoogerheide", "Hoogkarspel", "IJsselstein", "Julianadorp", "Kaatsheuvel", "Kraggenburg", "Kudelstaart", "Nieuwleusen", "Papendrecht", "Paterswolde", "Prinsenbeek", "Schoonebeek", "Spijkenisse", "Stadskanaal", "Steenbergen", "Swifterbant", "Vlaardingen", "Voorschoten", "Voorthuizen", "Vriezenveen", "Waddinxveen", "Westervoort", "Winterswijk", "Zevenbergen", "Zevenhuizen", "Zwijndrecht", "Amersfoort", "Amstelhoek", "Amstelveen", "Appingedam", "Assendelft", "Beekbergen", "Bodegraven", "Bunschoten", "Den Helder", "Diepenheim", "Doetinchem", "Driebergen", "Etten-Leur", "Gendringen", "Genemuiden", "Glanerbrug", "Hardenberg", "Harderwijk", "Heerenveen", "Hengevelde", "Hoenderloo", "Hoevelaken", "Kwintsheul", "Leeuwarden", "Leiderdorp", "Maastricht", "Middelburg", "Middelstum", "Muiderberg", "Nieuwegein", "Nistelrode", "Oegstgeest", "Oisterwijk", "Oosterbeek", "Oosterhout", "Poortugaal", "Ravenstein", "Ridderkerk", "Roosendaal", "Sassenheim", "Sliedrecht", "Spakenburg", "Steenderen", "Teteringen", "Valkenburg", "Varsseveld", "Veenendaal", "Vlissingen", "Vollenhove", "Wageningen", "Wateringen", "Wildervank", "Winschoten", "Wormerveer", "Woudenberg", "Zaltbommel", "Zoetermeer", "Zwanenburg", "Zwartsluis", "Amsterdam", "Apeldoorn", "Barneveld", "Beuningen", "Beverwijk", "Bilthoven", "Bleiswijk", "Breukelen", "Castricum", "Coevorden", "Culemborg", "Den Bosch", "Dordrecht", "Eindhoven", "Emmeloord", "Enkhuizen", "Giethoorn", "Gorinchem", "Groesbeek", "Groningen", "Halsteren", "Harlingen", "Heemskerk", "Heemstede", "Hilversum", "Hoofddorp", "Hoogeveen", "Hoogezand", "Hoogvliet", "Krommenie", "Landgraaf", "Landsmeer", "Maarheeze", "Maassluis", "Marknesse", "Medemblik", "Mijdrecht", "Naaldwijk", "Nieuwkoop", "Nijverdal", "Noordwijk", "Oldenzaal", "Panningen", "Pijnacker", "Purmerend", "Rotterdam", "Rozenburg", "Schijndel", "Staphorst", "Steenwijk", "Terneuzen", "Tubbergen", "Ulvenhout", "Veldhoven", "Vinkeveen", "Warnsveld", "Wassenaar", "Zandvoort", "Zierikzee", "Zuidbroek", "Zuidlaren", "Aalsmeer", "Bennekom", "Bernheze", "Breezand", "Brunssum", "Delfzijl", "Den Haag", "Denekamp", "Deventer", "Drachten", "Eibergen", "Enschede", "Franeker", "Garderen", "Harskamp", "Hillegom", "IJmuiden", "Kerkrade", "Lelystad", "Lunteren", "Maarssen", "Maasland", "Meerssen", "Nijmegen", "Nootdorp", "Nunspeet", "Oirschot", "Oostzaan", "Reeuwijk", "Rijswijk", "Rockanje", "Roermond", "Rosmalen", "Schiedam", "Ter Apel", "Tynaarlo", "Udenhout", "Ugchelen", "Uitgeest", "Uithoorn", "Volendam", "Voorburg", "Voorhout", "Waalwijk", "Wintelre", "Zaandijk", "Zeewolde", "Zevenaar", "Zuidhorn", "Abcoude", "Alkmaar", "Bathmen", "Berghem", "Blokker", "Borculo", "Boskoop", "Boxmeer", "Brielle", "Brummen", "Dalfsen", "De Bilt", "De Lier", "Dronten", "Eerbeek", "Elspeet", "Geldrop", "Gorssel", "Groenlo", "Haarlem", "Halfweg", "Heelsum", "Heerlen", "Helmond", "Hengelo", "Hierden", "Huissen", "Katwijk", "Leerdam", "Leusden", "Markelo", "Naarden", "Nijkerk", "Otterlo", "Rijssen", "Rucphen", "Schagen", "Sittard", "Someren", "Tegelen", "Tilburg", "Utrecht", "Vaassen", "Veendam", "Wierden", "Wijchen", "Woerden", "Wolvega", "Zaandam", "Zundert", "Zutphen", "Aalten", "Aduard", "Almelo", "Almere", "Arnhem", "Beilen", "Bemmel", "Bladel", "Borger", "Boxtel", "Bunnik", "Burgum", "Bussum", "Delden", "Deurne", "Diemen", "Dieren", "Dokkum", "Dongen", "Drunen", "Druten", "Duiven", "Eersel", "Elburg", "Ermelo", "Geleen", "Gennep", "Gieten", "Goirle", "Hattem", "Heerde", "Heesch", "Heiloo", "Holten", "Houten", "Huizen", "Kampen", "Leiden", "Lemmer", "Limmen", "Lochem", "Losser", "Malden", "Meppel", "Mierlo", "Nuenen", "Raalte", "Renkum", "Reusel", "Rheden", "Rhenen", "Ruurlo", "Tholen", "Twello", "Veghel", "Velsen", "Venray", "Vianen", "Vorden", "Waalre", "Winsum", "Wormer", "Zelhem", "Zwolle", "Assen", "Asten", "Baarn", "Bedum", "Breda", "Budel", "Cuijk", "Delft", "Didam", "Doorn", "Eelde", "Emmen", "Gilze", "Gouda", "Haren", "Heeze", "Heino", "Hoorn", "Hulst", "Joure", "Lisse", "Neede", "Ommen", "Peize", "Rhoon", "Rijen", "Roden", "Sneek", "Soest", "Vaals", "Venlo", "Vught", "Weert", "Weesp", "Wezep", "Wijhe", "Zeist", "Zwaag", "Edam", "Goes", "Norg", "Olst", "Tiel", "Uden", "Ulft", "Velp", "Wehl", "Wouw", "Ede", "Oss", "Urk"];
var ANDERS = { "'s-gravenhage": "Den Haag", "s-gravenhage": "Den Haag", "s gravenhage": "Den Haag", "the hague": "Den Haag", "'s-hertogenbosch": "Den Bosch", "s-hertogenbosch": "Den Bosch", "s hertogenbosch": "Den Bosch" };
var sleutel = (s) => String(s || "").toLowerCase().replace(/[’`]/g, "'").replace(/\s+/g, " ").trim();
var OPNAAM = new Map(PLAATSEN.map((p) => [sleutel(p), p]));
for (const [k, v] of Object.entries(ANDERS)) OPNAAM.set(k, v);
var esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
var PLAATS_RE = new RegExp("(?<![\\p{L}\\d-])(" + [...OPNAAM.keys()].sort((a, b2) => b2.length - a.length).map((k) => esc(k).replace(/[ -]/g, "[ -]")).join("|") + ")(?![\\p{L}\\d]|-[\\p{L}])", "giu");
function plaatsenIn(tekst) {
  const uit2 = [];
  for (const m of String(tekst || "").replace(/[’`]/g, "'").matchAll(PLAATS_RE)) {
    const naam = OPNAAM.get(sleutel(m[1]).replace(/-/g, " ")) || OPNAAM.get(sleutel(m[1]));
    if (naam) uit2.push(naam);
  }
  return uit2;
}
var netjes = (s) => s.split(/([ -])/).map((d) => /^(aan|op|en|den|de|het|ter|van|bij)$/i.test(d) ? d.toLowerCase() : d.charAt(0).toUpperCase() + d.slice(1).toLowerCase()).join("");
function bepaalStad({ titel = "", tekst = "", url = "", bronStad = "" } = {}) {
  let pad = "";
  try {
    pad = decodeURIComponent(new URL(url).pathname).toLowerCase();
  } catch {
  }
  const stukken = pad.split("/").filter(Boolean);
  for (const st of stukken) {
    const naam = OPNAAM.get(sleutel(st)) || OPNAAM.get(sleutel(st.replace(/-/g, " ")));
    if (naam) return naam;
  }
  const alles = titel + " " + tekst;
  const pc = alles.match(/\b\d{4}\s?[A-Z]{2}\b[\s,]+((?:[A-Z'][\p{L}'’-]+)(?:\s(?:aan|op|en|den|de|het|ter|bij)\s[\p{L}'’-]+|\s[A-Z][\p{L}'’-]+){0,3})/u);
  if (pc) {
    const bekend = plaatsenIn(pc[1])[0];
    if (bekend) return bekend;
    const eerste = pc[1].split(/\s(?=Appartement|Woning|Huis|Studio|Kamer|Te\b|Huur|Nieuw|Beschikbaar)/)[0].trim();
    if (eerste.length >= 3 && eerste.length <= 30) return eerste;
  }
  const inTitel = plaatsenIn(titel);
  if (inTitel.length) return inTitel[inTitel.length - 1];
  for (const st of stukken) {
    const m = st.match(/^([a-z'-]+?)-\d{4}[a-z]{2}-/);
    if (m) return OPNAAM.get(sleutel(m[1])) || OPNAAM.get(sleutel(m[1].replace(/-/g, " "))) || netjes(m[1].replace(/-/g, " "));
  }
  const inPad = plaatsenIn(stukken.join(" / ").replace(/-/g, " "));
  if (inPad.length) return inPad[0];
  const inTekst = plaatsenIn(tekst);
  if (inTekst.length) return inTekst[0];
  return bronStad || "";
}
function parsePrijs(tekst) {
  let eerste = null;
  for (const m of String(tekst || "").matchAll(/€\s*(\d[\d.,\s]*)/g)) {
    let s = m[1].replace(/\s/g, "").replace(/[.,]+$/, "");
    s = s.replace(/[.,]\d{2}$/, "");
    s = s.replace(/[.,]/g, "");
    const n = Number(s);
    if (!Number.isFinite(n) || n <= 0) continue;
    if (eerste == null) eerste = n;
    if (n >= 150 && n <= 15e3) return n;
  }
  if (eerste == null) {
    const m = String(tekst || "").match(/(\d{1,2}[.,]\d{3}|\d{3,4})(?:[.,]-|,\d{2})?\s*(?:p\/m|p\.m\.|per maand|\/\s?mnd|\/\s?maand)/i);
    if (m) eerste = Number(m[1].replace(/[.,]/g, ""));
  }
  return eerste;
}
function nettoTitel(titel) {
  let t = String(titel || "").replace(/\s+/g, " ").trim();
  t = t.replace(/^(?:(?:nieuw|new|beschikbaar|available|te huur|for rent|top|tip)\b[\s\-–:|!]*)+/i, "");
  t = t.replace(/^(?:appartement|apartment|woning|woonhuis|huis|studio|kamer|bovenwoning|benedenwoning|maisonnette)\s+(?:te huur\s+)?(?=\S.{3})/i, "");
  t = t.replace(/^(?:per:?\s*)?(?:direct\b|\d{1,2}[\s\-\/][a-z0-9]+[\s\-\/]\d{2,4})\s*/i, "");
  const knip = t.search(/\s(?:[-–|]\s)?(?:€|Soort object|Woonoppervlakte|Servicekosten|Huurprijs|per maand|p\/m|\d{1,4}\s?m(?:²|2)\b|\d{1,2}\s?(?:slaap)?kamers?\b)/i);
  if (knip >= 5) t = t.slice(0, knip);
  return t.replace(/[\s\-–|,]+$/, "").trim();
}
function parseOppervlak(tekst) {
  const m = String(tekst || "").match(/(\d{1,4})(?:[.,]\d+)?\s*m\s?(?:²|2|\^2)(?![\d])/i);
  return m ? Number(m[1]) : null;
}
function parseKamers(tekst) {
  const t = String(tekst || "");
  const k = t.match(/(\d{1,2})\s*[- ]?\s*(?:kamers?\b|kamer(?=[a-z])|rooms?\b)/i);
  if (k) return Number(k[1]);
  const s = t.match(/(\d{1,2})\s*(?:slaapkamers?|bedrooms?)\b/i);
  return s ? Number(s[1]) + 1 : null;
}
function bepaalType(tekst) {
  const t = String(tekst || "").toLowerCase();
  if (/\bstudio\b/.test(t)) return "Studio";
  if (/\b(kamer te huur|studentenkamer|room for rent)\b/.test(t) || /^kamer\b/.test(t) || /(?<![\d-]\s?)\bkamer\b(?!\s?-?appartement)/.test(t)) return "Kamer";
  if (/\b(appartement|apartment|flat|bovenwoning|benedenwoning|maisonnette|penthouse)\b/.test(t) || /\d\s*-?\s*kamerappartement/.test(t)) return "Appartement";
  if (/\b(woonhuis|eengezinswoning|tussenwoning|hoekwoning|villa|house|huis)\b/.test(t)) return "Huis";
  return "Appartement";
}
function bepaalOplevering(tekst) {
  const t = String(tekst || "").toLowerCase();
  if (/gemeubileerd|furnished/.test(t) && !/ongemeubileerd|unfurnished/.test(t)) return "Gemeubileerd";
  if (/gestoffeerd|upholstered/.test(t)) return "Gestoffeerd";
  if (/\bkaal\b|ongemeubileerd|unfurnished|\bshell\b/.test(t)) return "Kaal";
  return "";
}
function canonieleUrl(url) {
  const u = new URL(url);
  u.hash = "";
  for (const k of [...u.searchParams.keys()]) {
    if (/^(utm_|fbclid|gclid|ref$|source$)/i.test(k)) u.searchParams.delete(k);
  }
  return u.href;
}
function idVoor(url) {
  return createHash("sha1").update(canonieleUrl(url)).digest("hex").slice(0, 16);
}
var schoon = (s, max) => String(s || "").replace(/\s+/g, " ").trim().slice(0, max);
function normaliseer(ruw, bron) {
  if (!ruw || !ruw.url) return null;
  let url;
  try {
    url = canonieleUrl(ruw.url);
  } catch {
    return null;
  }
  const alles = [ruw.titel, ruw.tekst].filter(Boolean).join(" ");
  const huur = ruw.huur != null ? Math.round(Number(ruw.huur)) : parsePrijs(ruw.prijsTekst || alles);
  if (!huur || huur < 150 || huur > 15e3) return null;
  let pad = "";
  try {
    pad = decodeURIComponent(new URL(url).pathname).toLowerCase();
  } catch {
    return null;
  }
  if (/\/(diensten|investeren|verhuren|mijn-woning-verhuren|aankoop|verkoop|verkopen|contact|over-ons|nieuws|blog|vacatures|bedrijfsaanbod|bedrijfsruimte|huurders)(\/|$)/.test(pad)) return null;
  let titel = schoon(nettoTitel(ruw.titel) || ruw.titel, 120);
  if (!titel || /^(bekijk|lees meer|meer info|meer informatie|details|klik hier)\b/i.test(titel)) {
    const slug = (pad.split("/").filter(Boolean).pop() || "").replace(/[-_]+/g, " ").replace(/\b[0-9a-f]{16,}\b/g, "").trim();
    titel = schoon(slug.replace(/(^|\s)\p{L}/gu, (c) => c.toUpperCase()), 120);
  }
  if (!titel || /^(ons|onze|hulp nodig|bereken|waarom|over ons|welkom)\b/i.test(titel)) return null;
  if (/\b(verhuurd|verkocht|onder optie|bezichtiging vol|rented|under option)\b/i.test(alles)) return null;
  const postcode = (alles.match(/\b(\d{4})\s?([A-Z]{2})\b/) || [])[0] || ruw.postcode || "";
  return {
    id: idVoor(url),
    url,
    titel,
    stad: schoon(ruw.stad, 60) || bepaalStad({ titel: ruw.titel || "", tekst: ruw.tekst || "", url, bronStad: bron.stad || "" }),
    wijk: schoon(ruw.wijk, 60),
    postcode: schoon(postcode, 7),
    huur,
    m2: ruw.m2 != null ? Math.round(Number(ruw.m2)) || null : parseOppervlak(ruw.oppervlakTekst || alles),
    kamers: ruw.kamers != null ? Math.round(Number(ruw.kamers)) || null : parseKamers(ruw.kamersTekst || alles),
    type: bepaalType((ruw.titel || titel) + " " + url),
    oplevering: bepaalOplevering(alles),
    bron: bron.naam
  };
}

// src/run.mjs
var legeStaat = () => ({ woningen: {}, bronnen: {}, bijgewerkt: null });
var UUR = 36e5;
var HREF_STERK = /(huuraanbod|huurwoning|woningaanbod|te-huur|tehuur|for-rent|rentals?\b|huur-aanbod|aanbod\/huur|huren)/i;
var HREF_ZWAK = /(aanbod|woningen|huur|properties|listings|objecten|zoeken|search)/i;
var TEKST_GOED = /(huuraanbod|huurwoningen|woningaanbod|te huur|aanbod|woningen|for rent|rentals|ik zoek|huren|find a home|properties)/i;
var NIET = /(verhuren|verhuur-uw|uw-woning|aanmelden|inschrijven|contact|over-ons|about|nieuws|news|blog|koop|kopen|verkoop|taxatie|vacature|login|inloggen|privacy|voorwaarden|faq|beheer|hypothe|\.(pdf|jpg|png|zip)$|^mailto:|^tel:)/i;
function aanbodLinks(html, basis) {
  const $ = cheerio2.load(html);
  const host = new URL(basis).host;
  const score = /* @__PURE__ */ new Map();
  $("a[href]").each((_, a) => {
    const href = String($(a).attr("href") || "").trim();
    const tekst = $(a).text().replace(/\s+/g, " ").trim().slice(0, 80);
    if (!href || href.startsWith("#") || NIET.test(href) || NIET.test(tekst)) return;
    let u;
    try {
      u = new URL(href, basis);
    } catch {
      return;
    }
    if (u.host !== host || u.pathname.split("/").filter(Boolean).length > 3) return;
    const pad = u.pathname + u.search;
    let s = 0;
    if (HREF_STERK.test(pad)) s += 3;
    else if (HREF_ZWAK.test(pad)) s += 1;
    if (TEKST_GOED.test(tekst)) s += 2;
    if (s < 2) return;
    let sleutel2;
    try {
      sleutel2 = canonieleUrl(u.href);
    } catch {
      return;
    }
    if (sleutel2 === canonieleUrl(basis)) return;
    score.set(sleutel2, Math.max(score.get(sleutel2) || 0, s));
  });
  return [...score.entries()].sort((a, b2) => b2[1] - a[1]).slice(0, 3).map(([u]) => u);
}
async function runScrape({ bronnen, opslag: opslag2, fetcher: fetcher2, budgetMs = 22e3, bewaarDagen = 14, maxWoningen = 5e3, gelijktijdig = 1, minBronIntervalMs = 0, now = () => Date.now(), opNul = null }) {
  const start = now();
  const staat2 = await opslag2.laad() || legeStaat();
  staat2.woningen ||= {};
  staat2.bronnen ||= {};
  const nieuw = [];
  const verslag = [];
  const volgorde = new Map(bronnen.map((b2, i) => [b2.naam, i]));
  function slaOp(bron, info, ruw, teller) {
    for (const r of ruw) {
      const w = normaliseer(r, bron);
      if (!w) continue;
      teller.gevonden++;
      const bestaand = staat2.woningen[w.id];
      const nu2 = new Date(now()).toISOString();
      if (bestaand) {
        staat2.woningen[w.id] = { ...bestaand, ...w, eerstGezien: bestaand.eerstGezien, laatstGezien: nu2 };
      } else {
        staat2.woningen[w.id] = { ...w, eerstGezien: nu2, laatstGezien: nu2, melden: info.basis === true };
        nieuw.push(staat2.woningen[w.id]);
        teller.nieuw++;
      }
    }
  }
  const telBruikbaar = (ruw, bron) => ruw.reduce((n, r) => n + (normaliseer(r, bron) ? 1 : 0), 0);
  function geweigerd(info, res) {
    const sec = Number(res.retryAfter);
    info.pauzeTot = now() + (Number.isFinite(sec) && sec > 0 ? Math.min(sec * 1e3, 24 * UUR) : 6 * UUR);
  }
  async function meldNul(bron, url, html, extra) {
    if (opNul) {
      try {
        await opNul(bron, url, html, extra);
      } catch {
      }
    }
  }
  async function ontdek(bron, info, teller) {
    const res = await fetcher2.get(bron.start);
    if (res.status !== 200) {
      if (res.reden === "geweigerd") geweigerd(info, res);
      return res.reden || "fout";
    }
    const basis = res.url || bron.start;
    let beste = { url: basis, uit: extract(res.html, basis, bron) };
    let besteAantal = telBruikbaar(beste.uit.ruw, bron);
    for (const link of aanbodLinks(res.html, basis)) {
      const r = await fetcher2.get(link);
      if (r.status !== 200) continue;
      const uit2 = extract(r.html, r.url || link, bron);
      const n = telBruikbaar(uit2.ruw, bron);
      if (n > besteAantal) {
        beste = { url: r.url || link, uit: uit2 };
        besteAantal = n;
      }
    }
    if (besteAantal < 1) {
      info.ontdekNa = now() + 6 * UUR;
      await meldNul(bron, basis, res.html, { methode: "ontdekken", kaarten: 0, geprobeerd: aanbodLinks(res.html, basis) });
      return "geen-aanbod-gevonden";
    }
    info.gevondenUrl = beste.url;
    info.nulRondes = 0;
    teller.methode = beste.uit.methode;
    slaOp(bron, info, beste.uit.ruw, teller);
    return "ok";
  }
  async function doeBron(bron) {
    const info = staat2.bronnen[bron.naam] ||= { paginas: {} };
    info.paginas ||= {};
    if (info.pauzeTot && info.pauzeTot > now()) return verslag.push({ bron: bron.naam, status: "gepauzeerd", tot: new Date(info.pauzeTot).toISOString() });
    if (minBronIntervalMs && info.laatst && now() - info.laatst < minBronIntervalMs) return;
    const teller = { gevonden: 0, nieuw: 0, methode: "" };
    let status2 = "ok";
    let urls = Array.isArray(bron.urls) && bron.urls.length ? bron.urls : null;
    if (!urls && info.gevondenUrl && (info.nulRondes || 0) < 30) urls = [info.gevondenUrl];
    if (!urls) {
      if (info.ontdekNa && info.ontdekNa > now()) return verslag.push({ bron: bron.naam, status: info.status || "geen-aanbod-gevonden", gevonden: 0, nieuw: 0 });
      delete info.gevondenUrl;
      status2 = await ontdek(bron, info, teller);
    } else {
      for (const url of urls) {
        if (now() - start > budgetMs) break;
        const pagina = info.paginas[url] ||= {};
        const res = await fetcher2.get(url, { etag: pagina.etag, lastModified: pagina.lastModified });
        if (res.status === 304) {
          status2 = "ongewijzigd";
          continue;
        }
        if (res.status !== 200) {
          status2 = res.reden || "fout";
          if (res.reden === "geweigerd") geweigerd(info, res);
          break;
        }
        pagina.etag = res.etag || null;
        pagina.lastModified = res.lastModified || null;
        const { methode, ruw } = extract(res.html, res.url || url, bron);
        teller.methode = methode;
        const voor = teller.gevonden;
        slaOp(bron, info, ruw, teller);
        if (status2 === "ok" && !ruw.length) status2 = "niets-herkend";
        if (teller.gevonden === voor) await meldNul(bron, url, res.html, { methode, kaarten: ruw.length, voorbeeld: ruw.slice(0, 5) });
      }
      if (status2 === "ok" || status2 === "niets-herkend") info.nulRondes = teller.gevonden ? 0 : (info.nulRondes || 0) + 1;
    }
    if ((status2 === "ok" || status2 === "ongewijzigd") && (teller.gevonden > 0 || info.basis)) info.basis = true;
    info.laatst = now();
    info.status = status2;
    if (status2 !== "ongewijzigd") info.gevonden = teller.gevonden;
    if (teller.methode) info.methode = teller.methode;
    verslag.push({ bron: bron.naam, status: status2, methode: teller.methode, gevonden: teller.gevonden, nieuw: teller.nieuw });
  }
  const rij = bronnen.filter((b2) => b2.actief && b2.naam && (Array.isArray(b2.urls) && b2.urls.length || b2.start));
  rij.sort((a, b2) => ((staat2.bronnen[a.naam] || {}).laatst || 0) - ((staat2.bronnen[b2.naam] || {}).laatst || 0));
  async function werker() {
    while (rij.length) {
      const bron = rij.shift();
      if (now() - start > budgetMs) {
        verslag.push({ bron: bron.naam, status: "volgende-ronde" });
        continue;
      }
      try {
        await doeBron(bron);
      } catch (e) {
        verslag.push({ bron: bron.naam, status: "fout", fout: String(e && e.message ? e.message : e) });
      }
    }
  }
  await Promise.all(Array.from({ length: Math.max(1, Math.min(gelijktijdig, rij.length || 1)) }, werker));
  verslag.sort((a, b2) => (volgorde.get(a.bron) ?? 0) - (volgorde.get(b2.bron) ?? 0));
  const grens = now() - bewaarDagen * 24 * UUR;
  for (const [id, w] of Object.entries(staat2.woningen)) {
    if (new Date(w.laatstGezien).getTime() < grens) delete staat2.woningen[id];
  }
  const ids = Object.keys(staat2.woningen);
  if (ids.length > maxWoningen) {
    ids.sort((a, b2) => staat2.woningen[a].laatstGezien.localeCompare(staat2.woningen[b2].laatstGezien));
    for (const id of ids.slice(0, ids.length - maxWoningen)) delete staat2.woningen[id];
  }
  staat2.bijgewerkt = new Date(now()).toISOString();
  await opslag2.bewaar(staat2);
  return { nieuw, verslag, totaal: Object.keys(staat2.woningen).length, duurMs: now() - start };
}

// src/opslag.mjs
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { dirname } from "node:path";
function bestandOpslag(pad) {
  return {
    async laad() {
      try {
        return JSON.parse(await readFile(pad, "utf8"));
      } catch {
        return null;
      }
    },
    async bewaar(s) {
      await mkdir(dirname(pad), { recursive: true });
      await writeFile(pad, JSON.stringify(s, null, 2));
    }
  };
}

// scrape.mjs
var env = process.env;
var site = env.SITE_URL || "";
var fetcher = createFetcher({ userAgent: `VooraanBot/0.2 (huurwoning-alerts; +${site}#bot)`, minWachttijdMs: instellingen.minWachttijdMs ?? 2500, timeoutMs: 15e3 });
var opslag = bestandOpslag("data/staat.json");
var uit = await runScrape({ bronnen: bronnen_default, opslag, fetcher, budgetMs: Number(env.BUDGET_MS || 3e5), bewaarDagen: instellingen.bewaarDagen ?? 14, maxWoningen: instellingen.maxWoningen ?? 2e4, gelijktijdig: instellingen.gelijktijdig ?? 8 });
var staat = await opslag.laad();
var nu = Date.now();
var vers = (w) => nu - new Date(w.laatstGezien).getTime() < 36 * 3600 * 1e3;
var woningen = Object.values(staat.woningen).filter(vers).map((w) => ({ id: w.id, titel: w.titel, stad: w.stad || "", type: w.type || "", huur: w.huur, m2: w.m2 || null, kamers: w.kamers || null, bron: w.bron, url: w.url, eerstGezien: w.eerstGezien, melden: w.melden !== false })).sort((a, b2) => a.eerstGezien < b2.eerstGezien ? 1 : -1);
var perBron = {};
for (const w of woningen) perBron[w.bron] = (perBron[w.bron] || 0) + 1;
var status = Object.fromEntries(uit.verslag.map((v) => [v.bron, v.status]));
var lijst = bronnen_default.map((b2) => ({ naam: b2.naam, aantal: perBron[b2.naam] || 0, status: status[b2.naam] || "" }));
mkdirSync("data", { recursive: true });
writeFileSync("data/woningen.json", JSON.stringify({ bijgewerkt: new Date(nu).toISOString(), gescand: bronnen_default.length, leveren: lijst.filter((b2) => b2.aantal > 0).length, bronnen: lijst, woningen }));
console.log(`${uit.nieuw.length} nieuw, ${woningen.length} woningen online, ${lijst.filter((b2) => b2.aantal > 0).length}/${bronnen_default.length} bronnen leveren, ${Math.round(uit.duurMs / 1e3)} s`);
for (const v of uit.verslag) if (v.status !== "ok") console.log(`  ${v.bron}: ${v.status}`);
