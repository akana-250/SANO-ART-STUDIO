/* SANO ART STUDIO: ibikoreshwa n'urubuga rushya na admin yarwo */
const SUPABASE_URL = "https://vjzyvmphofmjpktaaeuv.supabase.co";
const SUPABASE_KEY = "sb_publishable_Ud2G-dzmbrjEruAE6hvRpg_ahfLcaTL";
const BUCKET = "studio-media";
const db = window.supabase ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY) : null;

const item = (name, text, category) => ({ name, text: text || "", category: category || "", image: "", price: "" });
const section = (type, menu, title, text, items) => ({ type, menu, title, text: text || "", image: "", bg: "", color: "", hidden: false, items: items || [] });
const DEFAULTS = {
  v: 3,
  theme: { bg: "#ffffff", text: "#161616", button: "#c9a227", buttonText: "#161616" },
  name: "SANO ART STUDIO", logo: "", address: "", hours: "", instagram: "", facebook: "", tiktok: "", youtube: "",
  phones: "0780985577, 0798668685, 0722442021", email: "sanotech250@gmail.com", whatsapp: "250780985577",
  sections: [
    section("hero", "Home", "Creativity with distinction.", "Photography, video, fashion, graphic design and artistic decoration."),
    section("services", "Services", "What we do", "Choose what fits your occasion.", [
      item("Weddings", "Introduction, dowry and wedding ceremonies"), item("Other events", "Birthdays, baptisms, meetings and more"),
      item("Photography only", "In the studio or outdoors"), item("Video only", "Filming and editing"),
      item("Fashion design", "Clothing concepts that express your style"), item("Graphic design", "Visual identity and design"),
      item("Art & decoration", "Creativity and character for your space")]),
    section("photos", "Gallery", "Our photos", "Moments we have captured."),
    section("art", "Art", "Our art", "Fine art and artistic expression."),
    section("videos", "Videos", "Our videos"),
    section("shop", "Shop", "Shop", "Printed clothes and caps, picture frames and more.", [
      item("Printed clothes"), item("Printed caps"), item("Picture frames")]),
    section("cards", "About", "About us", "SANO ART STUDIO is a creative studio for photography, video, fashion, graphic design and artistic decoration. We capture your moments and turn your ideas into creative results."),
    section("cards", "", "How it works", "", [
      item("1. Book", "Choose your service and send us your request"), item("2. Confirm", "We contact you to agree on the date and details"),
      item("3. We create", "We shoot, film or design your project"), item("4. Receive", "You get your photos, video or order")])
  ]
};

// Content saved earlier in Kinyarwanda: translate only the untouched default texts.
const OLD = {
  "Ahabanza": "Home", "Serivisi": "Services", "Amafoto": "Gallery", "Iduka": "Shop",
  "Ni iki twagufasha uyu munsi?": "Creativity with distinction.",
  "Hitamo ibirori byawe, tukwereke ibyo tugukorera": "Photography, video, fashion, graphic design and artistic decoration.",
  "Serivisi zacu": "What we do", "Amafoto yacu": "Our photos", "Video zacu": "Our videos", "Video": "Videos",
  "Imyenda n'ingofero byanditseho, amakadire n'ibindi": "Printed clothes and caps, picture frames and more.",
  "Ubukwe": "Weddings", "Gusaba, gukwa, gusezerana": "Introduction, dowry and wedding ceremonies",
  "Ibindi birori": "Other events", "Isabukuru, batisimu, inama": "Birthdays, baptisms, meetings and more",
  "Video gusa": "Video only", "Gufata no gutunganya": "Filming and editing",
  "Amafoto gusa": "Photography only", "Muri studio cyangwa hanze": "In the studio or outdoors",
  "Imyenda yanditseho": "Printed clothes", "Ingofero yanditseho": "Printed caps", "Amakadire": "Picture frames"
};
const CATEGORY = { Ubukwe: "Wedding", Hanze: "Outdoor", Ibirori: "Events", Abana: "Kids", photography: "Photography", fashion: "Fashion", graphic: "Graphic design", art: "Art", other: "Other" };
const category = c => CATEGORY[c] || c || "";
function upgrade(data) {
  if (!(data.v >= 2)) translate(data);
  if (data.v < 3) { data.sections.push(...JSON.parse(JSON.stringify(DEFAULTS.sections.slice(-2)))); data.v = 3; }
  return data;
}
function translate(data) {
  const en = v => OLD[v] || v;
  data.sections.forEach(s => {
    s.menu = en(s.menu); s.title = en(s.title); s.text = en(s.text);
    s.items.forEach(i => {
      if (s.type === "photos") i.category = category(i.category);
      else { i.name = en(i.name); i.text = en(i.text); }
    });
  });
  const services = data.sections.find(s => s.type === "services");
  if (services) DEFAULTS.sections[1].items.slice(4).forEach(i => { if (!services.items.some(x => x.name === i.name)) services.items.push({ ...i }); });
  if (!data.sections.some(s => s.type === "art")) {
    const photos = data.sections.findIndex(s => s.type === "photos");
    const art = JSON.parse(JSON.stringify(DEFAULTS.sections[3]));
    if (photos >= 0) {
      art.items = data.sections[photos].items.filter(i => i.category === "Art");
      data.sections[photos].items = data.sections[photos].items.filter(i => i.category !== "Art");
    }
    data.sections.splice(photos >= 0 ? photos + 1 : data.sections.length, 0, art);
  }
  data.v = 2;
}

const TYPES = { hero: "Ahabanza", services: "Serivisi (amakarita)", photos: "Gallery: amafoto (afite ibyiciro)", art: "Art (ubugeni)", shop: "Iduka (ibicuruzwa)", videos: "Video (links za YouTube)", cards: "Amakarita asanzwe" };

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}
const isColor = v => /^#[0-9a-f]{6}$/i.test(v || "");
const isUrl = v => /^https?:\/\//i.test(v || "");
const youtubeId = v => ((v || "").match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/))([\w-]{11})/) || [])[1];

async function loadContent() {
  const base = JSON.parse(JSON.stringify(DEFAULTS));
  if (!db) return { data: base, error: { message: "No internet." } };
  const { data, error } = await db.from("studio_content").select("data").eq("id", 1).maybeSingle();
  return { data: data && data.data && data.data.sections ? upgrade(data.data) : base, error };
}
