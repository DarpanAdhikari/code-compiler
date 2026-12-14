import type { ProjectTemplate } from '../features/workspace/types'

const starter = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Drp Compiler Starter</title>
    <link rel="stylesheet" href="style.css" />
  </head>
  <body>
    <main class="card">
      <span class="eyebrow">Drp Compiler</span>
      <h1>Build something <span>beautiful</span>.</h1>
      <p>
        Edit the HTML, CSS and JavaScript tabs, then press Run. Your preview
        updates here.
      </p>
      <button id="spark">Say hello</button>
      <p id="message" class="message" aria-live="polite"></p>
    </main>
    <script src="script.js"></script>
  </body>
</html>`

const starterCss = `:root {
  color-scheme: dark;
  --bg: #070b16;
  --card: rgba(255, 255, 255, 0.06);
  --line: rgba(255, 255, 255, 0.12);
  --text: #f8fafc;
  --muted: #94a3b8;
  --accent: #22d3ee;
  --accent-2: #8b5cf6;
}

* {
  box-sizing: border-box;
}

body {
  margin: 0;
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 24px;
  font-family: Inter, system-ui, sans-serif;
  color: var(--text);
  background:
    radial-gradient(circle at 20% 20%, rgba(34, 211, 238, 0.18), transparent 32%),
    radial-gradient(circle at 80% 10%, rgba(139, 92, 246, 0.18), transparent 28%),
    var(--bg);
}

.card {
  width: min(560px, 100%);
  padding: 40px;
  border: 1px solid var(--line);
  border-radius: 28px;
  background: var(--card);
  backdrop-filter: blur(18px);
  box-shadow: 0 30px 80px rgba(0, 0, 0, 0.35);
}

.eyebrow {
  color: var(--accent);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.18em;
  text-transform: uppercase;
}

h1 {
  margin: 18px 0 14px;
  font-size: clamp(2rem, 6vw, 3.4rem);
  line-height: 1.02;
  letter-spacing: -0.04em;
}

