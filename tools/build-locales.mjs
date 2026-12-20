import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const origin = "https://ahmadothmann.github.io";

const locales = {
  en: { path: "/", output: "index.html", dir: "ltr", short: "EN", og: "en_US" },
  de: { path: "/de/", output: "de/index.html", dir: "ltr", short: "DE", og: "de_DE" },
  ar: { path: "/ar/", output: "ar/index.html", dir: "rtl", short: "AR", og: "ar_EG" }
};

const projectDefinitions = [
  { key: "atlas", categories: ["ai"], code: "AI-07", image: "/assets/project-logos/sofia-atlas-compass.webp", repo: "https://github.com/AhmadOthmann/Sofia-Atlas-Travel" },
  { key: "impactAtlas", categories: ["ai"], code: "AI-08", image: "/assets/project-logos/impact-atlas-ngo.webp", repo: "https://github.com/AhmadOthmann/ngo-intelligence-dashboard" },
  { key: "quantumFinance", categories: ["ai"], code: "AI-09", image: "/assets/project-logos/quantum-finance.webp", repo: "https://github.com/jonas221101/quantum-hackathon-finance" },
  { key: "planarManipulator", categories: ["robotics", "control"], code: "ROB-10", image: "/assets/project-logos/planar-3dof-manipulator.webp", repo: "https://github.com/AhmadOthmann/IN2308-3dof-manipulator" },
  { key: "ackermann", categories: ["robotics", "control", "embedded"], code: "ROB-01", image: "/assets/project-logos/ackermann-vehicle.webp" },
  { key: "abs", categories: ["control"], code: "CTL-02", image: "/assets/project-logos/ev-abs-mpc.webp" },
  { key: "manipulator", categories: ["robotics"], code: "ROB-03", image: "/assets/project-logos/multi-manipulator.webp" },
  { key: "tensegrity", categories: ["robotics", "control"], code: "ROB-04", image: "/assets/project-logos/tensegrity-robot.webp" },
  { key: "irrigation", categories: ["embedded", "control"], code: "EMB-05", image: "/assets/project-logos/autonomous-irrigation.webp" },
  { key: "connectFour", categories: ["ai"], code: "AI-06", image: "/assets/project-logos/connect-four-ai.webp" }
];

const careerGroups = [
  { key: "professional", headingKey: "professionalHeading", entries: ["robco", "gasco", "huawei", "aratronics", "mrs", "egyrobo"] },
  { key: "research", headingKey: "researchHeading", entries: ["robotum"] },
  { key: "education", headingKey: "educationHeading", entries: ["tum", "bachelors"] }
];
const currentCareerEntries = new Set(["robco", "robotum", "tum"]);
const languageOrder = ["en", "de", "ar"];
const nativeLanguageNames = { en: "English", de: "Deutsch", ar: "العربية" };

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function format(value, replacements) {
  return Object.entries(replacements).reduce(
    (result, [key, replacement]) => result.replaceAll(`{${key}}`, String(replacement)),
    value
  );
}

function renderLanguageMenu(locale, translations) {
  const current = nativeLanguageNames[locale];
  const links = languageOrder.map((language) => {
    const config = locales[language];
    const label = nativeLanguageNames[language];
    const currentAttribute = language === locale ? ' aria-current="page"' : "";
    const check = language === locale ? "✓" : "";
    return `              <li><a href="${config.path}" hreflang="${language}" data-language-link${currentAttribute}><span class="language-name" lang="${language}" dir="${config.dir}">${escapeHtml(label)}</span><span class="language-code" aria-hidden="true">${config.short}</span><span class="language-check" aria-hidden="true">${check}</span></a></li>`;
  }).join("\n");

  return `<details class="tool-menu language-menu">
          <summary id="language-summary" aria-controls="language-options" aria-label="${escapeHtml(format(translations[locale].accessibility.currentLanguage, { language: current }))}">
            <span class="tool-badge" aria-hidden="true">${locales[locale].short}</span>
            <span class="summary-label">${escapeHtml(translations[locale].accessibility.languageLabel)}</span>
            <svg class="chevron" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false"><path d="m3.5 6 4.5 4 4.5-4" /></svg>
          </summary>
          <ul id="language-options">
${links}
          </ul>
        </details>`;
}

