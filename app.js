/* AlleyOS prototype
   Routes (hash-based so every view is shareable and browser Back works):
     (empty) | #/lock                lock screen
     #/home                          home screen
     #/<app>                         app panel, e.g. #/resume, #/projects
     #/projects/<slug>               project page, e.g. #/projects/config-generator
*/
(() => {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const motionQuery = matchMedia('(prefers-reduced-motion: reduce)');
  const reduced = () => motionQuery.matches;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const todo = (label = 'confirm') => `<span class="todo">${label}</span>`;

  /* ---------------- Icons ---------------- */
  const ICONS = {
    person: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20c1.2-3.6 4-5.5 7-5.5s5.8 1.9 7 5.5"/>',
    doc: '<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4M9.5 11h6M9.5 14.5h6M9.5 18h4"/>',
    folder: '<path d="M3 7.5A1.5 1.5 0 0 1 4.5 6h4l2 2h9A1.5 1.5 0 0 1 21 9.5v8a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5z"/>',
    briefcase: '<rect x="3" y="7" width="18" height="12" rx="2"/><path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7M3 12.5h18"/>',
    cap: '<path d="M2.5 9 12 5l9.5 4L12 13z"/><path d="M6.5 11v4.5c0 1.2 2.5 2.5 5.5 2.5s5.5-1.3 5.5-2.5V11M21.5 9v5"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7"/>',
    paddle: '<circle cx="10" cy="10" r="6.5"/><path d="m14.6 14.6 5.4 5.4"/><circle cx="19" cy="5" r="1.6"/>',
    mail: '<rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="m3.5 7 8.5 6 8.5-6"/>',
    code: '<path d="m8.5 8-4 4 4 4M15.5 8l4 4-4 4M13.5 5.5l-3 13"/>',
    linkedin: '<rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="M8 10.5V16M8 7.8v.1M11.5 16v-5.5M11.5 13c0-1.6 1-2.6 2.4-2.6S16 11.4 16 13v3"/>',
    home: '<path d="m3.5 11 8.5-7 8.5 7M6 9.5V20h12V9.5"/>',
    back: '<path d="m14.5 5-7 7 7 7"/>',
    lock: '<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',
    ext: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
    print: '<path d="M7 9V3h10v6M7 17H4v-7h16v7h-3M7 14h10v7H7z"/>',
    db: '<ellipse cx="12" cy="6" rx="7" ry="2.5"/><path d="M5 6v12c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5V6M5 12c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5"/>',
    net: '<circle cx="5" cy="17" r="2"/><circle cx="12" cy="6" r="2"/><circle cx="19" cy="17" r="2"/><path d="M6.2 15.4 10.8 7.7M13.2 7.7l4.6 7.7M7 17h10"/>',
    tool: '<path d="M14.5 6.5a4 4 0 0 0 5 5L12 19a2.1 2.1 0 0 1-3-3z"/><path d="M14.5 6.5 17 4l3 3-2.5 2.5"/>',
    form: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',
    files: '<path d="M8 3h7l4 4v11H8z"/><path d="M5 7v14h11"/>',
    upload: '<path d="M12 16V4M7 9l5-5 5 5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/>',
    api: '<path d="M8 7 3 12l5 5M16 7l5 5-5 5"/>',
    compare: '<rect x="3" y="5" width="7" height="14" rx="1.5"/><rect x="14" y="5" width="7" height="14" rx="1.5"/><path d="M10 12h4"/>',
    flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
    shield: '<path d="M12 3 5 6v6c0 4 3 7 7 9 4-2 7-5 7-9V6z"/>',
  };
  const svg = (name) => `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${ICONS[name]}</svg>`;

  /* ---------------- Content ---------------- */
  const LINKS = {
    github: 'https://github.com/alley-w',
    linkedin: 'https://www.linkedin.com/in/alley-wu-585483379/',
  };
  // Put together in the browser so the address never sits whole in the page source.
  const EMAIL = ['alley.wcy', 'gmail.com'].join('@');

  // Project data and groups live in lib/projects.js (shared with the Node tests).
  const { PROJECTS, GROUPS, SPORT_PHOTOS } = window.AlleyLib;
  const projectLink = (slug) => { const p = PROJECTS.find((x) => x.slug === slug); return `<a href="#/projects/${slug}">${esc(p.short || p.title)}</a>`; };
  /* ---------------- Apps ---------------- */
  const APPS = {
    about:      { name: 'About Me',   icon: 'person',    tile: 't-lav' },
    resume:     { name: 'Resume',     icon: 'doc',       tile: 't-paper' },
    projects:   { name: 'Projects',   icon: 'folder',    tile: 't-sky' },
    experience: { name: 'Experience', icon: 'briefcase', tile: 't-yellow' },
    education:  { name: 'Education',  icon: 'cap',       tile: 't-coral' },
    skills:     { name: 'Skills',     icon: 'gear',      tile: 't-mint' },
    sports:     { name: 'Sports',     icon: 'paddle',    tile: 't-red' },
    contact:    { name: 'Contact',    icon: 'mail',      tile: 't-char' },
    github:     { name: 'GitHub',     icon: 'code',      tile: 't-char', href: LINKS.github },
    linkedin:   { name: 'LinkedIn',   icon: 'linkedin',  tile: 't-li',   href: LINKS.linkedin },
  };
  const GRID = ['about', 'education', 'skills', 'sports', 'github', 'linkedin'];
  const DOCK = ['resume', 'projects', 'experience', 'contact'];

  function appLink(id, i) {
    const a = APPS[id];
    if (a.href) {
      return `<li style="--i:${i}"><a class="app" href="${a.href}" target="_blank" rel="noopener noreferrer" data-app="${id}">
        <span class="tile ${a.tile}">${svg(a.icon)}<span class="ext-badge">${svg('ext')}</span></span>
        <span class="label">${a.name}<span class="sr-only"> (opens in a new tab)</span></span></a></li>`;
    }
    return `<li style="--i:${i}"><a class="app" href="#/${id}" data-app="${id}" data-launch>
      <span class="tile ${a.tile}">${svg(a.icon)}</span><span class="label">${a.name}</span></a></li>`;
  }

  /* ---------------- Page renderers ---------------- */
  const smallIcon = (name) => svg(name).replace('<svg', '<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"');

  const PAGES = {
    about: () => `
      <article class="prose">
        <p class="kicker">Contact card</p>
        <h1>Hi, I'm Alley.</h1>
        <p>I’m Alley, a Computer Science student at the University of British Columbia. In my telecommunications co-op at BC Hydro, I build tools that make the engineering design process more convenient and accurate. I’m always interested in exploring new things, and I like finding room for creativity in what I build.</p>
        <p>Outside my co-op, I’ve explored healthcare trends with a team at DataFest, tutored high school students in math and chemistry, and managed expenses for UBC’s table tennis team.</p>
        <div class="card-row">
          <div class="mini-card"><h3>Languages</h3><p>English · Mandarin</p></div>
          <div class="mini-card"><h3>Right now</h3><p>Transmission Telecommunications Co-op at BC Hydro</p></div>
        </div>
        <p><a href="#/projects">See my projects →</a></p>
      </article>`,

    resume: () => `
      <div class="resume-tools">
        <button class="btn btn-primary btn-sm" type="button" data-action="print">${smallIcon('print')} Print / save as PDF</button>
      </div>
      <article class="resume-doc" aria-label="Resume">
        <header>
          <h1>Chuyun (Alley) Wu</h1>
          <p class="contact">
            <a href="${LINKS.github}" target="_blank" rel="noopener noreferrer">github.com/alley-w</a> ·
            <a href="${LINKS.linkedin}" target="_blank" rel="noopener noreferrer">LinkedIn</a>
          </p>
        </header>

        <h2>Skills summary</h2>
        <div class="r-item">
          <div><b>Programming &amp; scripting:</b> Python, SQL, Java, C++, HTML, CSS</div>
          <div><b>Databases:</b> MariaDB, PostgreSQL, relational databases, data validation and querying</div>
          <div><b>Frameworks &amp; APIs:</b> Django, FastAPI, REST APIs, React</div>
          <div><b>Systems &amp; tools:</b> Linux, Docker, Git, GitHub, Nginx, SolarWinds, SNMP, Visio</div>
          <div><b>Technical skills:</b> Backend development, database integration, automation, API integration, system monitoring, troubleshooting</div>
        </div>

        <h2>Education</h2>
        <div class="r-item"><div class="r-row"><b>University of British Columbia</b></div><div>Computer Science, 3rd year</div></div>

        <h2>Work experience</h2>
        <div class="r-item">
          <div class="r-row"><b>BC Hydro · Telecommunications Engineer Co-op, Full-Stack Development &amp; Automation</b><span>May 2026 – present</span></div>
          <ul>
            <li>Developed a centralized audit portal using Python, Django, Docker, and REST APIs to validate cross-platform data and visualize system discrepancies.</li>
            <li>Built Python-based validation tools to analyze network topology, detect inconsistencies, and generate diagnostic reports.</li>
            <li>Developed a full-stack Django and MariaDB application to automate equipment configuration and manage stored settings.</li>
            <li>Implemented SolarWinds dashboards using REST APIs and SNMP to monitor device telemetry, connectivity, and operational status.</li>
            <li>Deployed and maintained internal applications on Linux using Docker and Nginx, troubleshooting configuration and connectivity issues.</li>
            <li>Collaborated with engineers to develop automation tools that streamline workflows and improve operational efficiency.</li>
          </ul>
        </div>

        <h2>Leadership &amp; activities</h2>
        <div class="r-item">
          <div class="r-row"><b>UBC Table Tennis Team · Finance Officer</b><span>May 2025 – April 2026</span></div>
          <ul>
            <li>Managed financial records, reimbursements, and expense tracking while coordinating with UBC Thunderbird Sport Clubs administration.</li>
            <li>Collaborated with team members to organize fundraising initiatives and support club operations.</li>
          </ul>
        </div>

        <h2>Technical projects</h2>
        <div class="r-item">
          <div class="r-row"><b>${projectLink('datafest-2026')} · Data Analyst &amp; Machine Learning Developer</b><span>March 2026</span></div>
          <ul>
            <li>Cleaned and analyzed 7.6M+ healthcare encounter records using Python, pandas, and NumPy; performed exploratory analysis of temporal and demographic patterns.</li>
            <li>Performed feature engineering and trained Linear Regression and Random Forest models to forecast infectious disease trends and classify higher-risk periods.</li>
          </ul>
        </div>
      </article>`,

    projects: () => `
      <div class="prose" style="max-width:none">
        <p class="files-path">${smallIcon('folder')} Alley's Files › <b>Projects</b></p>
        <h1>Projects</h1>
        ${GROUPS.map(([g, label]) => `
          <h2>${label}</h2>
          <ul class="file-grid">
            ${PROJECTS.filter((p) => p.group === g).map((p) => `
              <li><a class="file-card ${g === 'coop' ? 'ready' : g === 'github' ? 'gh' : ''}" href="#/projects/${p.slug}" data-launch>
                <span class="folder" aria-hidden="true"></span>
                <h3>${esc(p.title)}</h3>
                <p>${esc(p.card)}</p>
                ${p.repo ? `<span class="meta">${esc(p.tags.join(' · '))}</span>` : ''}
              </a></li>`).join('')}
          </ul>`).join('')}
      </div>`,

    experience: () => `
      <article class="prose">
        <p class="kicker">Timeline</p>
        <h1>Experience</h1>
        <ol class="timeline">
          <li>
            <h3>BC Hydro · Transmission Telecommunications Co-op</h3>
            <p><b>May 2026 – present</b></p>
            <ul>
              <li>Adapted a Python configuration script into a Django application. Built forms for different equipment types and stored settings in a relational database so configurations could be edited and regenerated.</li>
              <li>Wrote scheduled imports and REST endpoints for engineering records. Added checks to skip unchanged inputs and tested how imports handled invalid updates.</li>
              <li>Implemented route-matching logic that normalized identifiers, compared endpoints in either direction, and checked paths for missing connections.</li>
              <li>Automated parts of SolarWinds monitoring with PowerShell. Collected telemetry through a REST API, reused a cached snapshot across monitors, and synchronized monitor assignments as new items were discovered. Configured SNMP polling for device metrics.</li>
              <li>Deployed applications with Docker on Linux and documented how colleagues could verify polling, troubleshoot imports, and maintain the services.</li>
            </ul>
            <p>Related: ${PROJECTS.filter((p) => p.group === 'coop').map((p) => projectLink(p.slug)).join(' · ')}</p>
          </li>
          <li>
            <h3>Math Tutoring Network · Math &amp; Chemistry Tutor</h3>
            <p><b>Began September 2024</b></p>
            <p>Tutored students one-on-one in Grades 10–12 math and chemistry, including IB coursework. I adapted explanations to how each student learned and wrote lesson notes to track what we had covered.</p>
          </li>
          <li>
            <h3>UBC Table Tennis Team · Finance Officer</h3>
            <p><b>May 2025 – April 2026.</b> <a href="#/sports">Read the story →</a></p>
          </li>
        </ol>
      </article>`,

    education: () => `
      <article class="prose">
        <p class="kicker">Courses</p>
        <h1>Education</h1>
        <ol class="edu-timeline">
          <li>
            <span class="tl-when">2024</span>
            <div class="tl-card"><h3>Semiahmoo Secondary School</h3><p>International Baccalaureate (IB) · Graduated</p></div>
          </li>
          <li>
            <span class="tl-when">2024 – now</span>
            <div class="tl-card"><h3>University of British Columbia</h3><p>Computer Science · 3rd year</p></div>
          </li>
          <li>
            <span class="tl-when">2026</span>
            <div class="tl-card"><h3>Hackathons</h3><p>${projectLink('datafest-2026')} · ${projectLink('youcode-2026')} · ${projectLink('wellbeeing')}</p></div>
          </li>
        </ol>
      </article>`,

    skills: () => {
      const rows = [
        ['code', 't-lav', 'Backend', 'Python · Java · SQL · Django · REST APIs', ['config-generator', 'youcode-2026', 'network-sql-assistant']],
        ['compare', 't-mint', 'Data analysis', 'pandas · NumPy', ['datafest-2026']],
        ['gear', 't-char', 'Deployment', 'Linux · Docker · Nginx', ['data-platform', 'network-sql-assistant']],
        ['net', 't-sky', 'Network monitoring', 'PowerShell · SolarWinds · SNMP', ['monitoring-automation']],
      ];
      return `
      <article class="prose">
        <p class="kicker">Settings</p>
        <h1>Skills</h1>
        <p>For backend projects, I work with Python, Java, SQL, Django, and REST APIs. For data analysis, I use pandas and NumPy. My deployment experience includes Linux, Docker, and Nginx.</p>
        <ul class="settings">
          ${rows.map(([ic, t, name, list, slugs]) => `<li><span class="sw ${t}">${svg(ic)}</span><div><b>${name}</b><small>${list}<br>See: ${slugs.map(projectLink).join(' · ')}</small></div></li>`).join('')}
        </ul>
      </article>`;
    },

    sports: () => `
      <article class="prose">
        <p class="kicker">Sports</p>
        <h1>Table tennis, badminton and Chinese dance</h1>
        <ul class="activities">
          <li class="mini-card">
            <h2>Table tennis</h2>
            <p>UBC Table Tennis Team since 2024 · Finance officer 2025–26</p>
            <ul class="tags" aria-label="Skills"><li>Teamwork</li><li>Responsibility</li><li>Organization</li></ul>
          </li>
          <li class="mini-card">
            <h2>Badminton</h2>
            <p>High school badminton team · Grades 10–12, 2021–2024</p>
            <ul class="tags" aria-label="Skills"><li>Teamwork</li><li>Commitment</li><li>Communication</li><li>Sportsmanship</li></ul>
          </li>
          <li class="mini-card">
            <h2>Chinese traditional dance</h2>
            <p>Beijing Dance Academy graded exam, Level 10 (<span lang="zh-Hans">北舞十级</span>)</p>
            <ul class="tags" aria-label="Skills"><li>Discipline</li><li>Perseverance</li><li>Performing under pressure</li><li>Attention to detail</li></ul>
          </li>
        </ul>
        <h2 class="activity-head">Table tennis: finance officer</h2>
        <p class="lede">UBC Table Tennis Team · May 2025 – April 2026</p>
        <p>I’ve played on the team since 2024, and as finance officer I learned the practical side of running a club’s money. I budgeted for the team, tracked expenses and reimbursements in Excel, and kept the club’s financial records organized in SharePoint.</p>
        <p>The role also meant working with people: coordinating with UBC Thunderbird Sport Clubs administration, following each reimbursement through until it was paid, and fundraising with teammates.</p>
        <ul class="tags" aria-label="Skills I built">
          <li>Budgeting</li><li>Excel</li><li>SharePoint</li><li>Expense tracking</li><li>Reimbursements</li><li>Fundraising</li><li>Working with administration</li>
        </ul>
      </article>
      <section class="pong" aria-labelledby="pong-title">
        <h3 id="pong-title">Table tennis medals and team</h3>
        <p class="pong-hint">University and high school provincial results. Tap a photo to see it larger.</p>
        <div class="rally">
          <span class="rally-pet" aria-hidden="true"></span>
          <span class="rally-shadow" aria-hidden="true"></span>
          <span class="rally-ball" aria-hidden="true"></span>
          <ul class="rally-cards">
            ${SPORT_PHOTOS.map((p, i) => `
            <li>
              <button type="button" class="rally-card" data-photo="${i}" aria-haspopup="dialog">
                <span class="rally-photo"><img src="${p.src}" alt="" decoding="async" style="--pos:${p.pos}"></span>
                <b>${esc(p.title)}</b>
                <span>${esc(p.label)}</span>
              </button>
            </li>`).join('')}
          </ul>
        </div>
      </section>`,

    contact: () => `
      <article class="prose">
        <p class="kicker">Mail</p>
        <h1>Say hello</h1>
        <div class="card-row">
          <div class="mini-card"><h3>Email</h3><p><a href="mailto:${EMAIL}">${EMAIL}</a></p>
            <button type="button" class="copy-btn" data-action="copy-email">Copy email</button><span class="copy-note" role="status"></span></div>
          <div class="mini-card"><h3>LinkedIn</h3><p><a href="${LINKS.linkedin}" target="_blank" rel="noopener noreferrer">alley-wu</a></p></div>
          <div class="mini-card"><h3>GitHub</h3><p><a href="${LINKS.github}" target="_blank" rel="noopener noreferrer">alley-w</a></p></div>
        </div>
      </article>`,
  };

  const GROUP_KICKER = { coop: 'BC Hydro co-op · Transmission Telecommunications', hackathon: 'Hackathon', github: 'Personal project · On GitHub', earlier: 'Earlier project · Youth AI program' };
  const SUBPAGES = {
    projects: (slug) => {
      const p = PROJECTS.find((x) => x.slug === slug);
      if (!p) return null;
      const steps = (p.steps || []).map(([ic, t], i) =>
        `${i ? '<span class="link" aria-hidden="true"></span>' : ''}<div class="step" style="--i:${i}">${svg(ic)}<span>${esc(t)}</span></div>`).join('');
      const more = PROJECTS.filter((x) => x.group === p.group && x !== p);
      return {
        title: p.short || p.title,
        html: `
        <article class="prose">
          <p class="kicker">${GROUP_KICKER[p.group]}</p>
          <h1>${esc(p.title)}</h1>
          ${p.body.map((b) => `<p>${esc(b)}</p>`).join('')}
          ${steps ? `<h2>How it works</h2><div class="pipeline" role="img" aria-label="${esc(p.steps.map((s) => s[1]).join(', then '))}">${steps}</div>` : ''}
          ${p.tags ? `<ul class="tags">${p.tags.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>` : ''}
          ${p.repo ? `<p><a class="btn btn-primary btn-sm" href="${p.repo}" target="_blank" rel="noopener noreferrer">${smallIcon('code')} View on GitHub<span class="sr-only"> (opens in a new tab)</span></a></p>` : ''}
          ${more.length ? `<h2>More ${p.group === 'github' ? 'on GitHub' : p.group === 'coop' ? 'from the co-op' : p.group === 'earlier' ? 'earlier projects' : 'hackathons'}</h2><p>${more.map((o) => projectLink(o.slug)).join(' · ')}</p>` : ''}
        </article>`,
      };
    },
  };

  /* ---------------- Elements ---------------- */
  const screen = $('#screen'), lock = $('#lock'), home = $('#home'), panel = $('#panel');
  const panelBody = $('#panel-body'), panelTitle = $('#panel-title'), panelBack = $('#panel-back'), panelHome = $('#panel-home');
  const guide = $('#guide'), petEl = $('#pet'), petBtn = $('#pet-btn'), bubble = $('#bubble');
  const bubbleText = $('#bubble-text'), bubbleActions = $('#bubble-actions');
  const guideChip = $('#guide-chip'), lockBtn = $('#lock-btn');
  const tray = $('#skill-tray'), chipList = $('#skill-chips');
  const thought = $('#thought'), cluster = $('#thought-cluster'), thoughtLive = $('#thought-live');

  $('#app-grid').innerHTML = GRID.map((id, i) => appLink(id, i + 2)).join('');
  $('#dock').innerHTML = DOCK.map((id, i) => appLink(id, i + 9)).join('');
  panelHome.innerHTML = `${svg('home')}<span class="lbl">Home</span>`;
  panelHome.setAttribute('aria-label', 'Home');
  panelBack.innerHTML = `${svg('back')}<span class="lbl">Projects</span>`;
  lockBtn.innerHTML = svg('lock');

  /* ---------------- Clock ---------------- */
  function tick() {
    const now = new Date();
    const t = now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }).replace(/\s?[AP]M$/i, '');
    $('#sb-time').textContent = t;
    $('#lock-time').textContent = t;
    $('#lock-date').textContent = now.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' });
  }
  tick();
  setInterval(tick, 15000);

  /* ---------------- Mochi sprite engine ----------------
     public/pets/mochi/mochi-spritesheet.webp is Mochi's original sheet: an even
     8-column × 11-row grid. Each animation is a list of [row, col] frames.
     Rows were identified by previewing the sheet:
       0 idle blink · 1–2 walk · 3 scuba dance (one hand pinching the nose, the other
       arm reaching out and waving) · 4 hop · 5 doze off / wake · 6 greeting / gesture
       7 think · 8 expressions · 9→10 head turning a full circle (twirl, and the
       head-tracking frames: see AlleyLib.headFrame)
     Rows 3 and 4 are drawn closer to the camera, so `scale` shrinks them to match. */
  const COLS = 8, ROWS = 11;
  const row = (r, cols) => cols.map((c) => [r, c]);
  const range = (n) => [...Array(n).keys()];
  const PET_ANIMS = {
    idle:  { frames: row(0, [0, 1, 2, 3, 4, 5]), fps: 10, loop: true, hold: 1400, still: [0, 0] }, // quick blink, eyes open most of the time
    walk:  { frames: row(2, range(8)), fps: 10, loop: true },
    point: { frames: row(6, range(6)), fps: 7, still: [6, 2] },
    hop:   { frames: row(4, range(5)), fps: 10, scale: 0.82 },
    greet: { frames: row(6, range(6)), fps: 7, still: [6, 2] },
    think: { frames: row(7, range(6)), fps: 6 },
    emote: { frames: row(8, range(6)), fps: 5, still: [8, 4] },
    happy: { frames: row(8, [0, 4, 4, 4, 5]), fps: 5, still: [8, 4] }, // big smile
    scuba: { frames: row(3, [0, 1, 2, 3]), fps: 6, scale: 0.86, still: [3, 0] },
    twirl: { frames: [...row(9, range(8)), ...row(10, range(8))], fps: 14 },
  };

  const Pet = (() => {
    let timer = null;
    let current = null;
    const show = ([r, c]) => { petEl.style.backgroundPosition = `${(c / (COLS - 1)) * 100}% ${(r / (ROWS - 1)) * 100}%`; };
    // e.g. play('greet', { repeat: 2, then: 'idle' })
    function play(name, { repeat = 1, flip = false, then = null } = {}) {
      clearTimeout(timer);
      current = name;
      petEl.classList.toggle('flip', flip);
      const a = PET_ANIMS[name];
      petEl.style.setProperty('--s', a.scale || 1);
      const next = typeof then === 'string' ? () => play(then) : then;
      if (reduced()) {
        show(a.still || a.frames[a.loop ? 0 : a.frames.length - 1]);
        if (!a.loop && next) timer = setTimeout(next, 1200);
        return;
      }
      let i = 0, n = 0;
      const step = () => {
        show(a.frames[i++]);
        let delay = 1000 / a.fps;
        if (i >= a.frames.length) {
          i = 0; n++;
          if (a.loop) delay += a.hold || 0;
          else if (n >= repeat) { if (next) timer = setTimeout(next, delay); return; }
        }
        timer = setTimeout(step, delay);
      };
      step();
    }
    const stop = () => { clearTimeout(timer); current = null; };
    // Turn the head toward the pointer (one of the 16 head-turn frames), or face front with null.
    // Only while idle or already looking, so it never interrupts a dance, walk, or fidget.
    function look(frame) {
      if (current !== 'idle' && current !== 'look') return;
      if (!frame) { if (current === 'look') play('idle'); return; }
      clearTimeout(timer);
      current = 'look';
      petEl.classList.remove('flip');
      petEl.style.setProperty('--s', 1);
      show(frame);
    }
    return { play, show, stop, look, get current() { return current; } };
  })();

  /* ---------------- Pet guide ---------------- */
  const CUES = {
    lock: { anim: 'idle', text: 'Hi there, nice to meet you!', open: true },
    // Home: Mochi greets with its signature scuba dance, then stays lively
    home: { anim: 'greet', text: "Welcome to Alley's iPad. Where should we start?", shortcuts: true },
    projects: { anim: 'point', text: 'Start with the co-op tools, or jump to hackathons and Alley’s GitHub projects.' },
    'projects/*': { anim: 'think', text: 'Each diagram shows the workflow in general terms.' },
    resume: { anim: 'point', text: 'In a hurry? Print or save this page as a PDF with the button up top.' },
    sports: { anim: 'hop', repeat: 3, text: 'Alley kept the team’s books balanced. I’m on ball duty below.' },
    default: { anim: 'emote', text: 'Tap Home any time, or ask me for a shortcut.', shortcuts: true },
  };
  const SHORTCUTS = `<a href="#/resume">Resume</a><a href="#/projects">Projects</a><a href="#/about">About Alley</a>`;
  let guideHidden = localStorage.getItem('alleyos-guide-hidden') === '1';
  let cueKey = 'lock';
  let dancing = false;

  function setBubble(open) {
    if (open) clearThought();   // the speech bubble and the skill bubbles never show together
    bubble.hidden = !open;
    guide.classList.toggle('talking', open);
    petBtn.setAttribute('aria-expanded', String(open));
    petBtn.setAttribute('aria-label', open ? 'Guide: hide message' : 'Guide: show message');
  }
  function cueFor(key) {
    return CUES[key] || (key.includes('/') && CUES[`${key.split('/')[0]}/*`]) || CUES[key.split('/')[0]] || CUES.default;
  }
  let cueSeq = 0;   // bumps on every cue, so a stale unlock sequence can tell it was overtaken
  function setCue(key, { fromLock = false } = {}) {
    const seq = ++cueSeq;
    cueKey = key;
    const cue = cueFor(key);
    const view = key === 'lock' ? 'lock' : key === 'home' ? 'home' : 'app';
    clearThought();
    // The lock screen always shows the guide; "Hide guide" only applies once unlocked.
    guide.hidden = guideHidden && view !== 'lock';
    guideChip.hidden = !guideHidden || view === 'lock';
    guide.classList.remove('walking-home');
    guide.style.transform = '';
    // A dance cut short by navigation never reaches its callback, so clear it here.
    dancing = false;
    guide.classList.remove('dancing');
    bubbleText.textContent = cue.text;
    bubbleActions.innerHTML = cue.shortcuts ? SHORTCUTS : '';
    if (guideHidden && view !== 'lock') { guide.dataset.view = view; setBubble(!!cue.open); return Pet.stop(); }
    if (key === 'lock') { guide.dataset.view = view; setBubble(true); return Pet.play('idle'); }
    if (fromLock && view === 'home') {
      // Unlock: the guide already danced on the lock screen, so it walks from the spotlight to its corner.
      guide.dataset.view = 'lock';
      setBubble(false);
      return walkToCorner(seq, cue);
    }
    guide.dataset.view = view;
    setBubble(!!cue.open);
    Pet.play(cue.anim, { repeat: cue.repeat || 1, flip: !!cue.flip, then: 'idle' });
  }
  // FLIP: measure the spotlight spot, switch to the corner, then animate back from the old spot.
  function walkToCorner(seq, cue) {
    if (seq !== cueSeq) return;
    const from = guide.getBoundingClientRect();
    guide.dataset.view = 'home';
    const greet = () => { if (seq !== cueSeq) return; setBubble(!!cue.open); Pet.play('greet', { then: 'idle' }); };
    if (reduced()) return greet();
    const to = guide.getBoundingClientRect();
    const dx = (from.left + from.width / 2) - (to.left + to.width / 2);
    const dy = from.bottom - to.bottom;
    guide.style.transform = `translate(${dx}px, ${dy}px)`;
    void guide.offsetWidth;
    guide.classList.add('walking-home');
    guide.style.transform = '';
    Pet.play('walk', { flip: dx < 0 });
    setTimeout(() => { if (seq !== cueSeq) return; guide.classList.remove('walking-home'); greet(); }, 1250);
  }
  // A tap on the guide or a skill during the unlock sequence cuts it short: put the guide in its corner now.
  function settleGuide() {
    if (!current || current.view === 'lock') return;
    if (guide.dataset.view === current.view && !guide.classList.contains('walking-home')) return;
    cueSeq++;   // the pending walk/greet sees it was overtaken
    guide.classList.remove('walking-home');
    guide.style.transform = '';
    guide.dataset.view = current.view;
  }
  // Mochi's signature scuba dance: on unlock and whenever someone taps Mochi
  function scubaDance(times, then) {
    dancing = true;
    guide.classList.add('dancing');
    Pet.play('scuba', {
      repeat: times,
      then: () => { dancing = false; guide.classList.remove('dancing'); (then || (() => Pet.play('idle')))(); },
    });
  }
  // While visitors look around the home screen, Mochi fidgets every few seconds
  const FIDGETS = ['hop', 'greet', 'twirl', 'happy'];
  setInterval(() => {
    if (reduced() || guideHidden || document.hidden || !current || current.view !== 'home' || Pet.current !== 'idle') return;
    Pet.play(FIDGETS[Math.floor(Math.random() * FIDGETS.length)], { then: 'idle' });
  }, 6500);
  function walkIn() {
    if (reduced()) { Pet.play('greet', { then: 'idle' }); return; }
    guide.classList.add('offstage');
    void guide.offsetWidth;
    guide.classList.add('walking');
    guide.classList.remove('offstage');
    Pet.play('walk');
    setTimeout(() => { guide.classList.remove('walking'); Pet.play('greet', { repeat: 2, then: 'idle' }); }, 1600);
  }
  function hideGuide() {
    guideHidden = true;
    localStorage.setItem('alleyos-guide-hidden', '1');
    clearThought();
    guide.hidden = true;
    tray.hidden = true;
    Pet.stop();
    guideChip.hidden = false;
    guideChip.focus();
  }
  function showGuide() {
    guideHidden = false;
    localStorage.removeItem('alleyos-guide-hidden');
    guide.hidden = false;
    tray.hidden = false;
    guideChip.hidden = true;
    setBubble(true);
    walkIn();
    petBtn.focus();
  }
  tray.hidden = guideHidden;

  petBtn.addEventListener('click', () => {
    // On the lock screen the greeting stays up; a tap just gets a dance.
    if (cueKey === 'lock') { if (!dancing) scubaDance(2); return; }
    settleGuide();
    setBubble(bubble.hidden);
    if (!dancing) scubaDance(3);
  });
  $('#bubble-hide').addEventListener('click', hideGuide);
  guideChip.addEventListener('click', showGuide);

  /* ---------------- Home effects ---------------- */
  function playEntrance() {
    if (reduced()) return;
    screen.classList.remove('entering');
    void screen.offsetWidth;
    screen.classList.add('entering');
    setTimeout(() => screen.classList.remove('entering'), 1600);
    // after the pet says hi, nudge the Resume icon so recruiters spot it
    setTimeout(() => {
      const r = $('#dock [data-app="resume"]');
      if (!r || current.view !== 'home') return;
      r.classList.add('nudge');
      setTimeout(() => r.classList.remove('nudge'), 2000);
    }, 2600);
  }

  // The guide turns its head toward the pointer on the lock screen, and on home while idle
  const lookAt = (x, y) => {
    if (reduced() || guide.hidden || !current || current.view === 'app') return;
    const m = petEl.getBoundingClientRect();
    if (!m.width) return;
    Pet.look(AlleyLib.headFrame(x - (m.left + m.width / 2), y - (m.top + m.height * 0.32), m.width * 0.45));
  };
  let lookTimer = null;
  screen.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') lookAt(e.clientX, e.clientY); });
  screen.addEventListener('pointerleave', () => Pet.look(null));
  screen.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse') return;
    lookAt(e.clientX, e.clientY);
    clearTimeout(lookTimer);
    lookTimer = setTimeout(() => Pet.look(null), 1500);
  });

  // While locked, the studio spotlight follows the pointer and reveals the skill words hidden
  // in the dark. With no pointer moving (phones, or a visitor sitting still) it drifts on its own.
  const light = { x: 50, y: 62, idleSince: performance.now() };
  const placeLight = () => {
    screen.style.setProperty('--x', `${light.x}%`);
    screen.style.setProperty('--y', `${light.y}%`);
  };
  screen.addEventListener('pointermove', (e) => {
    if (reduced() || !screen.classList.contains('is-locked') || e.pointerType !== 'mouse') return;
    const r = screen.getBoundingClientRect();
    light.x = ((e.clientX - r.left) / r.width) * 100;
    light.y = ((e.clientY - r.top) / r.height) * 100;
    light.idleSince = performance.now();
    placeLight();
  });
  const IDLE_MS = 2500;
  (function drift(now) {
    if (!reduced() && screen.classList.contains('is-locked') && now - light.idleSince > IDLE_MS) {
      const t = now / 1000;
      const tx = 50 + 40 * Math.sin(t * 0.31), ty = 44 + 22 * Math.sin(t * 0.47 + 1.2);
      light.x += (tx - light.x) * 0.02;                     // ease toward the path, no jump
      light.y += (ty - light.y) * 0.02;
      placeLight();
    }
    requestAnimationFrame(drift);
  })(performance.now());

  /* ---------------- Skill tray: drop a skill on the guide, it thinks up where Alley used it ---------------- */
  chipList.innerHTML = AlleyLib.traySkills(PROJECTS, GROUPS)
    .map((name) => `<li><button class="skill-chip" type="button" data-skill="${esc(name)}">${esc(name)}</button></li>`).join('');

  let thoughtChip = null;  // chip that asked, for focus return on Escape
  function clearThought({ returnFocus = false } = {}) {
    const wasOpen = !cluster.hidden;
    cluster.hidden = true;
    cluster.innerHTML = '';
    guide.classList.remove('thinking');
    if (Pet.current === 'think') Pet.play('idle');
    if (returnFocus && wasOpen && thoughtChip) thoughtChip.focus();
    thoughtChip = null;
  }
  function showThought(skill) {
    const used = AlleyLib.whereUsed(skill, PROJECTS, GROUPS);
    cluster.innerHTML = `<h2 class="thought-title" tabindex="-1">Where Alley used ${esc(skill)}</h2>`
      + used.map((g, i) => `<div class="thought-group" style="--i:${i}"><p class="thought-label">${esc(g.label)}</p>`
        + `<p class="thought-links">${g.slugs.map(projectLink).join('')}</p></div>`).join('');
    cluster.hidden = false;
    thoughtLive.textContent = AlleyLib.usedSummary(skill, used);
    $('.thought-title', cluster).focus({ preventScroll: true });
  }
  // One entry point for drop, tap, Enter and Space
  function askGuide(skill, chip = null) {
    if (guideHidden || !current || current.view !== 'home') return;
    settleGuide();
    clearThought();
    setBubble(false);
    thoughtChip = chip;
    guide.classList.add('thinking');
    Pet.play('think', { then: 'idle' });
    showThought(skill);
  }

  // Pointer drag: past 6 px a floating copy follows the pointer; under that it's a tap (handled by click).
  const DRAG_MIN = 6, HOLD_MS = 220;
  // Pointer capture keeps the drag alive outside the chip; it can throw if the pointer is already gone.
  const capture = (el, id) => { try { if (!el.hasPointerCapture(id)) el.setPointerCapture(id); } catch (_) { /* drag still works inside the tray */ } };
  let chipDrag = null, suppressClickUntil = 0;
  const overGuide = (x, y) => [petBtn, thought, cluster].some((el) => {
    if (!el.offsetParent) return false;
    const r = el.getBoundingClientRect();
    return x >= r.left - 12 && x <= r.right + 12 && y >= r.top - 12 && y <= r.bottom + 12;
  });
  chipList.addEventListener('pointerdown', (e) => {
    const chip = e.target.closest('.skill-chip');
    if (!chip || e.button > 0 || chipDrag) return;
    // Mouse and pen drag at once; a finger must rest briefly first, so a swipe on the tray still scrolls.
    const touch = e.pointerType === 'touch';
    chipDrag = { chip, id: e.pointerId, x: e.clientX, y: e.clientY, ghost: null, armed: !touch };
    if (touch) chipDrag.holdTimer = setTimeout(() => { if (chipDrag && chipDrag.chip === chip) chipDrag.armed = true; }, HOLD_MS);
    else capture(chip, e.pointerId);
  });
  // Once a held finger is armed, stop the browser from scrolling so the chip can follow it
  chipList.addEventListener('touchmove', (e) => { if (chipDrag && chipDrag.armed) e.preventDefault(); }, { passive: false });
  chipList.addEventListener('pointermove', (e) => {
    const d = chipDrag;
    if (!d || e.pointerId !== d.id) return;
    if (!d.ghost) {
      if (Math.hypot(e.clientX - d.x, e.clientY - d.y) < DRAG_MIN) return;
      if (!d.armed) { clearTimeout(d.holdTimer); chipDrag = null; return; }   // a swipe: let it scroll
      capture(d.chip, d.id);
      const r = d.chip.getBoundingClientRect();
      d.home = r;
      d.ox = d.x - r.left; d.oy = d.y - r.top;
      d.ghost = d.chip.cloneNode(true);
      d.ghost.className = 'skill-chip chip-ghost';
      d.ghost.setAttribute('aria-hidden', 'true');
      d.ghost.tabIndex = -1;
      document.body.appendChild(d.ghost);
      d.chip.classList.add('lifted');
      guide.classList.add('catching');
    }
    d.ghost.style.transform = `translate(${e.clientX - d.ox}px, ${e.clientY - d.oy}px)`;
    guide.classList.toggle('over', overGuide(e.clientX, e.clientY));
  });
  const endChipDrag = (e, cancelled) => {
    const d = chipDrag;
    if (!d || e.pointerId !== d.id) return;
    chipDrag = null;
    clearTimeout(d.holdTimer);
    if (!d.ghost) return;   // a tap: the click handler asks
    suppressClickUntil = performance.now() + 400;
    const hit = !cancelled && overGuide(e.clientX, e.clientY);
    guide.classList.remove('catching', 'over');
    d.chip.classList.remove('lifted');
    const g = d.ghost;
    if (hit) {
      g.classList.add('caught');
      askGuide(d.chip.dataset.skill, d.chip);
    } else {
      g.classList.add('returning');
      g.style.transform = `translate(${d.home.left}px, ${d.home.top}px)`;
    }
    setTimeout(() => g.remove(), reduced() ? 0 : 260);
  };
  chipList.addEventListener('pointerup', (e) => endChipDrag(e, false));
  chipList.addEventListener('pointercancel', (e) => endChipDrag(e, true));
  chipList.addEventListener('click', (e) => {
    const chip = e.target.closest('.skill-chip');
    if (!chip || performance.now() < suppressClickUntil) return;
    askGuide(chip.dataset.skill, chip);
  });
  // A click anywhere outside the bubbles (and not on a chip or the guide) clears them
  document.addEventListener('pointerdown', (e) => {
    if (cluster.hidden || (e.target instanceof Element && e.target.closest('#thought-cluster, .skill-chip, #pet-btn'))) return;
    clearThought();
  });

  /* ---------------- Router ---------------- */
  function parse() {
    const [a, b] = location.hash.replace(/^#\/?/, '').split('/');
    if (!a || a === 'lock') return { view: 'lock' };
    if (PAGES[a]) return { view: 'app', app: a, sub: b || null };
    return { view: 'home' };
  }

  /* ---------------- Sports photos: ping-pong balls open a viewer ---------------- */
  const photoView = document.createElement('dialog');
  photoView.className = 'photo-view';
  photoView.setAttribute('aria-labelledby', 'photo-view-cap');
  photoView.innerHTML = `
    <figure>
      <img alt="">
      <figcaption id="photo-view-cap"><span class="pv-kicker"></span><strong class="pv-title"></strong><span class="pv-text"></span></figcaption>
    </figure>
    <button type="button" class="pv-btn pv-prev" aria-label="Previous photo">‹</button>
    <button type="button" class="pv-btn pv-next" aria-label="Next photo">›</button>
    <button type="button" class="pv-btn pv-close" aria-label="Close photo">×</button>`;
  document.body.append(photoView);
  let photoAt = 0, photoOpener = null;
  function showPhoto(i) {
    photoAt = (i + SPORT_PHOTOS.length) % SPORT_PHOTOS.length;
    const p = SPORT_PHOTOS[photoAt];
    const img = $('img', photoView);
    img.src = p.src;
    img.alt = p.alt;
    $('.pv-kicker', photoView).textContent = p.label;
    $('.pv-title', photoView).textContent = p.title;
    $('.pv-text', photoView).textContent = p.caption;
  }
  panelBody.addEventListener('click', (e) => {
    const ball = e.target.closest('[data-photo]');
    if (!ball) return;
    photoOpener = ball;
    showPhoto(+ball.dataset.photo);
    photoView.showModal();
    $('.pv-close', photoView).focus();
  });
  photoView.addEventListener('click', (e) => {
    if (e.target === photoView || e.target.closest('.pv-close')) photoView.close();
    else if (e.target.closest('.pv-prev')) showPhoto(photoAt - 1);
    else if (e.target.closest('.pv-next')) showPhoto(photoAt + 1);
  });
  photoView.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') showPhoto(photoAt - 1);
    if (e.key === 'ArrowRight') showPhoto(photoAt + 1);
  });
  photoView.addEventListener('close', () => {
    const back = photoOpener && photoOpener.isConnected && +photoOpener.dataset.photo === photoAt
      ? photoOpener : $(`.rally-card[data-photo="${photoAt}"]`, panelBody);
    if (back) back.focus({ preventScroll: true });
  });

  /* The guide rallies a ping-pong ball with the photo cards: it hits the ball to a card,
     the card sends it back, and the guide hits it to the next card. Each card dips when the
     ball lands. If the visitor hid the guide, the ball just bounces from card to card. */
  let rallyRAF = 0;
  function startRally() {
    cancelAnimationFrame(rallyRAF);
    const wrap = $('.rally', panelBody);
    if (!wrap || current?.app !== 'sports') return;
    const ball = $('.rally-ball', wrap);
    const shadow = $('.rally-shadow', wrap);
    const pet = $('.rally-pet', wrap);
    const cards = $$('.rally-card', wrap);
    const withPet = !guideHidden;
    wrap.classList.toggle('no-pet', !withPet);
    pet.removeAttribute('style');
    pet.dataset.pose = 'ready';
    if (reduced()) return;

    const mix = (a, b, t) => a + (b - a) * t;
    const ease = (t) => t * t * (3 - 2 * t);
    const cardPoint = (card) => ({
      x: card.offsetLeft + card.offsetWidth * .66,
      y: card.offsetTop - ball.offsetHeight / 2,
    });
    const stops = withPet ? cards.flatMap(card => [null, card]) : [...cards, ...cards.slice(1, -1).reverse()];
    const stance = (card) => Math.max(0, Math.min(wrap.clientWidth - pet.offsetWidth,
      cardPoint(card).x * .58 - pet.offsetWidth * .78));
    // Centre of the rubber in the contact frame, measured on the trimmed atlas.
    const contact = (card) => ({
      x: stance(card) + pet.offsetWidth * .87,
      y: pet.offsetTop + pet.offsetHeight * .47,
    });
    const arc = (a, b, t, rise) => ({
      x: mix(a.x, b.x, t),
      y: mix(a.y, b.y, t) - 4 * rise * t * (1 - t),
    });

    // Take the open centre gutter when travelling between rows. The last
    // short arc stays in the row gap above the target photo.
    function flight(a, b, t, bottomRowY, gutter) {
      if (a.y === b.y || (a.y < bottomRowY && b.y < bottomRowY)) {
        const rise = a.y === bottomRowY ? 12 : Math.min(52, 18 + Math.abs(b.x - a.x) * .12);
        return arc(a, b, t, rise);
      }
      const downward = a.y < b.y;
      const top = downward ? a : b, bottom = downward ? b : a;
      const p = downward ? t : 1 - t;
      const entry = { x: gutter, y: cardPoint(cards[0]).y - 8 };
      const exit = { x: gutter, y: bottom.y - 12 };
      if (p < .28) return arc(top, entry, p / .28, 18);
      if (p < .76) return { x: gutter, y: mix(entry.y, exit.y, (p - .28) / .48) };
      return arc(exit, bottom, (p - .76) / .24, 4);
    }

    let leg = 0, elapsed = 0, last = null;
    // Give the first stroke a readable preparation before the ball appears.
    let serve = withPet ? 330 : 0;
    function step(now) {
      if (!wrap.isConnected) return;
      const delta = last === null ? 0 : Math.min(48, now - last);
      last = now;
      rallyRAF = requestAnimationFrame(step);
      if (serve > 0) {
        serve -= delta;
        pet.dataset.pose = serve < 170 ? 'load' : 'ready';
        ball.style.opacity = shadow.style.opacity = '0';
        return;
      }
      const from = stops[leg], to = stops[(leg + 1) % stops.length];
      const a = from ? cardPoint(from) : contact(to);
      const b = to ? cardPoint(to) : contact(stops[(leg + 2) % stops.length]);
      const bottomRowY = cards.at(-1).offsetTop > cards[0].offsetTop ? cardPoint(cards.at(-1)).y : Infinity;
      const gutter = (cards[0].offsetLeft + cards[0].offsetWidth + cards[1].offsetLeft) / 2;
      const distance = Math.hypot(b.x - a.x, b.y - a.y);
      const duration = (from ? 480 : 300) + Math.min(420, distance * .8);
      const t = Math.min(1, elapsed / duration);
      const pos = flight(a, b, t, bottomRowY, gutter);
      const impact = to ? Math.max(0, (t - .92) / .08) : 0;
      ball.style.opacity = '1';
      ball.style.transform = `translate(${pos.x}px,${pos.y}px) scale(${1 + impact * .12},${1 - impact * .12})`;
      // The shadow tightens against the photograph as the ball reaches its edge.
      const near = to && t > .70 ? to : from && t < .30 ? from : null;
      const strength = near ? 1 - Math.min(1, Math.abs(cardPoint(near).y - pos.y) / 28) : 0;
      shadow.style.opacity = String(.28 * strength);
      if (near) shadow.style.transform = `translate(${pos.x}px,${near.offsetTop + 2}px) scale(${1.5 - .6 * strength})`;

      if (withPet) {
        const nextCard = stops[(leg + (from ? 2 : 1)) % stops.length];
        let x = stance(nextCard), lift = 0, lean = 0;
        if (from) {
          const shift = Math.min(1, t / .65);
          x = mix(stance(from), x, ease(shift));
          lift = Math.abs(Math.sin(shift * Math.PI * 2)) * Math.min(3, Math.abs(stance(from) - x));
          if (t >= .72) {
            const windup = (t - .72) / .28;
            lean = -6 * Math.sin(windup * Math.PI);
          }
          pet.dataset.pose = t === 1 ? 'contact' : t >= .72 ? 'load' : 'ready';
        } else {
          lean = 4 * Math.sin(Math.min(1, elapsed / 240) * Math.PI);
          pet.dataset.pose = elapsed < 82 ? 'contact' : elapsed < 230 ? 'finish' : 'ready';
        }
        pet.style.transform = `translate(${x}px,${-lift}px) rotate(${lean}deg)`;
      }
      if (t === 1) {
        if (to) {
          to.classList.remove('is-hit');
          void to.offsetWidth;
          to.classList.add('is-hit');
        }
        leg = (leg + 1) % stops.length;
        elapsed = 0;
      } else {
        elapsed += delta;
      }
    }
    rallyRAF = requestAnimationFrame(step);
  }
  motionQuery.addEventListener('change', startRally);
  let current = null;
  let launcher = null;   // element on the home screen that opened the panel
  let closeTimer = null;

  function render() {
    if (photoView.open) photoView.close();
    const r = parse();
    screen.classList.toggle('guide-at-play', r.view === 'app' && r.app === 'sports' && !r.sub && !guideHidden);
    const prev = current;
    current = r;
    if (r.view === 'lock') {
      closePanel(false);
      showLock(prev !== null);
      setCue('lock');
      document.title = 'Alley Wu · AlleyOS';
      return;
    }
    const fromLock = !prev || prev.view === 'lock';
    hideLock(prev && prev.view === 'lock');
    if (r.view === 'home') {
      closePanel(true);
      if (fromLock) playEntrance();
      setCue('home', { fromLock: prev && prev.view === 'lock' });
      if (!prev && !guideHidden) walkIn();
      document.title = 'Alley Wu · AlleyOS';
    } else {
      openPanel(r);
      setCue(r.sub ? `${r.app}/${r.sub}` : r.app);
    }
  }

  function showLock(focus) {
    lock.hidden = false;
    screen.classList.add('is-locked');
    lock.classList.remove('unlocking');
    unlockPending = false;
    lock.style.transform = '';
    home.inert = true;
    lockBtn.hidden = true;
    if (focus) $('#unlock-btn').focus();
  }
  function hideLock(animate) {
    screen.classList.remove('is-locked');
    lockBtn.hidden = false;
    home.inert = !panel.hidden;
    if (lock.hidden) return;
    if (animate && !reduced()) {
      lock.classList.add('unlocking');
      setTimeout(() => { if (current.view !== 'lock') lock.hidden = true; }, 460);
    } else {
      lock.hidden = true;
    }
  }

  function openPanel(r) {
    clearTimeout(closeTimer);
    const sub = r.sub && SUBPAGES[r.app] ? SUBPAGES[r.app](r.sub) : null;
    const title = sub ? sub.title : APPS[r.app].name;
    const wasOpen = !panel.hidden && !panel.classList.contains('closing');

    panel.dataset.app = r.app;
    panelTitle.textContent = r.sub && !sub ? 'Not found' : title;
    panelBody.innerHTML = r.sub
      ? (sub ? sub.html : `<div class="prose"><h1>Nothing here yet</h1><p><a href="#/${r.app}">Back to ${APPS[r.app].name}</a></p></div>`)
      : PAGES[r.app]();
    panelBack.hidden = !r.sub;
    panelBack.href = `#/${r.app}`;
    panelBack.querySelector('.lbl').textContent = APPS[r.app].name;
    panelBack.setAttribute('aria-label', `Back to ${APPS[r.app].name}`);
    panelBody.scrollTop = 0;
    document.title = `${title} · Alley Wu`;

    if (!wasOpen) {
      panel.classList.remove('closing');
      panel.hidden = false;
      const origin = (launcher && home.contains(launcher)) ? launcher : $(`[data-app="${r.app}"]`, home);
      if (origin && !reduced()) {
        const pr = panel.getBoundingClientRect(), lr = origin.getBoundingClientRect();
        panel.style.transformOrigin = `${lr.left + lr.width / 2 - pr.left}px ${lr.top + lr.height / 2 - pr.top}px`;
        panel.classList.remove('opening');
        void panel.offsetWidth;
        panel.classList.add('opening');
      }
    }
    home.inert = true;
    panelTitle.focus({ preventScroll: true });
    startRally();
  }

  function closePanel(restoreFocus) {
    cancelAnimationFrame(rallyRAF);
    if (panel.hidden) return;
    const app = panel.dataset.app;
    panel.classList.remove('opening');
    if (reduced()) {
      panel.hidden = true;
    } else {
      panel.classList.add('closing');
      closeTimer = setTimeout(() => { panel.hidden = true; panel.classList.remove('closing'); }, 220);
    }
    home.inert = current.view === 'lock';
    if (restoreFocus) {
      const target = (launcher && home.contains(launcher)) ? launcher : $(`[data-app="${app}"]`, home);
      if (target) target.focus();
    }
    launcher = null;
  }

  // Remember which home-screen icon/widget opened the panel, for focus return.
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-launch]');
    if (el && home.contains(el)) launcher = el;
    if (e.target.closest('[data-action="print"]')) window.print();
    if (e.target.closest('[data-action="copy-email"]')) {
      const note = $('.copy-note', panelBody);
      navigator.clipboard.writeText(EMAIL).then(
        () => { if (note) note.textContent = 'Copied'; },
        () => { if (note) note.textContent = 'Copy didn’t work. Select the address above instead.'; },
      );
      if (note) setTimeout(() => { note.textContent = ''; }, 2500);
    }
  }, true);

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || photoView.open) return;
    if (!cluster.hidden || guide.classList.contains('thinking')) { clearThought({ returnFocus: true }); return; }
    if (!bubble.hidden && guide.contains(document.activeElement)) { setBubble(false); petBtn.focus(); return; }
    if (current && current.view === 'app') location.hash = current.sub ? `#/${current.app}` : '#/home';
  });

  /* ---------------- Unlock: tap, swipe up, scroll, Enter, ArrowUp ---------------- */
  // The guide hops and scuba-dances on the lock screen first; the screen opens once the dance ends.
  let unlockPending = false;
  const openHome = () => { unlockPending = false; if (current.view === 'lock') location.hash = '#/home'; };
  const unlock = () => {
    if (current.view !== 'lock' || unlockPending) return;
    lock.style.transform = '';
    if (reduced()) return openHome();
    unlockPending = true;
    setBubble(false);
    Pet.play('hop', { then: () => scubaDance(1, openHome) });
  };
  $('#unlock-btn').addEventListener('click', unlock);

  let drag = null;
  lock.addEventListener('pointerdown', (e) => {
    if (e.target.closest('a, button') || e.button > 0) return;
    drag = { y: e.clientY, dy: 0, moved: 0, id: e.pointerId };
    lock.setPointerCapture(e.pointerId);
    lock.classList.add('dragging');
  });
  lock.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const raw = e.clientY - drag.y;
    drag.moved = Math.max(drag.moved, Math.abs(raw));
    drag.dy = Math.min(0, raw);
    lock.style.transform = `translateY(${drag.dy}px)`;
  });
  const endDrag = (e) => {
    if (!drag) return;
    const { dy, moved } = drag;
    drag = null;
    lock.classList.remove('dragging');
    if (dy < -70 || (e.type === 'pointerup' && moved < 6)) unlock(); // swipe up, or a plain tap/click
    else lock.style.transform = '';
  };
  lock.addEventListener('pointerup', endDrag);
  lock.addEventListener('pointercancel', endDrag);

  let wheelSum = 0, wheelTimer = null;
  lock.addEventListener('wheel', (e) => {
    wheelSum += e.deltaY;
    clearTimeout(wheelTimer);
    wheelTimer = setTimeout(() => { wheelSum = 0; }, 200);
    if (wheelSum > 60) { wheelSum = 0; unlock(); }
  }, { passive: true });

  lock.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowUp') { e.preventDefault(); unlock(); }
  });

  window.addEventListener('hashchange', render);
  render();
})();