h1 span {
  background: linear-gradient(90deg, var(--accent), var(--accent-2));
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

p {
  color: var(--muted);
  line-height: 1.7;
}

button {
  margin-top: 18px;
  padding: 12px 20px;
  border: 0;
  border-radius: 999px;
  font: inherit;
  font-weight: 700;
  color: #041018;
  background: linear-gradient(135deg, var(--accent), #a7f3d0);
  cursor: pointer;
}

button:hover {
  filter: brightness(1.08);
}

.message {
  min-height: 24px;
  margin-top: 14px;
  color: var(--accent);
  font-weight: 600;
}`

const starterJs = `const button = document.getElementById('spark');
const message = document.getElementById('message');

button.addEventListener('click', () => {
  message.textContent = 'Hello from Drp Compiler!';
  console.log('Button clicked at', new Date().toLocaleTimeString());
});

console.info('Starter project loaded. Edit me!');`

const landing = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Northstar | Calm product workspace</title>
    <link rel="stylesheet" href="style.css" />
  </head>
  <body>
    <header class="nav">
      <a class="brand" href="#">Northstar</a>
      <nav id="navLinks">
        <a href="#features">Features</a>
        <a href="#pricing">Pricing</a>
        <a href="#contact">Contact</a>
      </nav>
      <button class="menu" id="menuBtn" aria-label="Toggle menu">Menu</button>
    </header>
    <main>
      <section class="hero">
        <span class="pill">Now in public beta</span>
        <h1>Ship your next idea <span>without the busywork.</span></h1>
        <p>
          Northstar brings your product, content and analytics into one calm
          workspace.
        </p>
        <div class="actions">
          <a class="primary" href="#pricing">Start free</a>
          <a class="secondary" href="#features">See features</a>
        </div>
        <div class="stats">
          <div><strong>12k+</strong><span>Teams</span></div>
          <div><strong>99.9%</strong><span>Uptime</span></div>
          <div><strong>4.9/5</strong><span>Rating</span></div>
        </div>
      </section>
      <section id="features" class="features">
        <h2>Everything you need to move faster</h2>
        <div class="grid">
          <article>
            <h3>Live insights</h3>
            <p>See what matters with real-time dashboards.</p>
          </article>
          <article>
            <h3>Calm workflow</h3>
            <p>Plan, write and ship from a single workspace.</p>
          </article>
          <article>
            <h3>Secure by default</h3>
            <p>Granular permissions and audit logs included.</p>
          </article>
        </div>
      </section>
      <section id="pricing" class="cta">
        <h2>Start building today</h2>
        <p>Free for small teams. Upgrade when you grow.</p>
        <a class="primary" href="#contact">Create your workspace</a>
      </section>
    </main>
    <footer id="contact">
      <p>Built with Drp Compiler. Replace this copy with your own.</p>
    </footer>
    <script src="script.js"></script>
  </body>
</html>`

const landingCss = `:root {
  --bg: #f8fafc;
  --ink: #0f172a;
  --muted: #64748b;
  --line: #e2e8f0;
  --accent: #0891b2;
  --accent-2: #7c3aed;
}

* {
  box-sizing: border-box;
}

body {
  margin: 0;
  font-family: Inter, system-ui, sans-serif;
  color: var(--ink);
  background:
    radial-gradient(circle at 10% 0%, rgba(8, 145, 178, 0.12), transparent 30%),
    radial-gradient(circle at 90% 0%, rgba(124, 58, 237, 0.1), transparent 30%),
    var(--bg);
}

.nav {
  display: flex;
  align-items: center;
  justify-content: space-between;
  max-width: 1120px;
  margin: 0 auto;
  padding: 24px;
}

.brand {
  color: var(--ink);
  font-size: 20px;
  font-weight: 800;
  letter-spacing: -0.04em;
  text-decoration: none;
}

.nav nav {
  display: flex;
  gap: 24px;
}

.nav nav a {
  color: var(--muted);
  font-size: 14px;
  font-weight: 600;
  text-decoration: none;
}

.nav nav a:hover {
  color: var(--accent);
}

.menu {
  display: none;
  border: 1px solid var(--line);
  border-radius: 999px;
  padding: 8px 14px;
  background: white;
  font: inherit;
}

main {
  max-width: 1120px;
  margin: 0 auto;
  padding: 0 24px 80px;
}

.hero {
  padding: 72px 0 48px;
  text-align: center;
}

.pill {
  display: inline-block;
  padding: 6px 12px;
  border: 1px solid rgba(8, 145, 178, 0.25);
  border-radius: 999px;
  color: var(--accent);
  background: rgba(8, 145, 178, 0.08);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

h1 {
  max-width: 820px;
  margin: 24px auto 18px;
  font-size: clamp(2.6rem, 7vw, 5rem);
  line-height: 0.98;
  letter-spacing: -0.06em;
}

h1 span {
  background: linear-gradient(90deg, var(--accent), var(--accent-2));
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.hero > p {
  max-width: 620px;
  margin: 0 auto;
  color: var(--muted);
  font-size: 18px;
  line-height: 1.7;
}

.actions {
  display: flex;
  justify-content: center;
  gap: 12px;
  margin-top: 28px;
}

.primary,
.secondary {
  display: inline-block;
  padding: 13px 22px;
  border-radius: 999px;
  font-size: 14px;
  font-weight: 700;
  text-decoration: none;
}

.primary {
  color: white;
  background: linear-gradient(135deg, var(--accent), var(--accent-2));
  box-shadow: 0 14px 30px rgba(8, 145, 178, 0.22);
}

.secondary {
  color: var(--ink);
  border: 1px solid var(--line);
  background: white;
}

.stats {
  display: flex;
  justify-content: center;
  gap: 48px;
  margin-top: 52px;
}

.stats div {
  display: grid;
  gap: 4px;
}

.stats strong {
  font-size: 28px;
  letter-spacing: -0.04em;
}

.stats span {
  color: var(--muted);
  font-size: 13px;
}

.features {
  padding: 56px 0;
  border-top: 1px solid var(--line);
}

.features h2 {
  text-align: center;
  font-size: clamp(1.8rem, 4vw, 2.6rem);
  letter-spacing: -0.04em;
}

.grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
  margin-top: 32px;
}

.grid article {
  padding: 24px;
  border: 1px solid var(--line);
  border-radius: 20px;
  background: rgba(255, 255, 255, 0.7);
}

.grid h3 {
  margin: 0 0 8px;
}

.grid p {
  margin: 0;
  color: var(--muted);
  line-height: 1.6;
}

.cta {
  padding: 56px 24px;
  border-radius: 28px;
  text-align: center;
  color: white;
  background:
    radial-gradient(circle at 20% 20%, rgba(255, 255, 255, 0.16), transparent 30%),
    linear-gradient(135deg, #0e7490, #6d28d9);
}

.cta p {
  color: rgba(255, 255, 255, 0.75);
}

.cta .primary {
  margin-top: 12px;
  color: #0f172a;
  background: white;
}

footer {
  padding: 32px 24px;
  text-align: center;
  color: var(--muted);
  font-size: 13px;
}

@media (max-width: 720px) {
  .menu {
    display: block;
  }

  .nav nav {
    display: none;
    position: absolute;
    top: 72px;
    right: 24px;
    flex-direction: column;
    padding: 16px;
    border: 1px solid var(--line);
    border-radius: 16px;
    background: white;
    box-shadow: 0 20px 40px rgba(15, 23, 42, 0.12);
  }

  .nav nav.open {
    display: flex;
  }

  .grid {
    grid-template-columns: 1fr;
  }

  .stats {
    gap: 24px;
  }
}`

const landingJs = `const menuBtn = document.getElementById('menuBtn');
const navLinks = document.getElementById('navLinks');

menuBtn.addEventListener('click', () => {
  navLinks.classList.toggle('open');
});

document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener('click', () => navLinks.classList.remove('open'));
});

console.info('Landing page template ready.');`

const portfolio = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Alex Rivers | Product designer</title>
    <link rel="stylesheet" href="style.css" />
  </head>
  <body>
    <header class="top">
      <a class="logo" href="#">AR</a>
      <nav>
        <a href="#work">Work</a>
        <a href="#about">About</a>
        <a href="#contact">Contact</a>
      </nav>
    </header>
    <main>
      <section class="hero">
        <p class="kicker">Product designer</p>
        <h1>I design calm digital products that people actually enjoy using.</h1>
        <p class="lede">
          Currently exploring design systems, developer tools and thoughtful
          interfaces.
        </p>
        <a class="button" href="#work">View selected work</a>
      </section>
      <section id="work" class="work">
        <h2>Selected work</h2>
        <div class="projects">
          <article>
            <div class="thumb one"></div>
            <h3>Atlas analytics</h3>
            <p>Dashboard redesign for a data platform.</p>
          </article>
          <article>
            <div class="thumb two"></div>
            <h3>Pulse mobile</h3>
            <p>Health tracking app with a human touch.</p>
          </article>
          <article>
            <div class="thumb three"></div>
            <h3>Orbit docs</h3>
            <p>Documentation experience for developers.</p>
          </article>
        </div>
      </section>
      <section id="about" class="about">
        <h2>About</h2>
        <p>
          I partner with small teams to turn complex ideas into clear, useful
          products. My process blends research, rapid prototyping and careful
          visual craft.
        </p>
      </section>
    </main>
    <footer id="contact">
      <h2>Let us build something good.</h2>
      <a href="mailto:hello@example.com">hello@example.com</a>
    </footer>
    <script src="script.js"></script>
  </body>
</html>`

const portfolioCss = `:root {
  --bg: #0b0d12;
  --panel: #12151d;
  --line: rgba(255, 255, 255, 0.1);
  --text: #f4f4f5;
  --muted: #a1a1aa;
  --accent: #c4b5fd;
}

* {
  box-sizing: border-box;
}

body {
  margin: 0;
  font-family: Inter, system-ui, sans-serif;
  color: var(--text);
  background:
    radial-gradient(circle at 15% 0%, rgba(196, 181, 253, 0.14), transparent 28%),
    var(--bg);
}

a {
  color: inherit;
}

.top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  max-width: 1080px;
  margin: 0 auto;
  padding: 28px 24px;
}

.logo {
  display: grid;
  place-items: center;
  width: 42px;
  height: 42px;
  border: 1px solid var(--line);
  border-radius: 50%;
  font-weight: 800;
  text-decoration: none;
}

.top nav {
  display: flex;
  gap: 24px;
}

.top nav a {
  color: var(--muted);
  font-size: 14px;
  text-decoration: none;
}

.top nav a:hover {
  color: var(--text);
}

main {
  max-width: 1080px;
  margin: 0 auto;
  padding: 0 24px 80px;
}

.hero {
  padding: 80px 0 64px;
}

.kicker {
  color: var(--accent);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.16em;
  text-transform: uppercase;
}

h1 {
  max-width: 900px;
  margin: 18px 0;
  font-size: clamp(2.4rem, 6vw, 4.8rem);
  line-height: 1;
  letter-spacing: -0.055em;
}

.lede {
  max-width: 560px;
  color: var(--muted);
  font-size: 18px;
  line-height: 1.7;
}

.button {
  display: inline-block;
  margin-top: 18px;
  padding: 12px 20px;
  border-radius: 999px;
  color: #0b0d12;
  background: var(--accent);
  font-size: 14px;
  font-weight: 700;
  text-decoration: none;
}

.work,
.about {
  padding: 48px 0;
  border-top: 1px solid var(--line);
}

h2 {
  margin: 0 0 24px;
  font-size: 28px;
  letter-spacing: -0.03em;
}

.projects {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 18px;
}

.projects article {
  padding: 14px;
  border: 1px solid var(--line);
  border-radius: 20px;
  background: var(--panel);
}

.thumb {
  height: 180px;
  border-radius: 14px;
}

.thumb.one {
  background: linear-gradient(135deg, #0e7490, #22d3ee);
}

.thumb.two {
  background: linear-gradient(135deg, #7c3aed, #f0abfc);
}

.thumb.three {
  background: linear-gradient(135deg, #ca8a04, #fde68a);
}

.projects h3 {
  margin: 16px 0 6px;
}

.projects p,
.about p {
  color: var(--muted);
  line-height: 1.7;
}

footer {
  padding: 64px 24px;
  text-align: center;
  border-top: 1px solid var(--line);
}

footer a {
  color: var(--accent);
}

@media (max-width: 760px) {
  .projects {
    grid-template-columns: 1fr;
  }
}`

const portfolioJs = `document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener('click', (event) => {
    const target = document.querySelector(link.getAttribute('href'));
    if (target) {
      event.preventDefault();
      target.scrollIntoView({ behavior: 'smooth' });
    }
  });
});

console.info('Portfolio template loaded.');`

const dashboard = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Drp Dashboard</title>
    <link rel="stylesheet" href="style.css" />
  </head>
  <body>
    <aside class="sidebar">
      <a class="brand" href="#">Drp</a>
      <nav id="sideNav">
        <button class="active" data-panel="Overview">Overview</button>
        <button data-panel="Projects">Projects</button>
        <button data-panel="Reports">Reports</button>
        <button data-panel="Settings">Settings</button>
      </nav>
      <div class="upgrade">
        <strong>Go Pro</strong>
        <p>Unlock advanced reports and unlimited projects.</p>
        <button>Upgrade</button>
      </div>
    </aside>
    <main class="main">
      <header class="topbar">
        <div>
          <p class="eyebrow">Dashboard</p>
          <h1 id="panelTitle">Overview</h1>
        </div>
        <div class="top-actions">
          <input type="search" placeholder="Search..." aria-label="Search" />
          <div class="avatar">DA</div>
        </div>
      </header>
      <section class="stats">
        <article>
          <span>Revenue</span>
          <strong>$48,210</strong>
          <small class="up">+12.4% this month</small>
        </article>
        <article>
          <span>Active users</span>
          <strong>8,942</strong>
          <small class="up">+6.8% this month</small>
        </article>
        <article>
          <span>Conversion</span>
          <strong>3.24%</strong>
          <small class="down">-0.4% this month</small>
        </article>
      </section>
      <section class="table-card">
        <div class="table-head">
          <h2>Recent projects</h2>
          <button>New project</button>
        </div>
        <table>
          <thead>
            <tr>
              <th>Project</th>
              <th>Owner</th>
              <th>Status</th>
              <th>Updated</th>
            </tr>
          </thead>
          <tbody>
            <tr><td>Atlas</td><td>Darpan</td><td><span class="badge live">Live</span></td><td>2 min ago</td></tr>
            <tr><td>Northstar</td><td>Maya</td><td><span class="badge review">Review</span></td><td>1 hour ago</td></tr>
            <tr><td>Pulse</td><td>Alex</td><td><span class="badge draft">Draft</span></td><td>Yesterday</td></tr>
            <tr><td>Orbit</td><td>Sam</td><td><span class="badge live">Live</span></td><td>3 days ago</td></tr>
          </tbody>
        </table>
      </section>
    </main>
    <script src="script.js"></script>
  </body>
</html>`

const dashboardCss = `:root {
  color-scheme: dark;
  --bg: #0a0d14;
  --panel: #111622;
  --panel-2: #151c2c;
  --line: rgba(255, 255, 255, 0.08);
  --text: #f8fafc;
  --muted: #94a3b8;
  --accent: #22d3ee;
  --accent-2: #8b5cf6;
  --success: #34d399;
  --warning: #fbbf24;
}

* {
  box-sizing: border-box;
}

body {
  margin: 0;
  display: flex;
  min-height: 100vh;
  font-family: Inter, system-ui, sans-serif;
  color: var(--text);
  background: var(--bg);
}

.sidebar {
  display: flex;
  flex-direction: column;
  width: 250px;
  padding: 22px;
  border-right: 1px solid var(--line);
  background: var(--panel);
}

.brand {
  color: var(--text);
  font-size: 24px;
  font-weight: 800;
  letter-spacing: -0.05em;
  text-decoration: none;
}

.sidebar nav {
  display: grid;
  gap: 6px;
  margin-top: 32px;
}

.sidebar nav button {
  padding: 11px 14px;
  border: 0;
  border-radius: 10px;
  color: var(--muted);
  background: transparent;
  font: inherit;
  text-align: left;
  cursor: pointer;
}

.sidebar nav button:hover,
.sidebar nav button.active {
  color: var(--text);
  background: rgba(34, 211, 238, 0.1);
}

.upgrade {
  margin-top: auto;
  padding: 16px;
  border: 1px solid var(--line);
  border-radius: 16px;
  background: var(--panel-2);
}

.upgrade p {
  color: var(--muted);
  font-size: 13px;
  line-height: 1.5;
}

.upgrade button {
  width: 100%;
  padding: 9px;
  border: 0;
  border-radius: 8px;
  color: #041018;
  background: var(--accent);
  font: inherit;
  font-weight: 700;
  cursor: pointer;
}

.main {
  flex: 1;
  min-width: 0;
  padding: 28px;
}

.topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
}

.eyebrow {
  margin: 0 0 4px;
  color: var(--accent);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.16em;
  text-transform: uppercase;
}

h1 {
  margin: 0;
  font-size: 30px;
  letter-spacing: -0.04em;
}

.top-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.top-actions input {
  width: 220px;
  padding: 10px 14px;
  border: 1px solid var(--line);
  border-radius: 10px;
  color: var(--text);
  background: var(--panel);
  font: inherit;
}

.avatar {
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  color: #041018;
  background: linear-gradient(135deg, var(--accent), var(--accent-2));
  font-size: 13px;
  font-weight: 800;
}

.stats {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
  margin-top: 28px;
}

.stats article {
  display: grid;
  gap: 8px;
  padding: 20px;
  border: 1px solid var(--line);
  border-radius: 16px;
  background: var(--panel);
}

.stats span {
  color: var(--muted);
  font-size: 13px;
}

.stats strong {
  font-size: 30px;
  letter-spacing: -0.04em;
}

.stats small {
  font-size: 12px;
}

.up {
  color: var(--success);
}

.down {
  color: var(--warning);
}

.table-card {
  margin-top: 20px;
  border: 1px solid var(--line);
  border-radius: 18px;
  background: var(--panel);
  overflow: hidden;
}

.table-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px;
}

.table-head h2 {
  margin: 0;
  font-size: 18px;
}

.table-head button {
  padding: 9px 14px;
  border: 0;
  border-radius: 9px;
  color: #041018;
  background: var(--accent);
  font: inherit;
  font-weight: 700;
  cursor: pointer;
}

table {
  width: 100%;
  border-collapse: collapse;
}

th,
td {
  padding: 13px 20px;
  border-top: 1px solid var(--line);
  text-align: left;
  font-size: 13px;
}

th {
  color: var(--muted);
  font-weight: 600;
}

.badge {
  padding: 4px 9px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 700;
}

.badge.live {
  color: var(--success);
  background: rgba(52, 211, 153, 0.12);
}

.badge.review {
  color: var(--warning);
  background: rgba(251, 191, 36, 0.12);
}

.badge.draft {
  color: var(--muted);
  background: rgba(148, 163, 184, 0.12);
}

@media (max-width: 820px) {
  body {
    display: block;
  }

  .sidebar {
    width: 100%;
    border-right: 0;
    border-bottom: 1px solid var(--line);
  }

  .sidebar nav {
    grid-template-columns: repeat(4, 1fr);
    margin-top: 18px;
  }

  .upgrade {
    display: none;
  }

  .stats {
    grid-template-columns: 1fr;
  }

  .top-actions input {
    display: none;
  }
}`

const dashboardJs = `const panelTitle = document.getElementById('panelTitle');
const navButtons = document.querySelectorAll('#sideNav button');

navButtons.forEach((button) => {
  button.addEventListener('click', () => {
    navButtons.forEach((item) => item.classList.remove('active'));
    button.classList.add('active');
    panelTitle.textContent = button.dataset.panel;
    console.log('Switched panel to', button.dataset.panel);
  });
});

console.info('Dashboard template loaded.');`

const contact = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Contact us</title>
    <link rel="stylesheet" href="style.css" />
  </head>
  <body>
    <main class="shell">
      <section class="intro">
        <span class="kicker">Contact</span>
        <h1>Tell us what you are building.</h1>
        <p>
          Share a little context and we will get back to you within two business
          days.
        </p>
        <ul>
          <li>Product strategy</li>
          <li>Design partnerships</li>
          <li>Custom integrations</li>
        </ul>
      </section>
      <form id="contactForm" novalidate>
        <label>
          Name
          <input name="name" type="text" placeholder="Your name" required />
        </label>
        <label>
          Email
          <input name="email" type="email" placeholder="you@company.com" required />
        </label>
        <label>
          Project details
          <textarea name="message" rows="5" placeholder="A short summary..." required></textarea>
        </label>
        <button type="submit">Send message</button>
        <p id="formStatus" role="status" aria-live="polite"></p>
      </form>
    </main>
    <script src="script.js"></script>
  </body>
</html>`

const contactCss = `:root {
  --bg: #f4f1ea;
  --ink: #1c1917;
  --muted: #78716c;
  --line: #d6d3d1;
  --accent: #0f766e;
}

* {
  box-sizing: border-box;
}

body {
  margin: 0;
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 24px;
  font-family: Inter, system-ui, sans-serif;
  color: var(--ink);
  background:
    radial-gradient(circle at 15% 10%, rgba(15, 118, 110, 0.12), transparent 30%),
    var(--bg);
}

.shell {
  display: grid;
  grid-template-columns: 1fr 1fr;
  width: min(980px, 100%);
  border: 1px solid var(--line);
  border-radius: 28px;
  background: rgba(255, 255, 255, 0.75);
  box-shadow: 0 30px 80px rgba(28, 25, 23, 0.12);
  overflow: hidden;
}

.intro {
  padding: 48px;
  background: #1c1917;
  color: #fafaf9;
}

.kicker {
  color: #5eead4;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.16em;
  text-transform: uppercase;
}

h1 {
  margin: 18px 0;
  font-size: clamp(2rem, 4vw, 3rem);
  line-height: 1.05;
  letter-spacing: -0.05em;
}

.intro p {
  color: #d6d3d1;
  line-height: 1.7;
}

.intro ul {
  margin: 28px 0 0;
  padding: 0;
  list-style: none;
  display: grid;
  gap: 10px;
  color: #a8a29e;
  font-size: 14px;
}

.intro li::before {
  content: '+';
  margin-right: 8px;
  color: #5eead4;
}

form {
  display: grid;
  gap: 16px;
  padding: 48px;
}

label {
  display: grid;
  gap: 7px;
  font-size: 13px;
  font-weight: 700;
}

input,
textarea {
  width: 100%;
  padding: 12px 14px;
  border: 1px solid var(--line);
  border-radius: 10px;
  color: var(--ink);
  background: white;
  font: inherit;
  resize: vertical;
}

input:focus,
textarea:focus {
  outline: 2px solid rgba(15, 118, 110, 0.35);
  border-color: var(--accent);
}

button {
  padding: 13px 18px;
  border: 0;
  border-radius: 10px;
  color: white;
  background: var(--accent);
  font: inherit;
  font-weight: 700;
  cursor: pointer;
}

button:hover {
  filter: brightness(1.08);
}

#formStatus {
  min-height: 20px;
  margin: 0;
  color: var(--accent);
  font-size: 13px;
  font-weight: 600;
}

@media (max-width: 760px) {
  .shell {
    grid-template-columns: 1fr;
  }

  .intro,
  form {
    padding: 28px;
  }
}`

const contactJs = `const form = document.getElementById('contactForm');
const status = document.getElementById('formStatus');

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const data = new FormData(form);
  const name = String(data.get('name') || '').trim();
  const email = String(data.get('email') || '').trim();
  const message = String(data.get('message') || '').trim();

  if (!name || !email.includes('@') || message.length < 10) {
    status.textContent = 'Please add your name, a valid email and a short message.';
    return;
  }

  status.textContent = 'Thanks, ' + name + '. Your message is ready to send.';
  console.log('Contact form submitted', { name, email, message });
  form.reset();
});`

const pricing = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Simple pricing</title>
    <link rel="stylesheet" href="style.css" />
  </head>
  <body>
    <main class="pricing">
      <header>
        <span class="kicker">Pricing</span>
        <h1>Simple plans for every stage.</h1>
        <p>Start free, then upgrade when your team grows.</p>
        <label class="toggle">
          <span>Monthly</span>
          <input id="billingToggle" type="checkbox" />
          <span>Yearly</span>
          <em>Save 20%</em>
        </label>
      </header>
      <section class="cards">
        <article>
          <h2>Starter</h2>
          <p class="price" data-monthly="0" data-yearly="0">$0</p>
          <p>For personal projects and experiments.</p>
          <ul>
            <li>3 projects</li>
            <li>Community support</li>
            <li>Basic analytics</li>
          </ul>
          <a href="#">Get started</a>
        </article>
        <article class="featured">
          <span class="badge">Most popular</span>
          <h2>Pro</h2>
          <p class="price" data-monthly="19" data-yearly="15">$19</p>
          <p>For growing teams that ship every week.</p>
          <ul>
            <li>Unlimited projects</li>
            <li>Priority support</li>
            <li>Advanced analytics</li>
            <li>Custom domains</li>
          </ul>
          <a href="#">Start free trial</a>
        </article>
        <article>
          <h2>Studio</h2>
          <p class="price" data-monthly="49" data-yearly="39">$49</p>
          <p>For agencies managing multiple clients.</p>
          <ul>
            <li>Everything in Pro</li>
            <li>Client workspaces</li>
            <li>White-label reports</li>
            <li>Dedicated support</li>
          </ul>
          <a href="#">Talk to sales</a>
        </article>
      </section>
    </main>
    <script src="script.js"></script>
  </body>
</html>`