function renderAppearanceMenu(t) {
  return `<details class="tool-menu appearance-menu">
          <summary id="appearance-summary" aria-controls="appearance-options">
            <span class="display-icon tool-badge" aria-hidden="true"><svg viewBox="0 0 16 16" width="16" height="16" focusable="false"><circle cx="8" cy="8" r="6.25" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M8 1.75a6.25 6.25 0 0 1 0 12.5z" fill="currentColor"/></svg></span>
            <span class="summary-label">${escapeHtml(t.accessibility.appearanceLabel)}</span>
            <svg class="chevron" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false"><path d="m3.5 6 4.5 4 4.5-4" /></svg>
          </summary>
          <div class="appearance-panel" id="appearance-options" role="group" aria-labelledby="appearance-summary">
            <p class="panel-title">${escapeHtml(t.accessibility.settingsLabel)}</p>
            <label class="select-setting">
              <span>${escapeHtml(t.accessibility.appearanceLabel)}</span>
              <select id="theme-select" aria-label="${escapeHtml(t.accessibility.selectAppearance)}">
                <option value="system">${escapeHtml(t.accessibility.themes.system)}</option>
                <option value="light">${escapeHtml(t.accessibility.themes.light)}</option>
                <option value="dark">${escapeHtml(t.accessibility.themes.dark)}</option>
                <option value="contrast">${escapeHtml(t.accessibility.themes.highContrast)}</option>
              </select>
            </label>
            <button class="preference-toggle" id="text-size-toggle" type="button" aria-pressed="false">
              <span><strong>${escapeHtml(t.accessibility.largeText)}</strong><small>${escapeHtml(t.accessibility.largeTextDescription)}</small></span>
              <span class="toggle-state" data-enabled="${escapeHtml(t.accessibility.enabled)}" data-disabled="${escapeHtml(t.accessibility.disabled)}">${escapeHtml(t.accessibility.disabled)}</span>
            </button>
            <button class="preference-toggle" id="motion-toggle" type="button" aria-pressed="false">
              <span><strong>${escapeHtml(t.accessibility.reducedMotion)}</strong><small>${escapeHtml(t.accessibility.reducedMotionDescription)}</small></span>
              <span class="toggle-state" data-enabled="${escapeHtml(t.accessibility.enabled)}" data-disabled="${escapeHtml(t.accessibility.disabled)}">${escapeHtml(t.accessibility.disabled)}</span>
            </button>
            <button class="reset-preferences" id="reset-preferences" type="button">${escapeHtml(t.accessibility.reset)}</button>
          </div>
        </details>`;
}

function renderProject(definition, t) {
  const project = t.projects[definition.key];
  const categories = definition.categories.map((key) => escapeHtml(t.filters[key])).join(" · ");
  const tags = project.stack.map((tag) => `<li>${escapeHtml(tag)}</li>`).join("");
  const repository = definition.repo
    ? `<a class="repository-link" href="${definition.repo}" target="_blank" rel="noopener noreferrer">${escapeHtml(t.modal.viewRepository)} <span aria-hidden="true">↗</span><span class="visually-hidden"> (${escapeHtml(t.accessibility.externalLink)})</span></a>`
    : "";

  return `        <article class="project-card" id="project-${definition.key}" data-category="${definition.categories.join(" ")}">
          <div class="project-visual has-image">
            <img src="${definition.image}" alt="" width="640" height="640" loading="lazy" decoding="async">
          </div>
          <div class="card-meta"><span>${definition.code}</span><span>${categories}</span></div>
          <h3>${escapeHtml(project.title)}</h3>
          <p class="project-summary">${escapeHtml(project.summary)}</p>
          <ul class="tags">${tags}</ul>
          <details class="project-more">
            <summary>${escapeHtml(t.modal.viewDetails)} <svg class="details-indicator" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false"><path d="M3 8h10" /><path class="indicator-vertical" d="M8 3v10" /></svg></summary>
            <div class="project-detail">
              <p>${escapeHtml(project.detail)}</p>
${repository ? `              ${repository}` : ""}
            </div>
          </details>
        </article>`;
}

