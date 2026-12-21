const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const root = path.join(__dirname, "..");
const origin = "https://mubashirsikander.com";
const owner = "Hafiz Mubashir Sikander";
const check = process.argv.includes("--check");
const read = file => fs.readFileSync(path.join(root, file), "utf8").replace(/\r\n/g, "\n");
const data = {};
vm.runInNewContext(read("js/projects.js"), { window: data }, { filename: "js/projects.js" });

const html = text => String(text).replace(/[&<>"']/g, character => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
})[character]);
const route = project => `/projects/${project.caseStudy.slug || project.id}/`;
const person = { "@id": origin + "/#person" };
const scriptJson = value => JSON.stringify(value).replace(/</g, "\\u003c");
const chips = items => items.map(item => `<span class="chip">${html(item)}</span>`).join("");
const arrow = '<svg class="i sm arr" aria-hidden="true"><use href="#i-arrow-right"/></svg>';
const image = (src, width, height, alt, attributes = "") =>
  `<img src="${src}" width="${width}" height="${height}" alt="${html(alt)}"${attributes}>`;

const symbol = (name, className) => `<svg class="${className}" aria-hidden="true"><use href="#i-${name}"/></svg>`;

const DV = "https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons/";
const TECH = {
  Flutter: "flutter/flutter-original", Dart: "dart/dart-original", Firebase: "firebase/firebase-plain",
  Unity: "unity/unity-original", "C#": "csharp/csharp-original", Java: "java/java-original",
  "C++": "cplusplus/cplusplus-original", MySQL: "mysql/mysql-original", Git: "git/git-original",
  GitHub: "github/github-original", "Android development": "android/android-original"
};
const PALETTE = ["var(--p)", "var(--c)", "var(--k)", "var(--g)", "var(--a)"];
function tech(name, idx = 0) {
  const iconPath = TECH[name];
  const color = PALETTE[idx % PALETTE.length];
  const ch = html(name.replace(/[^A-Za-z0-9#+]/g, "").slice(0, 2));
  const mono = name === "Unity" || name === "GitHub" ? ' class="mono-logo"' : "";
  const img = iconPath ? `<img src="${DV + iconPath}.svg" alt="" aria-hidden="true" width="22" height="22" loading="lazy" decoding="async"${mono} onload="this.classList.add('ok');this.parentNode.classList.add('ok')" onerror="this.remove()">` : "";
  return `<span class="ti" style="--tc:${color}" aria-hidden="true">${ch}${img}</span>`;
}

function skillCards() {
  const projectsUsing = name => data.P.filter(project => project.t.some(tool => tool.toLowerCase() === name.toLowerCase())).map(project => project.n);
  let tileIndex = 0;
  return data.SK.map(([category, tools, note, iconName], i) => {
    const accent = PALETTE[i % PALETTE.length];
    const tiles = tools.map(name => {
      const projects = projectsUsing(name);
      const tip = projects.length ? "Used in " + projects.join(", ") : "Listed on my LinkedIn profile";
      return `            <span class="tile" tabindex="0" style="--tc:${accent}" aria-label="${html(name)}. ${html(tip)}">${tech(name, ++tileIndex)}${html(name)}<span class="tip" role="tooltip" aria-hidden="true">${html(tip)}</span></span>`;
    }).join("\n");
    return `          <article class="card skc spot rv" style="--ac:${accent};--i:${i % 3}">
            <h3><span class="ico">${symbol(iconName, "i sm")}</span>${html(category)}</h3>
            <p class="note">${html(note)}</p>
            <div class="tiles">
${tiles}
            </div>
          </article>`;
  }).join("\n");
}

function recommendations() {
  const ini = n => n.split(" ").map(w => w[0]).slice(0, 2).join("");
  const avatar = ({ n, avatar: photo }) => {
    const image = photo ? `<img src="assets/recommendations/${html(photo.file)}" alt="" aria-hidden="true" width="40" height="40" loading="lazy" decoding="async" style="--avatar-zoom:${photo.zoom};--avatar-origin:${photo.origin}" onerror="this.remove()">` : "";
    return `<span class="av" aria-hidden="true">${html(ini(n))}${image}</span>`;
  };
  const slides = data.Q.map((q, k) => `<div class="rslide" role="group" aria-roledescription="slide" aria-label="${k + 1} of ${data.Q.length}">
    <figure class="card rcard spot" style="margin:0;--ac:var(--p)">${symbol("quote", "i qm")}
      <blockquote>${q.t.map(t => `<p>${html(t)}</p>`).join("")}</blockquote>
      <figcaption class="rwho">${avatar(q)}<span><b>${html(q.n)}</b><span>${html(q.r)}</span><span>${html(q.rel)}</span></span></figcaption>
    </figure></div>`).join("");
  const dots = data.Q.map((q, k) => `<button type="button" aria-label="Show recommendation ${k + 1} from ${html(q.n)}" ${k === 0 ? 'aria-current="true"' : ""}></button>`).join("");
  return { slides, dots };
}

function preview(project, className, sizes, lazy, prefix = "") {
  const folder = prefix + data.PM[project.id].d;
  const sources = [600, 900, 1200].map(width => `${folder}thumb-${width}.webp ${width}w`).join(", ");
  return image(folder + "thumb-600.webp", 1200, 600, project.alt,
    ` class="${className}" srcset="${sources}" sizes="${sizes}" ${lazy ? 'loading="lazy"' : 'fetchpriority="high"'} decoding="async"`);
}

function card(project) {
  const icon = image(data.PM[project.id].d + "icon.png", 44, 44, "", ' class="picon" aria-hidden="true" loading="lazy" decoding="async"');
  const desktopSizes = data.P.length === 2 ? "(min-width:1196px) 560px, (min-width:960px) 48vw" : "(min-width:1196px) 367px, (min-width:960px) 31vw";
  return `          <article class="card fcard travel glow spot tilt shine" id="project-${project.id}" style="--ac:${project.ac};--tc:${project.ac}">
            <div class="fprev">${preview(project, "pmedia", desktopSizes + ", (min-width:760px) 46vw, 100vw", true)}</div>
            <div class="fbody">
              <span class="st">${html(project.st)}</span>
              <div class="ptitle">${icon}<div><h3>${html(project.n)}</h3><div class="cat">${html(project.cat)}</div></div></div>
              <p>${html(project.d)}</p>
              <div class="chips">${chips(project.t.slice(0, 3))}</div>
              <div class="role"><b>My role</b> <span>${html(project.role)}</span></div>
              <a class="cta" href="${route(project).slice(1)}">Read the ${html(project.n)} case study ${arrow}</a>
            </div>
          </article>`;
}

function screenshot(project, [file, caption]) {
  const media = data.PM[project.id];
  const [, width, height, alt] = media.s.find(shot => shot[0] === file);
  const src = `../../${media.d}shots/${file}`;
  return `          <figure class="study-shot">
            <a href="${src}" aria-label="Open full-size screenshot: ${html(alt)}">${image(src, width, height, alt, ' loading="lazy" decoding="async"')}</a>
            <figcaption>${html(caption)}</figcaption>
          </figure>`;
}

function casePage(project, themeIcons) {
  const study = project.caseStudy;
  const url = origin + route(project);
  const socialImage = `${origin}/${data.PM[project.id].d}thumb-1200.webp`;
  const linkUrl = label => project.l.find(link => link[0] === label)[1];
  const links = study.links.map(label => {
    return [label === "Website" ? `${project.n} website` : `${project.n} on ${label}`, linkUrl(label)];
  });
  if (study.award) links.push(["See the KFUEIT award", "#award"]);
  const actions = links.map(([label, href], i) =>
    `<a class="btn${i === 0 ? " pri" : ""}" href="${html(href)}">${html(label)}</a>`).join("\n          ");
  const pageSchema = {
    "@type": "WebPage",
    "@id": url + "#webpage",
    url,
    name: study.title,
    description: study.description,
    ...(study.lastModified && { dateModified: study.lastModified }),
    inLanguage: "en",
    isPartOf: { "@id": origin + "/#website" },
    author: person,
    primaryImageOfPage: { "@type": "ImageObject", url: socialImage, width: 1200, height: 600 }
  };
  let subject;
  if (!project.unlisted && study.about) {
    const { personRole, websiteLink, installLink, ...properties } = study.about;
    subject = {
      ...properties,
      "@id": url + "#project",
      name: project.n,
      description: project.d,
      url: websiteLink ? linkUrl(websiteLink) : url,
      ...(installLink && { installUrl: linkUrl(installLink) }),
      image: socialImage,
      [personRole]: person,
      subjectOf: { "@id": pageSchema["@id"] }
    };
    pageSchema.mainEntity = { "@id": subject["@id"] };
  }
  const breadcrumbId = url + "#breadcrumb";
  const schema = project.unlisted
    ? { "@context": "https://schema.org", ...pageSchema }
    : {
      "@context": "https://schema.org",
      "@graph": [
        { ...pageSchema, breadcrumb: { "@id": breadcrumbId } },
        {
          "@type": "BreadcrumbList",
          "@id": breadcrumbId,
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Portfolio", item: origin + "/" },
            { "@type": "ListItem", position: 2, name: project.n, item: url }
          ]
        },
        ...(subject ? [subject] : [])
      ]
    };
  const breadcrumb = project.unlisted ? "" : `
    <nav class="study-breadcrumb" aria-label="Breadcrumb">
      <ol role="list">
        <li><a href="../../">Portfolio</a></li>
        <li aria-current="page"><span aria-hidden="true">/</span> ${html(project.n)}</li>
      </ol>
    </nav>`;
  const award = study.award ? `
        <figure class="study-award" id="award">
          ${image("../../" + study.award[0], ...study.award.slice(1), ' loading="lazy" decoding="async"')}
          <figcaption>${html(study.award[3])}</figcaption>
        </figure>` : "";

  return `<!DOCTYPE html>
<!-- Generated by scripts/render-projects.cjs from js/projects.js. -->
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>${html(study.title)}</title>
  <meta name="description" content="${html(study.description)}">
  <meta name="author" content="${owner}">
  <meta name="robots" content="${project.unlisted ? "noindex" : "max-image-preview:large"}">
  <link rel="canonical" href="${url}">
  <meta name="theme-color" content="#f2f6ff" media="(prefers-color-scheme: light)">
  <meta name="theme-color" content="#071620" media="(prefers-color-scheme: dark)">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="${owner}">
  <meta property="og:title" content="${html(study.title)}">
  <meta property="og:description" content="${html(study.description)}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${socialImage}">
  <meta property="og:image:type" content="image/webp">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="600">
  <meta property="og:image:alt" content="${html(project.alt)}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${html(study.title)}">
  <meta name="twitter:description" content="${html(study.description)}">
  <meta name="twitter:image" content="${socialImage}">
  <meta name="twitter:image:alt" content="${html(project.alt)}">
  <link rel="icon" href="../../favicon.ico" sizes="48x48">
  <link rel="icon" type="image/png" sizes="32x32" href="../../assets/favicon-32.png">
  <link rel="apple-touch-icon" href="../../assets/apple-touch-icon.png">
  <link rel="preload" href="../../assets/fonts/bricolage-grotesque-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
  <script type="application/ld+json">${scriptJson(schema)}</script>
  <link rel="stylesheet" href="../../css/styles.css">
  <script src="../../js/theme.js"></script>
  <link rel="stylesheet" href="../../css/animations.css">
</head>
<body>
  <a class="skip" href="#main">Skip to content</a>
  <svg aria-hidden="true" width="0" height="0" style="position:absolute">
${themeIcons}
  </svg>
  <header class="navw study-nav">
    <nav class="nav" aria-label="Main">
      <a class="mono" href="../../" aria-label="MS, ${owner} home">MS</a>
      <a class="btn sm" href="../../#projects">Projects</a>
      <a class="btn sm" href="../../#contact">Contact</a>
      <button class="ibtn theme-btn" type="button" aria-label="Switch theme">
        <svg class="i sun" aria-hidden="true"><use href="#i-sun"/></svg>
        <svg class="i moon" aria-hidden="true"><use href="#i-moon"/></svg>
      </button>
    </nav>
  </header>
  <main class="wrap study" id="main" tabindex="-1" style="--ac:${project.ac}">${breadcrumb}
    <article>
      <header class="study-hero">
        <div>
          <p class="study-status">${html(project.cat)}</p>
          <h1>${html(project.n)}</h1>
          <p class="study-role">${owner} · ${html(project.role)}</p>
          <p class="lead">${html(project.d)}</p>
          <div class="row">
          ${actions}
          </div>
        </div>
        ${preview(project, "study-preview", "(min-width:1196px) 510px, (min-width:760px) 44vw, 100vw", false, "../../")}
      </header>
      <section class="study-copy" aria-labelledby="overview">
        <h2 class="h2" id="overview">Project overview</h2>
${study.overview.map(paragraph => `        <p>${html(paragraph)}</p>`).join("\n")}
        <div class="chips">${chips(project.t)}</div>${award}
      </section>
      <section aria-labelledby="screenshots">
        <h2 class="h2" id="screenshots">Screenshots</h2>
        <div class="study-shots ${data.PM[project.id].k}">
${study.shots.map(shot => screenshot(project, shot)).join("\n")}
        </div>
      </section>
    </article>
    <div class="study-end">
      <div class="row">
        <a class="btn" href="../../#projects">View all projects</a>
        <a class="btn pri" href="../../#contact">Hire me</a>${study.service ? `
        <a class="study-service" href="../../${html(study.service[1])}">${html(study.service[0])}</a>` : ""}
      </div>
    </div>
  </main>
  <footer class="study-foot">
    <div class="wrap row">
      <a href="../../">${owner}</a>
      <a href="../../resume/flutter-developer-resume.pdf" download>Download résumé</a>
    </div>
  </footer>
</body>
</html>
`;
}

function replaceRegion(source, name, content) {
  const pattern = new RegExp(`(<!-- ${name}: start -->)\\n[\\s\\S]*?(^ *<!-- ${name}: end -->)`, "m");
  if (!pattern.test(source)) throw new Error(`Missing homepage markers for ${name}`);
  return source.replace(pattern, (_, start, end) => `${start}\n${content}\n${end}`);
}

function output(file, content) {
  const full = path.join(root, file);
  if (fs.existsSync(full) && read(file) === content) return;
  if (check) {
    console.error(`Out of date: ${file}`);
    process.exitCode = 1;
    return;
  }
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content);
}

let home = read("index.html");
const themeIcons = ["sun", "moon"].map(id => home.match(new RegExp(`^      <symbol id="i-${id}"[^]*?</symbol>`, "m"))[0]).join("\n");
const cards = data.P.map(card).join("\n");
const emailHref = `mailto:${data.CONTACT_EMAIL}?subject=Portfolio%20project%20inquiry`;
const phone = data.CONTACT_PHONE.trim();
const phoneHref = `tel:${phone.replace(/\s/g, "")}`;
const { linkedin, github, fiverr } = data.LINKS;
const profileMarkup = /(<script type="application\/ld\+json">)([\s\S]+?)(<\/script>)/;
const homeSchema = JSON.parse(home.match(profileMarkup)[2]);
const profile = homeSchema["@graph"].find(item => item["@type"] === "ProfilePage");
homeSchema["@graph"].find(item => item["@id"] === person["@id"]).sameAs = [linkedin, github, fiverr].filter(Boolean);
home = home.replace(profileMarkup, (_, start, _contents, end) => start + scriptJson(homeSchema) + end);
home = replaceRegion(home, "project cards", `        <div class="feat">\n${cards}\n        </div>`);
const projectFooter = data.P.map(project => `            <li><a href="${route(project).slice(1)}">${html(project.n)} case study</a></li>`);
home = replaceRegion(home, "project footer", `          <ul>\n${projectFooter.join("\n")}\n          </ul>`);
const productLabels = new Set(["Google Play", "App Store", "Website", "Privacy policy"]);
const productLinks = data.P.flatMap(project => project.l.filter(([label]) => productLabels.has(label)).map(([label, href]) =>
  `            <li><a href="${html(href)}">${html(project.n)} · ${html(label)}</a></li>`));
home = replaceRegion(home, "product links", productLinks.join("\n"));
home = replaceRegion(home, "contact actions", [
  fiverr && `            <a class="btn pri" href="${html(fiverr)}">Hire me on Fiverr ${arrow}</a>`,
  phone && `            <a class="btn" href="${html(phoneHref)}">Call ${html(phone)}</a>`,
  `            <a class="btn email-action" href="${html(emailHref)}">${html(data.CONTACT_EMAIL)}</a>`,
  `            <a class="btn" href="${html(linkedin)}">Message me on LinkedIn</a>`
].filter(Boolean).join("\n"));
home = replaceRegion(home, "footer contact", [
  phone && `            <li><a href="${html(phoneHref)}">${html(phone)}</a></li>`,
  `            <li><a href="${html(emailHref)}">${html(data.CONTACT_EMAIL)}</a></li>`,
  `            <li><a href="${html(linkedin)}">LinkedIn</a></li>`,
  `            <li><a href="${html(github)}">GitHub</a></li>`,
  fiverr && `            <li><a href="${html(fiverr)}">Fiverr</a></li>`
].filter(Boolean).join("\n"));
const onStores = data.P.filter(project => ["android", "ios", "both"].includes(project.plat)).length;
const heroStats = [[data.P.length, "Projects"], [onStores, "On app stores"], [data.FACTS.awards, "Awards in 2026"]].map(([value, label]) =>
  `            <div><b>${value}</b><span>${label}</span></div>`).join("\n");

// orbiting tech (decorative)
const orbit = ["Flutter", "Unity", "Firebase", "Dart"].map(name =>
  `            <div class="orb"><span>${tech(name)}</span></div>`).join("\n");

const { slides, dots } = recommendations();
const { careerStart, awards, timeZone } = data.FACTS;
const settings = {
  careerStart,
  awards,
  timeZone,
  projectCounts: {
    all: data.P.length,
    mobile: data.P.filter(project => project.c.includes("mobile")).length,
    web: data.P.filter(project => project.c.includes("web")).length,
    games: data.P.filter(project => project.c.includes("games")).length
  },
  formEndpoint: data.FORM_ENDPOINT
};
const regions = {
  "hero stats": heroStats,
  orbit,
  skills: skillCards(),
  "recommendation dots": dots,
  recommendations: slides,
  "homepage settings": `  <script type="application/json" id="homepage-settings">${scriptJson(settings)}</script>`
};
for (const [region, markup] of Object.entries(regions)) {
  home = replaceRegion(home, region, markup);
}
output("index.html", home);
for (const project of data.ALL_PROJECTS.filter(project => project.caseStudy)) {
  output(`.${route(project)}index.html`, casePage(project, themeIcons));
}

const sitemapEntries = [["/", profile.dateModified], ...data.P.map(project => [route(project), project.caseStudy.lastModified])];
output("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapEntries.map(([url, lastmod]) => `  <url>
    <loc>${origin}${url}</loc>${lastmod ? `\n    <lastmod>${html(lastmod)}</lastmod>` : ""}
  </url>`).join("\n")}
</urlset>
`);