const pricingCss = `:root {
  --bg: #f8fafc;
  --ink: #0f172a;
  --muted: #64748b;
  --line: #e2e8f0;
  --accent: #2563eb;
  --accent-2: #7c3aed;
}

* {
  box-sizing: border-box;
}

body {
  margin: 0;
  font-family: Inter, system-ui, sans-serif;
  color: var(--ink);
  background:
    radial-gradient(circle at 50% 0%, rgba(37, 99, 235, 0.1), transparent 35%),
    var(--bg);
}

.pricing {
  max-width: 1080px;
  margin: 0 auto;
  padding: 64px 24px 80px;
}

header {
  text-align: center;
}

.kicker {
  color: var(--accent);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.16em;
  text-transform: uppercase;
}

h1 {
  margin: 18px 0 12px;
  font-size: clamp(2.4rem, 6vw, 4rem);
  line-height: 1;
  letter-spacing: -0.055em;
}

header > p {
  color: var(--muted);
  font-size: 17px;
}

.toggle {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  margin-top: 20px;
  padding: 8px 12px;
  border: 1px solid var(--line);
  border-radius: 999px;
  background: white;
  font-size: 13px;
  font-weight: 600;
}

.toggle input {
  accent-color: var(--accent);
}

.toggle em {
  color: var(--accent);
  font-style: normal;
  font-size: 11px;
}

.cards {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 18px;
  margin-top: 48px;
}

.cards article {
  position: relative;
  display: flex;
  flex-direction: column;
  padding: 28px;
  border: 1px solid var(--line);
  border-radius: 22px;
  background: white;
  box-shadow: 0 16px 40px rgba(15, 23, 42, 0.05);
}

.cards article.featured {
  border-color: rgba(37, 99, 235, 0.4);
  box-shadow: 0 24px 60px rgba(37, 99, 235, 0.16);
  transform: translateY(-8px);
}

.badge {
  position: absolute;
  top: 16px;
  right: 16px;
  padding: 5px 10px;
  border-radius: 999px;
  color: white;
  background: linear-gradient(135deg, var(--accent), var(--accent-2));
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

h2 {
  margin: 0;
  font-size: 20px;
}

.price {
  margin: 18px 0 4px;
  font-size: 44px;
  font-weight: 800;
  letter-spacing: -0.05em;
}

.cards article > p:not(.price) {
  color: var(--muted);
  line-height: 1.6;
}

ul {
  display: grid;
  gap: 10px;
  margin: 22px 0 28px;
  padding: 0;
  list-style: none;
  color: var(--muted);
  font-size: 14px;
}

li::before {
  content: '+';
  margin-right: 8px;
  color: var(--accent);
  font-weight: 700;
}

a {
  margin-top: auto;
  padding: 12px;
  border-radius: 10px;
  color: var(--ink);
  border: 1px solid var(--line);
  text-align: center;
  text-decoration: none;
  font-size: 14px;
  font-weight: 700;
}

.featured a {
  color: white;
  border-color: transparent;
  background: linear-gradient(135deg, var(--accent), var(--accent-2));
}

@media (max-width: 860px) {
  .cards {
    grid-template-columns: 1fr;
  }

  .cards article.featured {
    transform: none;
  }
}`