function renderCareerItem(key, t) {
  const item = t.career[key];
  const isCurrent = currentCareerEntries.has(key);
  const classes = ["career-card", isCurrent ? "is-current" : ""].filter(Boolean).join(" ");
  const currentBadge = isCurrent ? `<span class="current-badge">${escapeHtml(t.sections.career.currentLabel)}</span>` : "";
  return `          <article class="${classes}">
            <div class="career-meta">
              <div class="career-facts">
                <span class="career-period"><bdi dir="auto">${escapeHtml(item.period)}</bdi></span>
                <span class="career-location"><bdi dir="auto">${escapeHtml(item.location)}</bdi></span>
              </div>
${currentBadge ? `              ${currentBadge}` : ""}
            </div>
            <div class="career-body">
              <h4><bdi dir="auto">${escapeHtml(item.organization)}</bdi></h4>
              <p class="career-role"><bdi dir="auto">${escapeHtml(item.role)}</bdi></p>
              <p class="career-detail"><bdi dir="auto">${escapeHtml(item.detail)}</bdi></p>
            </div>
          </article>`;
}

function renderCareerGroup(group, index, t) {
  const cards = group.entries.map((entry) => renderCareerItem(entry, t)).join("\n");
  const headingId = `career-${group.key}-heading`;
  return `      <section class="career-group" aria-labelledby="${headingId}">
        <div class="career-group-heading">
          <span aria-hidden="true">${String(index + 1).padStart(2, "0")}</span>
          <h3 id="${headingId}">${escapeHtml(t.sections.career[group.headingKey])}</h3>
        </div>
        <div class="career-list">
${cards}
        </div>
      </section>`;
}

