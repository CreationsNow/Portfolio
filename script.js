const prefersReducedMotion = matchMedia(
  "(prefers-reduced-motion: reduce)",
).matches;
const isTouchDevice = matchMedia("(hover: none)").matches;

const hero = document.querySelector(".hero");
const canvas = document.getElementById("starfield");

if (hero && canvas) {
  const ctx = canvas.getContext("2d");
  let width = 0;
  let height = 0;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let stars = [];

  const pointer = { x: null, y: null, vx: 0, vy: 0, lastX: null, lastY: null };
  const STAR_COLORS = ["#fffcf8", "#f3e5eb", "#e6cbd6", "#d8a9bb"];

  function createStars() {
    const count = Math.min(
      240,
      Math.max(90, Math.floor((width * height) / 4800)),
    );
    stars = Array.from({ length: count }, () => {
      const x = Math.random() * width;
      const y = Math.random() * height;
      const isSparkle = Math.random() < 0.34;
      return {
        x,
        y,
        homeX: x,
        homeY: y,
        vx: 0,
        vy: 0,
        radius: isSparkle
          ? Math.random() * 1.8 + 1.4
          : Math.random() * 1.6 + 0.9,
        color: STAR_COLORS[Math.floor(Math.random() * STAR_COLORS.length)],
        phase: Math.random() * Math.PI * 2,
        twinkleSpeed: Math.random() * 0.035 + 0.015,
        isSparkle,
      };
    });
  }

  function resize() {
    const rect = hero.getBoundingClientRect();
    width = Math.max(1, rect.width);
    height = Math.max(1, rect.height);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    createStars();
  }

  function drawStar(star, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = star.color;
    ctx.translate(star.x, star.y);

    if (star.isSparkle) {
      const outer = star.radius * 3.8;
      const inner = star.radius * 0.65;
      ctx.beginPath();
      for (let i = 0; i < 4; i++) {
        const angle = (i * Math.PI) / 2;
        ctx.lineTo(Math.cos(angle) * outer, Math.sin(angle) * outer);
        ctx.lineTo(
          Math.cos(angle + Math.PI / 4) * inner,
          Math.sin(angle + Math.PI / 4) * inner,
        );
      }
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(0, 0, star.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  function animate() {
    ctx.clearRect(0, 0, width, height);
    const influenceRadius = 150;

    for (const star of stars) {
      star.phase += star.twinkleSpeed;
      const twinkle = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(star.phase));

      if (!prefersReducedMotion) {
        if (pointer.x !== null && pointer.y !== null) {
          const dx = star.x - pointer.x;
          const dy = star.y - pointer.y;
          const dist = Math.hypot(dx, dy);

          if (dist < influenceRadius && dist > 0.001) {
            const falloff = 1 - dist / influenceRadius;
            const push = falloff * 1.45;
            star.vx += (dx / dist) * push + pointer.vx * falloff * 0.12;
            star.vy += (dy / dist) * push + pointer.vy * falloff * 0.12;
          }
        }

        star.vx += (star.homeX - star.x) * 0.015;
        star.vy += (star.homeY - star.y) * 0.015;
        star.vx *= 0.89;
        star.vy *= 0.89;

        star.x += star.vx;
        star.y += star.vy;
      }

      drawStar(star, twinkle);
    }

    pointer.vx *= 0.84;
    pointer.vy *= 0.84;

    if (!prefersReducedMotion) {
      requestAnimationFrame(animate);
    }
  }

  window.addEventListener("pointermove", (event) => {
    const rect = hero.getBoundingClientRect();
    const inside =
      event.clientX >= rect.left &&
      event.clientX <= rect.right &&
      event.clientY >= rect.top &&
      event.clientY <= rect.bottom;

    if (!inside) {
      pointer.x = null;
      pointer.y = null;
      pointer.lastX = null;
      pointer.lastY = null;
      return;
    }

    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    if (pointer.lastX !== null && pointer.lastY !== null) {
      pointer.vx = Math.max(-32, Math.min(32, x - pointer.lastX));
      pointer.vy = Math.max(-32, Math.min(32, y - pointer.lastY));
    }

    pointer.x = x;
    pointer.y = y;
    pointer.lastX = x;
    pointer.lastY = y;
  });

  window.addEventListener("resize", resize);
  resize();
  animate();
}

function setupCards(cardSelector, triggerSelector) {
  const cards = document.querySelectorAll(cardSelector);

  function syncStates() {
    cards.forEach((card) => {
      const expanded =
        card.classList.contains("is-open") ||
        card.classList.contains("is-active");
      card
        .querySelector(triggerSelector)
        .setAttribute("aria-expanded", String(expanded));
    });
  }

  cards.forEach((card) => {
    card.addEventListener("mouseenter", () => {
      if (isTouchDevice) return;
      cards.forEach((other) => other.classList.remove("is-open"));
      card.classList.add("is-open");
      syncStates();
    });

    card.addEventListener("mouseleave", () => {
      if (isTouchDevice) return;
      card.classList.remove("is-open");
      syncStates();
    });

    card.querySelector(triggerSelector).addEventListener("click", () => {
      const wasActive = card.classList.contains("is-active");
      cards.forEach((other) => other.classList.remove("is-active"));
      if (!wasActive) card.classList.add("is-active");
      syncStates();
    });
  });
}

setupCards(".hover-box", ".hover-box-trigger");
setupCards(".suunnikas-card", ".suunnikas-trigger");
const translations = {
  "en": {
    "skip": "Skip to content",
    "navHome": "Home",
    "navModels": "3D Models",
    "navAbout": "About",
    "navExp": "Experience",
    "heroEyebrow": "Mechanical Engineering · LAB UAS · Lahti",
    "heroTitle": "From idea, <em>in progress.</em>",
    "heroIntro": "I'm Noora, a mechanical engineering student. I'm learning to design, draft and build things with a real purpose. This portfolio collects the traces of my work along the way.",
    "heroCta": "View 3D models <span aria-hidden=\"true\">↘</span>",
    "heroAbout": "Get to know me",
    "modelsTitle": "3D Models",
    "modelsNote": "Hover over a box to open the 3D model, or click to lock it open.",
    "m1Title": "Dragon tweezers",
    "m2Title": "Cast crank",
    "m3Title": "Sheet metal part",
    "hint1": "Open 3D ↗",
    "hint2": "Open 3D ↗",
    "hint3": "Open 3D ↗",
    "m1Desc": "Modelled in SolidWorks using freeform curves.",
    "m2Desc": "An exercise in revolved shapes, fillets and multi-step parametric modelling of a cast part.",
    "m3Desc": "A SolidWorks Sheet Metal exercise: bend radii, flanges and manufacturability of a sheet structure.",
    "ownModel": "Own design",
    "course1": "Coursework",
    "bends": "Bends",
    "course2": "Coursework",
    "aboutEyebrow": "02 / Maker",
    "aboutTitle": "Hi, I'm <em>Noora.</em>",
    "about1": "I study mechanical engineering at LAB University of Applied Sciences in Lahti. I'm especially interested in the moment when a hard problem starts turning into a drawing, a model or a working solution.",
    "about2": "I also bring experience from customer service, retail and work as a care assistant. I'm used to asking questions, learning quickly and working with all kinds of people.",
    "learnH": "Learning",
    "learnP": "Technical drawing, CAD modelling, maths and physics. I've tried Onshape, SolidWorks and Python.",
    "langH": "Languages",
    "langP": "Arabic (native), Finnish (C1), English (C1) and Swedish (A2–B1). I'm studying Chinese on my own.",
    "freeH": "Free time",
    "freeP": "I play guitar, read, draw, paint and write my own novel. I also knit a bit and keep my head clear by running and working out.",
    "siteH": "This portfolio",
    "siteP": "I designed and built this site myself with plain HTML, CSS and JavaScript. The interactive 3D models are made in SolidWorks and embedded with the <code>&lt;model-viewer&gt;</code> component.",
    "expEyebrow": "03 / Background",
    "expTitle": "Work experience",
    "expNote": "Hover over a card or click it to see more.",
    "card1": "Youth council",
    "card2": "Care home",
    "card4": "Groundskeeper",
    "job1T": "Tornio Youth Council",
    "job1R": "Vice chair, media and marketing",
    "job1D": "I was responsible for the youth council's communications and marketing. As vice chair I learned to take responsibility and move things forward in a group.",
    "job2R": "Care assistant, elderly care",
    "job2D": "I helped with daily life in elderly care. The job taught me patience, carefulness and how to meet people.",
    "job3R": "Shelf stocker",
    "job3D": "I stocked shelves in the store. I learned to work quickly and systematically.",
    "job4T": "City of Tornio",
    "job4R": "Groundskeeper",
    "job4D": "I worked on the city's outdoor areas. The job called for initiative and a brisk work ethic.",
    "job5R": "Plant care and sales",
    "job5D": "I looked after plants and served customers in sales. It was my first experience of customer service.",
    "refLabel": "Reference",
    "refMeta": "Contact details on request",
    "contact": "Get in touch",
    "title": "Noora Alkbeeh - Mechanical Engineering Portfolio",
    "toggleLabel": "FI",
    "toggleAria": "Vaihda kieli suomeksi"
  },
  "fi": {
    "skip": "Siirry sisältöön",
    "navHome": "Alku",
    "navModels": "3D-mallit",
    "navAbout": "Minusta",
    "navExp": "Kokemus",
    "heroEyebrow": "Konetekniikka · LAB AMK · Lahti",
    "heroTitle": "Ideasta <em>tekeillä.</em>",
    "heroIntro": "Olen Noora, konetekniikan opiskelija. Opettelen suunnittelemaan, piirtämään ja rakentamaan asioita, joilla on oikea tarkoitus. Tähän portfolioon kokoan työn jäljet matkan varrelta.",
    "heroCta": "Katso 3D-mallit <span aria-hidden=\"true\">↘</span>",
    "heroAbout": "Tutustu minuun",
    "modelsTitle": "3D-mallit",
    "modelsNote": "Vie hiiri laatikon päälle avataksesi 3D-mallin, tai klikkaa lukitaksesi sen auki.",
    "m1Title": "Lohikäärmepinsetit",
    "m2Title": "Kampivalu",
    "m3Title": "Ohutlevykappale",
    "hint1": "Avaa 3D ↗",
    "hint2": "Avaa 3D ↗",
    "hint3": "Avaa 3D ↗",
    "m1Desc": "Mallinnettu SolidWorksilla vapaamuotoisia kaaria hyödyntäen.",
    "m2Desc": "Harjoitus pyörähdysmuodoista, pyöristyksistä ja valukappaleen monivaiheisesta parametrisesta mallinnuksesta.",
    "m3Desc": "SolidWorks Sheet Metal -harjoitus: taivutussäteet, laipat ja levymäisen rakenteen valmistettavuus.",
    "ownModel": "Oma malli",
    "course1": "Kurssityö",
    "bends": "Taivutukset",
    "course2": "Kurssityö",
    "aboutEyebrow": "02 / Tekijä",
    "aboutTitle": "Moi, olen <em>Noora.</em>",
    "about1": "Opiskelen konetekniikkaa LAB-ammattikorkeakoulussa Lahdessa. Minua kiinnostaa erityisesti se hetki, kun vaikea ongelma alkaa muuttua piirustukseksi, malliksi tai toimivaksi ratkaisuksi.",
    "about2": "Tuon tekniseen opiskeluun myös kokemusta asiakaspalvelusta, myymälätyöstä ja hoiva-avustajan työstä. Olen tottunut kysymään, oppimaan nopeasti ja työskentelemään erilaisten ihmisten kanssa.",
    "learnH": "Opettelen",
    "learnP": "Teknistä piirtämistä, CAD-mallinnusta, matematiikkaa ja fysiikkaa. Olen kokeillut Onshapea, SolidWorksia ja Pythonia.",
    "langH": "Kielet",
    "langP": "Arabia (äidinkieli), suomi (C1), englanti (C1) ja ruotsi (A2–B1). Opiskelen itsenäisesti kiinan kieltä.",
    "freeH": "Vapaa-ajalla",
    "freeP": "Soitan kitaraa, luen, piirrän ja maalaan sekä kirjoitan omaa romaania. Lisäksi neulon jonkin verran ja pidän pään kirkkaana juoksemalla ja treenaamalla.",
    "siteH": "Tämä portfolio",
    "siteP": "Suunnittelin ja toteutin tämän sivuston itse puhtaalla HTML:llä, CSS:llä ja JavaScriptillä. Interaktiiviset 3D-mallit on mallinnettu SolidWorksilla ja upotettu selaimeen <code>&lt;model-viewer&gt;</code>-komponentilla.",
    "expEyebrow": "03 / Tausta",
    "expTitle": "Työkokemus",
    "expNote": "Vie hiiri numeron päälle tai klikkaa sitä nähdäksesi lisätiedot.",
    "card1": "Nuorisovaltuusto",
    "card2": "Hoivakoti",
    "card4": "Ulkoaluetyöntekijä",
    "job1T": "Tornion nuorisovaltuusto",
    "job1R": "Varapuheenjohtaja sekä media ja markkinointi",
    "job1D": "Vastasin nuorisovaltuuston viestinnästä ja markkinoinnista. Varapuheenjohtajana opin ottamaan vastuuta ja viemään asioita eteenpäin ryhmässä.",
    "job2R": "Hoiva-avustaja, vanhustenhoito",
    "job2D": "Avustin vanhustenhoidon arjessa. Työ opetti kärsivällisyyttä, huolellisuutta ja ihmisten kohtaamista.",
    "job3R": "Hyllyttäjä",
    "job3D": "Hyllytin tuotteita myymälässä. Opin työskentelemään ripeästi ja järjestelmällisesti.",
    "job4T": "Tornion kaupunki",
    "job4R": "Ulkoaluetyöntekijä",
    "job4D": "Työskentelin kaupungin ulkoalueiden parissa. Työssä tarvittiin oma-aloitteisuutta ja reipasta työotetta.",
    "job5R": "Kasvien hoito ja myynti",
    "job5D": "Hoidin kasveja ja palvelin asiakkaita myynnissä. Sain ensimmäistä kokemusta asiakaspalvelusta.",
    "refLabel": "Suosittelija",
    "refMeta": "Yhteystiedot pyydettäessä",
    "contact": "Ota yhteyttä",
    "title": "Noora Alkbeeh - Konetekniikan portfolio",
    "toggleLabel": "EN",
    "toggleAria": "Switch language to English"
  }
};

const langToggle = document.getElementById("lang-toggle");

const langPopup = document.getElementById("lang-popup");
const langBack = document.getElementById("lang-back");

const LANG_KEY = "portfolio-lang-choice";

function applyLanguage(lang) {
  const dict = translations[lang] || translations.fi;
  document.documentElement.lang = lang;
  document.title = dict.title;

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.dataset.i18n;
    if (dict[key] !== undefined) el.textContent = dict[key];
  });

  document.querySelectorAll("[data-i18n-html]").forEach((el) => {
    const key = el.dataset.i18nHtml;
    if (dict[key] !== undefined) el.innerHTML = dict[key];
  });

  langToggle.dataset.lang = lang;
  langToggle.textContent = dict.toggleLabel;
  langToggle.setAttribute("aria-label", dict.toggleAria);
  langBack.hidden = lang === "fi";
}

function chooseLanguage(lang) {
  applyLanguage(lang);
  langPopup.hidden = true;
  try {
    localStorage.setItem(LANG_KEY, lang);
  } catch (_) {}
}

let savedLang = null;
try {
  savedLang = localStorage.getItem(LANG_KEY);
} catch (_) {}

applyLanguage(savedLang === "en" ? "en" : "fi");

const deviceLang = (navigator.language || "fi").toLowerCase();
if (!savedLang && !deviceLang.startsWith("fi")) langPopup.hidden = false;

langToggle.addEventListener("click", () => {
  chooseLanguage(langToggle.dataset.lang === "en" ? "fi" : "en");
});
document.getElementById("lang-yes").addEventListener("click", () => chooseLanguage("en"));
document.getElementById("lang-no").addEventListener("click", () => chooseLanguage("fi"));
langBack.addEventListener("click", () => chooseLanguage("fi"));
