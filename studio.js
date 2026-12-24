/* SANO ART STUDIO: gallery, portfolio, announcements, booking */
(function () {
  if (!window.supabase) return;
  const db = window.supabase.createClient(
    "https://vjzyvmphofmjpktaaeuv.supabase.co",
    "sb_publishable_Ud2G-dzmbrjEruAE6hvRpg_ahfLcaTL"
  );
  const $ = s => document.querySelector(s);

  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }
  function img(row) {
    const i = el("img");
    i.src = row.image_url;
    i.alt = row.title || "SANO ART STUDIO";
    i.loading = "lazy";
    return i;
  }

  /* Replaces the sample content only when the database has records */
  async function load(table, selector, build, activeOnly) {
    const box = $(selector);
    if (!box) return;
    let q = db.from(table).select("*").order("created_at", { ascending: false });
    if (activeOnly) q = q.eq("is_active", true);
    const { data, error } = await q;
    if (error) return console.error(table, error.message);
    if (data.length) box.replaceChildren(...data.map(build));
  }

  function category(text) {
    const c = (text || "").toLowerCase();
    if (c.includes("photo")) return "photography";
    if (c.includes("fashion") || c.includes("cloth")) return "fashion";
    if (c.includes("graphic")) return "graphic";
    if (c.includes("art") || c.includes("decor")) return "art";
    return "other";
  }

  load("gallery", ".gallery-grid", r => {
    const item = el("div", "gallery-item");
    item.dataset.category = category(r.category);
    const cap = el("div", "gallery-caption");
    cap.append(el("h3", "", r.title), el("p", "", r.description || r.category));
    if (r.image_url) item.append(img(r));
    item.append(cap);
    return item;
  });

  load("portfolio", ".project-grid", r => {
    const card = el("article", "project");
    const info = el("div", "project-info");
    const link = el("a", "project-link", "Request a Similar Project →");
    link.href = "contact.html";
    info.append(el("small", "", r.category), el("h3", "", r.title),
      el("p", "", r.description), link);
    if (r.image_url) card.append(img(r));
    card.append(info);
    return card;
  });

  load("announcements", ".announcement-grid", r => {
    const card = el("article", "announcement");
    const info = el("div", "announcement-info");
    info.append(el("h3", "", r.title), el("p", "", r.message),
      el("span", "date", new Date(r.created_at).toLocaleDateString("en-GB")));
    if (r.image_url) card.append(img(r));
    card.append(info);
    return card;
  }, true);

  /* BOOKING */
  const form = $("#bookingForm");
  if (!form) return;

  const wanted = new URLSearchParams(location.search).get("service");
  if (wanted) {
    const s = $("#service");
    if (![...s.options].some(o => o.value === wanted)) s.add(new Option(wanted, wanted));
    s.value = wanted;
  }

  form.addEventListener("submit", async e => {
    e.preventDefault();
    e.stopImmediatePropagation(); // stops the old "not enabled" handler
    const button = form.querySelector('button[type="submit"]');
    const notice = $("#formNotice");
    const val = id => $("#" + id).value.trim();
    const hasFile = $("#referenceImage").files.length > 0;

    button.disabled = true;
    const { error } = await db.rpc("submit_booking", {
      p_full_name: val("fullName"),
      p_phone: val("phone"),
      p_email: val("email"),
      p_service: val("service"),
      p_description: val("description")
    });
    button.disabled = false;
    notice.style.display = "block";

    if (error) {
      console.error(error.message);
      notice.textContent = "Your request could not be sent. Please try again.";
      return;
    }
    notice.textContent = "Your booking request has been sent." +
      (hasFile ? " The image was not uploaded." : "");
    form.reset();
    $("#fileName").textContent = "";
  }, true);
})();