function renderPage(locale, translations) {
  const config = locales[locale];
  const t = translations[locale];
  const canonical = `${origin}${config.path}`;
  const alternateLocales = languageOrder.filter((language) => language !== locale).map((language) => locales[language].og);
  const socialAlt = `${t.meta.siteName}: ${t.hero.title}`;
  const jsonLd = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    "@id": `${canonical}#profile-page`,
    url: canonical,
    name: t.meta.siteName,
    description: t.meta.description,
    inLanguage: locale,
    mainEntity: {
      "@type": "Person",
      "@id": `${origin}/#ahmed-othman`,
      name: "Ahmed Othman",
      url: `${origin}/`,
      jobTitle: t.hero.title,
      sameAs: [
        "https://github.com/AhmadOthmann",
        "https://www.linkedin.com/in/ahmedothman-"
      ],
      alumniOf: [
        { "@type": "CollegeOrUniversity", name: "German University in Cairo" },
        { "@type": "CollegeOrUniversity", name: "German International University Berlin" }
      ],
      knowsAbout: ["Robotics", "Physical AI", "Control systems", "Embedded systems", "Autonomy"]
    }
  });
  const jsonLdHash = createHash("sha256").update(jsonLd).digest("base64");
  const csp = `default-src 'none'; script-src 'self' 'sha256-${jsonLdHash}'; style-src 'self'; img-src 'self' data:; manifest-src 'self'; connect-src 'none'; font-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'; upgrade-insecure-requests`;
  const projectCards = projectDefinitions.map((project) => renderProject(project, t)).join("\n");
  const career = careerGroups.map((group, index) => renderCareerGroup(group, index, t)).join("\n");
  const principles = t.about.principles.map((principle) => `<span>${escapeHtml(principle)}</span>`).join("");
  const initialCount = format(t.accessibility.projectCountMany, { count: projectDefinitions.length });

  return `<!DOCTYPE html>
<html lang="${locale}" dir="${config.dir}" data-theme="system" data-text-size="normal" data-motion="auto">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="${escapeHtml(t.meta.description)}">
  <meta name="robots" content="index, follow">
  <meta name="theme-color" content="#f3f0e8">
  <meta name="color-scheme" content="light dark">
  <meta name="referrer" content="strict-origin-when-cross-origin">
  <meta http-equiv="Content-Security-Policy" content="${escapeHtml(csp)}">
  <title>${escapeHtml(t.meta.title)}</title>
  <link rel="canonical" href="${canonical}">
  <link rel="alternate" hreflang="en" href="${origin}/">
  <link rel="alternate" hreflang="de" href="${origin}/de/">
  <link rel="alternate" hreflang="ar" href="${origin}/ar/">
  <link rel="alternate" hreflang="x-default" href="${origin}/">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${escapeHtml(t.meta.title)}">
  <meta property="og:description" content="${escapeHtml(t.meta.description)}">
  <meta property="og:url" content="${canonical}">
  <meta property="og:site_name" content="${escapeHtml(t.meta.siteName)}">
  <meta property="og:locale" content="${config.og}">
${alternateLocales.map((ogLocale) => `  <meta property="og:locale:alternate" content="${ogLocale}">`).join("\n")}
  <meta property="og:image" content="${origin}/assets/social-preview.png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${escapeHtml(socialAlt)}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escapeHtml(t.meta.title)}">
  <meta name="twitter:description" content="${escapeHtml(t.meta.description)}">
  <meta name="twitter:image" content="${origin}/assets/social-preview.png">
  <meta name="twitter:image:alt" content="${escapeHtml(socialAlt)}">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="icon" href="/favicon-32x32.png" sizes="32x32" type="image/png">
  <link rel="icon" href="/favicon.ico" sizes="any">
  <link rel="apple-touch-icon" href="/apple-touch-icon.png">
  <link rel="manifest" href="/site.webmanifest">
  <script src="/theme-init.js?v=${assetVersions["theme-init.js"]}"></script>
  <link rel="stylesheet" href="/styles.css?v=${assetVersions["styles.css"]}">
  <script type="application/ld+json">${jsonLd}</script>
  <script src="/script.js?v=${assetVersions["script.js"]}" defer></script>
</head>
<body>
  <a class="skip-link" href="#main-content">${escapeHtml(t.accessibility.skipToContent)}</a>
  <header class="site-header">
    <a class="monogram" href="${config.path}" aria-label="${escapeHtml(t.nav.homeLabel)}">AO</a>
    <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="site-nav" data-open-label="${escapeHtml(t.nav.menu)}" data-close-label="${escapeHtml(t.nav.closeMenu)}" aria-label="${escapeHtml(t.nav.menu)}"><span class="nav-toggle-bars" aria-hidden="true"><i></i><i></i></span><span class="nav-toggle-text">${escapeHtml(t.nav.menu)}</span></button>
    <nav id="site-nav" aria-label="${escapeHtml(t.nav.label)}">
      <a href="#projects">${escapeHtml(t.nav.projects)}</a>
      <a href="#experience">${escapeHtml(t.nav.experience)}</a>
      <a href="#about">${escapeHtml(t.nav.about)}</a>
      <a href="#contact">${escapeHtml(t.nav.contact)}</a>
    </nav>
    <div class="header-tools" role="group" aria-label="${escapeHtml(t.accessibility.settingsLabel)}">
      ${renderLanguageMenu(locale, translations)}
      ${renderAppearanceMenu(t)}
    </div>
  </header>

  <main id="main-content">
    <section class="hero" id="top">
      <div class="hero-copy">
        <p class="status"><span aria-hidden="true"></span>${escapeHtml(t.hero.status)}</p>
        <p class="eyebrow">${escapeHtml(t.hero.eyebrow)}</p>
        <h1><span>${escapeHtml(t.hero.firstName)}</span><span>${escapeHtml(t.hero.lastName)}</span></h1>
        <h2>${escapeHtml(t.hero.title)}</h2>
        <p class="lede">${escapeHtml(t.hero.lede)}</p>
        <div class="actions">
          <a class="primary" href="#projects">${escapeHtml(t.hero.primaryAction)} <span aria-hidden="true">↘</span></a>
          <a class="secondary" href="#about">${escapeHtml(t.hero.secondaryAction)} <span aria-hidden="true">→</span></a>
        </div>
        <p class="stack-line"><strong>${escapeHtml(t.hero.coreStackLabel)}</strong><bdi>${escapeHtml(t.hero.coreStack)}</bdi></p>
      </div>
      <div class="hero-system">
        <div class="hero-diagram" aria-hidden="true">
          <div class="system-grid"></div><div class="orbit o1"></div><div class="orbit o2"></div>
          <svg class="robot-arm" viewBox="0 0 640 640" preserveAspectRatio="xMidYMid meet" focusable="false">
            <rect class="arm-plinth" x="70" y="548" width="200" height="22" rx="4"/>
            <path class="arm-body" d="M110 548 L130 486 H210 L230 548 Z"/>
            <g transform="rotate(-58 170 470)"><rect class="arm-body" x="150" y="440" width="270" height="60" rx="30"/></g>
            <g transform="rotate(-14 313 241)"><rect class="arm-body" x="293" y="217" width="215" height="48" rx="24"/></g>
            <g transform="translate(508 191) rotate(-20)">
              <rect class="arm-body" x="-14" y="14" width="28" height="22"/><rect class="arm-body" x="-34" y="34" width="68" height="20" rx="4"/>
              <path class="arm-finger" d="M-32 54 h12 v46 l-6 10 h-6 z"/>
              <path class="arm-finger" d="M32 54 h-12 v46 l6 10 h6 z"/>
            </g>
            <circle class="arm-joint" cx="170" cy="470" r="44"/><circle class="arm-joint-ring" cx="170" cy="470" r="24"/>
            <circle class="arm-joint" cx="313" cy="241" r="38"/><circle class="arm-joint-ring" cx="313" cy="241" r="20"/>
            <circle class="arm-joint arm-joint-sm" cx="508" cy="191" r="24"/><circle class="arm-hub" cx="508" cy="191" r="7"/>
          </svg>
          <span class="telemetry t1">${escapeHtml(t.hero.telemetryJoint)}</span>
          <span class="telemetry t2">${escapeHtml(t.hero.telemetryControl)}</span>
          <span class="telemetry t3">${escapeHtml(t.hero.telemetryState)}</span>
        </div>
        <div class="hero-portrait-frame">
          <img class="profile-portrait" src="/assets/ahmed-othman-portrait.webp?v=${assetVersions["assets/ahmed-othman-portrait.webp"]}" alt="${escapeHtml(t.about.portraitAlt)}" width="720" height="720" decoding="async" fetchpriority="high">
        </div>
      </div>
    </section>

    <section class="section projects" id="projects">
      <div class="section-head">
        <div><p class="eyebrow">${escapeHtml(t.sections.projects.eyebrow)}</p><h2>${escapeHtml(t.sections.projects.title)}</h2></div>
        <p>${escapeHtml(t.sections.projects.intro)}</p>
      </div>
      <fieldset class="filters">
        <legend class="visually-hidden">${escapeHtml(t.filters.label)}</legend>
        <button type="button" data-filter="all" data-description="${escapeHtml(t.filters.descriptions.all)}" aria-pressed="true">${escapeHtml(t.filters.all)}</button>
        <button type="button" data-filter="robotics" data-description="${escapeHtml(t.filters.descriptions.robotics)}" aria-pressed="false">${escapeHtml(t.filters.robotics)}</button>
        <button type="button" data-filter="control" data-description="${escapeHtml(t.filters.descriptions.control)}" aria-pressed="false">${escapeHtml(t.filters.control)}</button>
        <button type="button" data-filter="ai" data-description="${escapeHtml(t.filters.descriptions.ai)}" aria-pressed="false">${escapeHtml(t.filters.ai)}</button>
        <button type="button" data-filter="embedded" data-description="${escapeHtml(t.filters.descriptions.embedded)}" aria-pressed="false">${escapeHtml(t.filters.embedded)}</button>
      </fieldset>
      <p class="filter-hint" id="filter-hint">${escapeHtml(t.filters.descriptions.all)}</p>
      <p class="filter-status" id="filter-status" role="status" aria-live="polite"
         data-count-one="${escapeHtml(t.accessibility.projectCountOne)}"
         data-count-many="${escapeHtml(t.accessibility.projectCountMany)}">${escapeHtml(initialCount)}</p>
      <div class="project-grid">
${projectCards}
      </div>
    </section>

    <section class="section career" id="experience">
      <div class="section-head">
        <div><p class="eyebrow">${escapeHtml(t.sections.career.eyebrow)}</p><h2>${escapeHtml(t.sections.career.title)}</h2></div>
        <p>${escapeHtml(t.sections.career.intro)}</p>
      </div>
      <div class="career-groups">
${career}
      </div>
    </section>

    <section class="section about" id="about">
      <div><p class="eyebrow">${escapeHtml(t.about.eyebrow)}</p><h2>${escapeHtml(t.about.title)}</h2></div>
      <div class="about-copy"><p>${escapeHtml(t.about.paragraphOne)}</p><p>${escapeHtml(t.about.paragraphTwo)}</p></div>
      <div class="principles">${principles}</div>
    </section>
  </main>

  <footer id="contact">
    <div><p class="eyebrow">${escapeHtml(t.footer.eyebrow)}</p><h2>${escapeHtml(t.footer.title)}</h2></div>
    <div class="footer-links">
      <a href="mailto:ahmad.mahmoud@tum.de">${escapeHtml(t.footer.email)} <span aria-hidden="true">↗</span></a>
      <a href="https://github.com/AhmadOthmann" rel="me noopener noreferrer" target="_blank">${escapeHtml(t.footer.github)} <span aria-hidden="true">↗</span><span class="visually-hidden"> (${escapeHtml(t.accessibility.externalLink)})</span></a>
      <a href="https://www.linkedin.com/in/ahmedothman-" rel="me noopener noreferrer" target="_blank">${escapeHtml(t.footer.linkedin)} <span aria-hidden="true">↗</span><span class="visually-hidden"> (${escapeHtml(t.accessibility.externalLink)})</span></a>
    </div>
    <small>${escapeHtml(t.footer.copyright)}</small>
  </footer>
</body>
</html>
`;
}

const cacheableAssets = ["theme-init.js", "styles.css", "script.js", "assets/ahmed-othman-portrait.webp"];
const assetVersions = Object.fromEntries(await Promise.all(cacheableAssets.map(async (asset) => {
  let source = await readFile(join(root, asset));
  if (asset.endsWith(".css") || asset.endsWith(".js")) {
    source = Buffer.from(source.toString("utf8").replace(/\r\n/g, "\n"), "utf8");
  }
  return [asset, createHash("sha256").update(source).digest("hex").slice(0, 12)];
})));

const translations = Object.fromEntries(await Promise.all(languageOrder.map(async (locale) => {
  const source = await readFile(join(root, "i18n", `${locale}.json`), "utf8");
  return [locale, JSON.parse(source)];
})));

for (const locale of languageOrder) {
  const output = join(root, locales[locale].output);
  await mkdir(dirname(output), { recursive: true });
  await writeFile(output, renderPage(locale, translations), "utf8");
}

console.log("Generated English, German and Arabic portfolio pages.");
