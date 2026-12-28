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
    // Admin yoroshye: igice kimwe ku kindi
    const css = el("style");
    css.textContent = `
    #status{position:sticky;top:0;z-index:3;background:#f3f3f1;padding:4px 0}
    .tabs{display:flex;flex-wrap:wrap;gap:8px}.tabs button{margin:0;background:#fff;border:1px solid #cfccc4;border-radius:20px}
    .tabs button.on{background:#161616;color:#fff}
    .help{background:#fff8e1;border-radius:10px;padding:12px;margin:0 0 6px}
    details.sec>summary{display:none}
    .row{border:1px solid #e2e0da;border-radius:10px;margin-top:8px;padding:10px}
    .row>summary{display:flex;gap:10px;align-items:center}
    .row img.mini{width:48px;height:48px;object-fit:cover;border-radius:8px}
    .row .item{border:0;padding:0}`;
    document.head.append(css);
    const NAMES = { hero: "Ahabanza", services: "Serivisi n'ibiciro", photos: "Amafoto", art: "Art", videos: "Video", shop: "Iduka", cards: "Inyandiko" };
    const HELP = {
      hero: "Ibi ni byo umukiriya abona mbere. Andika umutwe mugufi, ushyireho ifoto nziza.",
      services: "Kanda kuri serivisi uyihindure: ifoto, ibisobanuro n'ibiciro.",
      photos: "Kanda 'Ongeramo amafoto menshi', uhitemo amafoto, wandike icyiciro (Wedding, Studio...).",
      art: "Shyiramo amafoto y'ibihangano byawe.",
      videos: "Kanda '+ Ongeramo', ushyiremo link ya YouTube.",
      shop: "Buri gicuruzwa gikenera izina, igiciro n'ifoto.",
      cards: "Hindura umutwe n'amagambo y'iki gice."
    };
    const openRows = new Set();
    let tab = 0;
    const oldDraw = draw;
    draw = () => {
      const y = scrollY;
      oldDraw();
      const root = $("editor"), panels = [...root.children].filter(n => n.tagName !== "DATALIST");
      const labels = ["⚙️ Amakuru rusange", ...site.sections.map(s => (s.hidden ? "🙈 " : "") + (NAMES[s.type] || s.type) + (s.type === "cards" ? ": " + s.title : "")), "➕ Igice gishya"];
      if (tab >= panels.length) tab = 0;
      const nav = el("div", "tabs box");
      const show = n => {
        tab = n;
        panels.forEach((p, i) => p.hidden = i !== n);
        [...nav.children].forEach((b, i) => b.classList.toggle("on", i === n));
      };
      labels.forEach((t, i) => button(nav, t, "grey", () => show(i)));
      site.sections.forEach((s, n) => {
        const d = panels[n + 1];
        d.open = true;
        d.querySelectorAll(":scope>.item").forEach((box, i) => {
          const it = s.items[i], row = el("details", "row"), sum = el("summary"), key = n + ":" + i;
          if (isUrl(it.image)) { const img = el("img", "mini"); img.src = it.image; img.alt = ""; sum.append(img); }
          sum.append(it.name || it.category || "Gishya " + (i + 1));
          row.open = openRows.has(key) || (!it.name && !it.image);
          row.ontoggle = () => row.open ? openRows.add(key) : openRows.delete(key);
          box.before(row); row.append(sum, box);
        });
        const more = el("details", "row");
        more.append(el("summary", "", "Amahitamo yisumbuyeho (amabara, guhisha, gusiba)"));
        [...d.children].filter(c => c.matches("label.check, input[type=color]") || (c.tagName === "BUTTON" && /Zamura|Manura|Siba igice/.test(c.textContent)))
          .forEach(c => more.append(c));
        d.append(more);
        d.querySelector(":scope>summary").after(el("p", "help", HELP[s.type] || ""));
      });
      root.prepend(nav);
      show(tab);
      scrollTo(0, y);
    };
    if (site) draw();
  }

  // booking.html
  const details = document.getElementById("details");
  const chosen = new URLSearchParams(location.search).get("package");
  if (details && chosen) details.value = "Package: " + chosen + "\n";
})();
