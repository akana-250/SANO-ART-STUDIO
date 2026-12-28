/* SANO ART STUDIO: paji za serivisi, ibiciro, logo n'amafoto */
(() => {
  const style = document.createElement("style");
  style.textContent = `
  .brand{display:flex;align-items:center;flex:none}
  .brand img{height:52px;width:auto;max-width:180px;object-fit:contain}
  .card>img{object-position:center 25%}
  .banner{height:auto;max-height:520px;object-fit:contain}
  .card div.minis{display:flex;flex-direction:row;flex-wrap:wrap;gap:6px;justify-content:center;padding:0;flex:none}
  .minis img{width:52px;height:52px;object-fit:cover;border-radius:8px;cursor:pointer}
  .photos{columns:auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(min(220px,45%),1fr));gap:12px}
  .photos a{margin:0}.photos img{aspect-ratio:4/5;height:100%;object-fit:cover}
  .levels{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(250px,100%),1fr));gap:16px;margin-top:28px}
  .level{border:1px solid #8885;border-top:4px solid var(--btn);border-radius:12px;padding:18px;display:flex;flex-direction:column;gap:10px;text-align:center}
  .level p{white-space:pre-line}.level .btn:first-of-type{margin-top:auto}
  .level .see{background:none;color:inherit;border:1px solid var(--btn)}
  .card>img{cursor:pointer}
  @media(max-width:700px){header .brand{width:100%;justify-content:center}}`;
  document.head.append(style);

  // Ibyiciro by'ubushobozi (n'ibiciro byanditswe mbere)
  const levelsOf = it => it.levels || (it.packages || "").split("\n").filter(l => l.trim()).map(l => {
    const [name, price] = l.split("|").map(x => x.trim()); return { name, price: price || "", text: "", photos: [] };
  });

  // index.html
  if (document.getElementById("main")) {
    const oldCard = card, oldRender = render;
    card = (s, section, it) => {
      const c = oldCard(s, section, it);
      if (section.type === "services") {
        const a = c.querySelector("a.btn");
        a.textContent = "See prices"; a.href = "#service/" + encodeURIComponent(it.name);
      }
      if (section.type === "shop") {
        const all = [it.image, ...(it.photos || [])].filter(isUrl);
        if (all.length) {
          let main = c.querySelector(":scope>img"), current = 0;
          if (!main) { main = picture(all[0], it.name); c.prepend(main); }
          main.onclick = () => { shown = all.map(u => ({ src: u, alt: it.name })); view(current); };
          if (all.length > 1) {
            const minis = el("div", "minis");
            all.forEach((u, n) => { const m = picture(u, it.name); m.onclick = () => { current = n; main.src = u; }; minis.append(m); });
            c.querySelector("div").prepend(minis);
          }
        }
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
      const list = el("div", "levels");
      levelsOf(it).forEach(lv => {
        const box2 = el("article", "level"), label = lv.name || "Package";
        const amount = /^[\d ,.]+$/.test(lv.price || "") ? Number(lv.price.replace(/\D/g, "")).toLocaleString("en-US") + " RWF" : lv.price || "";
        box2.append(el("h3", "", label), el("p", "price", amount), el("p", "", lv.text || ""));
        const photos = (lv.photos || []).filter(isUrl);
        if (photos.length) {
          const see = el("button", "btn see", "See examples"); see.type = "button";
          see.onclick = () => { shown = photos.map(u => ({ src: u, alt: label })); view(0); };
          box2.append(see);
        }
        box2.append(link("Book this", url + "&package=" + encodeURIComponent(label + (amount ? " - " + amount : "")), "btn"));
        list.append(box2);
      });
      if (list.children.length) box.append(list);
      else box.append(el("p", "lead", "Contact us for prices."));
      const book = el("p", "more"); book.append(link("Book " + it.name, url, "btn")); box.append(book);
      const wanted = (it.category || "").trim().toLowerCase(), title = it.name.toLowerCase();
      const found = site.sections.filter(s => s.type === "photos" || s.type === "art").flatMap(s => s.items).filter(i => {
        const c = (i.category || "").toLowerCase();
        return isUrl(i.image) && c && (wanted ? c === wanted : title.startsWith(c));
      });
      found.unshift(...(it.photos || []).map(u => ({ image: u, name: it.name })));
      if (found.length) { const g = el("div", "photos"); g.append(...found.map(thumb)); box.append(g); }
      document.getElementById("main").replaceChildren(sec);
      document.title = it.name + " · " + site.name;
    };
    render = () => {
      oldRender(); service();
      const hero = site.sections.find(x => x.type === "hero"), top = document.querySelector("#main .hero");
      if (top && (hero.photos || []).length) { clearInterval(slides); slideshow(top, [hero.image, ...hero.photos].filter(isUrl)); }
      if (!location.hash || location.hash === "#home") document.title = "SANO ART STUDIO | Photography, Video & Design in Rwanda";
      const icon = document.querySelector('link[rel="icon"]');
      if (icon && isUrl(site.logo)) icon.href = site.logo;
    };
    if (site) render();
  }

  // design.html
  if (document.getElementById("editor")) {
    const many = (parent, obj, title) => {
      parent.append(el("b", "step", title || "Andi mafoto"));
      const l = el("label", "pick", "📷 Hitamo amafoto (menshi icyarimwe)"), input = el("input");
      input.type = "file"; input.accept = "image/*"; input.multiple = true; input.hidden = true;
      input.onchange = async () => {
        const files = [...input.files]; let done = 0;
        try {
          for (const f of files) {
            say(`Amafoto: ${done + 1}/${files.length}...`);
            const url = await upload(f);
            (obj.photos = obj.photos || []).push(url); done++; changed();
          }
          say("Amafoto yageze. Kanda 💾 Bika.");
        } catch (e) { say("Byanze: " + e.message); }
        draw();
      };
      l.append(input); parent.append(l);
      const grid = el("div", "shots");
      (obj.photos || []).forEach((u, n) => {
        const shot = el("span"), img = el("img"); img.src = u; img.alt = ""; shot.append(img);
        button(shot, "×", "red", () => { obj.photos.splice(n, 1); changed(); draw(); }).title = "Kuraho iyi foto";
        grid.append(shot);
      });
      parent.append(grid);
    };
    const money = v => v ? Number(v).toLocaleString("en-US") + " RWF" : "Igiciro?";
    const opened = new WeakSet();
    const levelBox = (it, lv, n) => {
      const d = el("details", "lvl"), sum = el("summary"), view = el("div", "preview");
      const paint = () => {
        sum.textContent = (lv.name || "Classe " + (n + 1)) + " · " + money(lv.price);
        view.replaceChildren(el("small", "", "Uko umukiriya azabibona:"), el("b", "", lv.name || "Package"), el("b", "", money(lv.price)), el("span", "", lv.text || ""));
      };
      d.open = opened.has(lv) || !lv.price;
      d.ontoggle = () => d.open ? opened.add(lv) : opened.delete(lv);
      d.append(sum);
      d.append(el("b", "step", "1. Izina n'igiciro"));
      field(d, "Izina", lv, "name").placeholder = "Classe 1";
      field(d, "Igiciro muri RWF (imibare gusa)", lv, "price", "number").placeholder = "500000";
      d.append(el("b", "step", "2. Umukiriya ahabwa iki? (kimwe ku murongo)"));
      const text = field(d, "Andika, cyangwa ukande buto ziri munsi", lv, "text", "area");
      text.rows = 5; text.placeholder = "200 photos\nAlbum A4\nAlbum A3";
      [["Amafoto", "200 photos"], ["Album A4", "Album A4"], ["Album A3", "Album A3"], ["Video", "Full video"]].forEach(([label, line]) =>
        button(d, "+ " + label, "grey", () => {
          text.value = lv.text = [(lv.text || "").trim(), line].filter(Boolean).join("\n"); changed(); paint();
        }));
      many(d, lv, "3. Amafoto y'urugero rwa Classe");
      d.append(view);
      button(d, "Siba iyi Classe", "red", () => { if (confirm("Gusiba iyi Classe?")) { it.levels.splice(n, 1); changed(); draw(); } });
      d.addEventListener("input", paint); paint();
      return d;
    };
    const oldBox = itemBox;
    itemBox = (section, it, i) => {
      const d = oldBox(section, it, i);
      if (section.type === "services") {
        it.levels = levelsOf(it);
        const about = el("details", "lvl");
        about.open = !it.name;
        const basics = [...d.childNodes];
        about.append(el("summary", "", "✏️ Izina, ifoto n'ibisobanuro bya serivisi"), ...basics);
        field(about, "Icyiciro cy'amafoto yayo muri Gallery (urugero: Wedding)", it, "category");
        many(about, it);
        d.append(el("h2", "", "Ibiciro (Classes)"));
        it.levels.forEach((lv, n) => d.append(levelBox(it, lv, n)));
        button(d, "+ Ongeramo Classe", "", () => {
          const lv = { name: "Classe " + (it.levels.length + 1), price: "", text: "", photos: [] };
          it.levels.push(lv); opened.add(lv); changed(); draw();
        });
        d.append(about);
      }
      if (section.type === "shop") many(d, it);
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
    .row .item{border:0;padding:0}
    .lvl{border:2px solid #c9a227;border-radius:10px;padding:12px;margin-top:10px;background:#fff}
    .step{display:block;margin:18px 0 0}
    .pick{background:#e8e6e0;border-radius:8px;padding:12px;text-align:center;cursor:pointer;font-size:13px}
    .shots{display:flex;flex-wrap:wrap;gap:10px;margin-top:10px}
    .shots span{position:relative}.shots img{width:80px;height:80px;object-fit:cover;border-radius:8px;display:block}
    .shots button{position:absolute;top:-6px;right:-6px;margin:0;padding:0;width:26px;height:26px;border-radius:50%}
    .preview{border:1px dashed #999;border-radius:10px;padding:12px;margin-top:16px;display:flex;flex-direction:column;align-items:center;white-space:pre-line;text-align:center}`;
    css.textContent += `
    .tabs{flex-direction:column}.tabs button{text-align:left;border-radius:8px}
    .back{margin-top:12px}
    @media(min-width:800px){
      .wrap{max-width:1100px}.back{display:none}
      #editor{display:grid;grid-template-columns:240px minmax(0,1fr);gap:16px;align-items:start}
      #editor>*{grid-column:2;grid-row:1}
      #editor>.tabs{grid-column:1;position:sticky;top:34px}
    }
    @media(max-width:799px){
      #editor:not(.inside)>:not(.tabs){display:none}
      #editor.inside>.tabs{display:none}
      .back{display:inline-block}
    }`;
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
      labels.forEach((t, i) => button(nav, t, "grey", () => { show(i); root.classList.add("inside"); scrollTo(0, 0); }));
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
      button(root, "← Subira kuri menu", "grey back", () => { root.classList.remove("inside"); scrollTo(0, 0); });
      root.insertBefore(root.lastChild, nav.nextSibling);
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
