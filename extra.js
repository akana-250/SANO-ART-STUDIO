/* SANO ART STUDIO: paji za serivisi, ibiciro, logo n'amafoto */
(() => {
  const style = document.createElement("style");
  style.textContent = `
  .brand{display:flex;align-items:center;flex:none}
  .brand img{height:52px;width:auto;max-width:180px;object-fit:contain}
  .card>img{object-position:center 25%}
  .banner{height:auto;max-height:520px;object-fit:contain}
  .prices{max-width:640px;margin:28px auto 0;list-style:none;padding:0}
  .prices li{display:flex;flex-wrap:wrap;gap:8px 16px;align-items:center;padding:14px 0;border-bottom:1px solid #8884}
  .prices b{flex:1;min-width:150px}
  @media(max-width:700px){header .brand{width:100%;justify-content:center}}`;
  document.head.append(style);

  // index.html
  if (document.getElementById("main")) {
    const oldCard = card, oldRender = render;
    card = (s, section, it) => {
      const c = oldCard(s, section, it);
      if (section.type === "services") {
        const a = c.querySelector("a.btn");
        a.textContent = "See prices"; a.href = "#service/" + encodeURIComponent(it.name);
      }
      return c;
    };
    const service = () => {
      const [route, name] = location.hash.slice(1).split("/");
      if (route !== "service") return;
      const it = site.sections.filter(s => s.type === "services" && !s.hidden).flatMap(s => s.items)
        .find(i => i.name === decodeURIComponent(name || ""));
      if (!it) return;
      clearInterval(slides);
      const [sec, box] = block({ title: it.name, text: it.text, bg: "", color: "" }, "h1");
      banner(box, { image: it.image, title: it.name });
      const url = "booking.html?service=" + encodeURIComponent(it.name);
      const list = el("ul", "prices");
      (it.packages || "").split("\n").filter(l => l.trim()).forEach(line => {
        const [label, price] = line.split("|").map(x => x.trim());
        const row = el("li");
        const amount = /^[\d ,.]+$/.test(price || "") ? Number(price.replace(/\D/g, "")).toLocaleString("en-US") + " RWF" : price || "";
        row.append(el("b", "", label), el("span", "price", amount),
          link("Book", url + "&package=" + encodeURIComponent(label + (amount ? " - " + amount : "")), "btn"));
        list.append(row);
      });
      if (list.children.length) box.append(list);
      else box.append(el("p", "lead", "Contact us for prices."));
      const book = el("p", "more"); book.append(link("Book " + it.name, url, "btn")); box.append(book);
      const wanted = (it.category || "").trim().toLowerCase(), title = it.name.toLowerCase();
      const found = site.sections.filter(s => s.type === "photos" || s.type === "art").flatMap(s => s.items).filter(i => {
        const c = (i.category || "").toLowerCase();
        return isUrl(i.image) && c && (wanted ? c === wanted : title.startsWith(c));
      });
      if (found.length) { const g = el("div", "photos"); g.append(...found.map(thumb)); box.append(g); }
      document.getElementById("main").replaceChildren(sec);
      document.title = it.name + " · " + site.name;
    };
    render = () => {
      oldRender(); service();
      if (!location.hash || location.hash === "#home") document.title = "SANO ART STUDIO | Photography, Video & Design in Rwanda";
      const icon = document.querySelector('link[rel="icon"]');
      if (icon && isUrl(site.logo)) icon.href = site.logo;
    };
    if (site) render();
  }

  // design.html
  if (document.getElementById("editor")) {
    const oldBox = itemBox;
    itemBox = (section, it, i) => {
      const d = oldBox(section, it, i);
      if (section.type === "services") {
        field(d, "Ibiciro: umurongo umwe kuri buri paki, urugero: Photos + Video | 150000", it, "packages", "area").rows = 5;
        field(d, "Icyiciro cy'amafoto yayo muri Gallery (urugero: Wedding)", it, "category");
      }
      return d;
    };
    if (site) draw();
  }

  // booking.html
  const details = document.getElementById("details");
  const chosen = new URLSearchParams(location.search).get("package");
  if (details && chosen) details.value = "Package: " + chosen + "\n";
})();
