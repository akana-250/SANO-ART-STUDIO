/* SANO ART STUDIO: ibikoreshwa n'urubuga rushya na admin yarwo */
const SUPABASE_URL = "https://vjzyvmphofmjpktaaeuv.supabase.co";
const SUPABASE_KEY = "sb_publishable_Ud2G-dzmbrjEruAE6hvRpg_ahfLcaTL";
const BUCKET = "studio-media";
const db = window.supabase ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY) : null;

const item = (name, text, category) => ({ name, text: text || "", category: category || "", image: "", price: "" });
const DEFAULTS = {
  theme: { bg: "#ffffff", text: "#161616", button: "#c9a227", buttonText: "#161616" },
  name: "SANO ART STUDIO", logo: "",
  phones: "0780985577, 0798668685, 0722442021", email: "sanotech250@gmail.com", whatsapp: "250780985577",
  sections: [
    { type: "hero", menu: "Ahabanza", title: "Ni iki twagufasha uyu munsi?", text: "Hitamo ibirori byawe, tukwereke ibyo tugukorera", image: "", bg: "", color: "", hidden: false, items: [] },
    { type: "services", menu: "Serivisi", title: "Serivisi zacu", text: "", image: "", bg: "", color: "", hidden: false, items: [
      item("Ubukwe", "Gusaba, gukwa, gusezerana"), item("Ibindi birori", "Isabukuru, batisimu, inama"),
      item("Video gusa", "Gufata no gutunganya"), item("Amafoto gusa", "Muri studio cyangwa hanze")] },
    { type: "photos", menu: "Amafoto", title: "Amafoto yacu", text: "", image: "", bg: "#faf7f0", color: "", hidden: false, items: [] },
    { type: "videos", menu: "Video", title: "Video zacu", text: "", image: "", bg: "", color: "", hidden: false, items: [] },
    { type: "shop", menu: "Iduka", title: "Iduka", text: "Imyenda n'ingofero byanditseho, amakadire n'ibindi", image: "", bg: "", color: "", hidden: false, items: [
      item("Imyenda yanditseho"), item("Ingofero yanditseho"), item("Amakadire")] }
  ]
};

const TYPES = { hero: "Ahabanza", services: "Serivisi (amakarita)", photos: "Amafoto (afite ibyiciro)", shop: "Iduka (ibicuruzwa)", videos: "Video (links za YouTube)", cards: "Amakarita asanzwe" };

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
  if (!db) return { data: base, error: { message: "Nta internet." } };
  const { data, error } = await db.from("studio_content").select("data").eq("id", 1).maybeSingle();
  return { data: data && data.data && data.data.sections ? data.data : base, error };
}