const pricingJs = `const toggle = document.getElementById('billingToggle');
const prices = document.querySelectorAll('.price');

toggle.addEventListener('change', () => {
  const yearly = toggle.checked;
  prices.forEach((price) => {
    const value = yearly ? price.dataset.yearly : price.dataset.monthly;
    price.textContent = '$' + value;
  });
  console.log('Billing period:', yearly ? 'yearly' : 'monthly');
});`

export const TEMPLATES: ProjectTemplate[] = [
  {
    id: 'starter',
    name: 'Starter card',
    description: 'A minimal hero card with a button, console output and clean CSS.',
    tags: ['Starter', 'Card', 'JavaScript'],
    accent: 'from-cyan-400 to-violet-500',
    files: [
      { path: 'index.html', content: starter },
      { path: 'style.css', content: starterCss },
      { path: 'script.js', content: starterJs },
    ],
  },
  {
    id: 'landing',
    name: 'SaaS landing page',
    description: 'A complete responsive landing page with nav, features and CTA.',
    tags: ['Landing', 'Responsive', 'Marketing'],
    accent: 'from-sky-400 to-indigo-500',
    files: [
      { path: 'index.html', content: landing },
      { path: 'style.css', content: landingCss },
      { path: 'script.js', content: landingJs },
    ],
  },
  {
    id: 'portfolio',
    name: 'Portfolio',
    description: 'A dark personal portfolio with project cards and smooth anchors.',
    tags: ['Portfolio', 'Dark', 'Personal'],
    accent: 'from-violet-400 to-fuchsia-500',
    files: [
      { path: 'index.html', content: portfolio },
      { path: 'style.css', content: portfolioCss },
      { path: 'script.js', content: portfolioJs },
    ],
  },
  {
    id: 'dashboard',
    name: 'Dashboard shell',
    description: 'Sidebar navigation, stats cards and a responsive data table.',
    tags: ['Dashboard', 'App UI', 'Data'],
    accent: 'from-cyan-400 to-emerald-500',
    files: [
      { path: 'index.html', content: dashboard },
      { path: 'style.css', content: dashboardCss },
      { path: 'script.js', content: dashboardJs },
    ],
  },
  {
    id: 'contact',
    name: 'Contact form',
    description: 'A split contact layout with accessible validation and status text.',
    tags: ['Form', 'Validation', 'Accessible'],
    accent: 'from-emerald-400 to-teal-500',
    files: [
      { path: 'index.html', content: contact },
      { path: 'style.css', content: contactCss },
      { path: 'script.js', content: contactJs },
    ],
  },
  {
    id: 'pricing',
    name: 'Pricing table',
    description: 'Three pricing tiers with a monthly and yearly billing toggle.',
    tags: ['Pricing', 'Cards', 'Conversion'],
    accent: 'from-blue-400 to-violet-500',
    files: [
      { path: 'index.html', content: pricing },
      { path: 'style.css', content: pricingCss },
      { path: 'script.js', content: pricingJs },
    ],
  },
]

export const DEFAULT_TEMPLATE_ID = 'starter'

export function getTemplate(id: string | null | undefined) {
  return TEMPLATES.find((template) => template.id === id)
}
