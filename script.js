// ===== Config =====
const GITHUB_USER = "mayconcamargo";
const WHATSAPP = "5543996275398";
const EMAIL = "mayconcamargo581@gmail.com";

// Informações curadas dos projetos (usadas como fallback e para enriquecer os dados da API)
const PROJECTS = {
  gestaodecontas: {
    title: "CamFinx · App de finanças pessoais",
    sub: "Desenvolvimento full-stack · Next.js",
    badge: "Dev",
    desc: "App web que desenvolvi e publiquei: organiza a renda pelo método 50-30-20, com dashboard, contas fixas recorrentes, login com Google, recuperação de senha e plano Pro com Mercado Pago. Multiusuário com Row Level Security no Postgres.",
    tags: ["Next.js", "React", "TypeScript", "Tailwind", "Supabase", "PostgreSQL", "Vercel", "Playwright"],
    image: "assets/camfinx.jpg",
    live: "https://gestaodecontas.vercel.app",
    featured: true,
  },
  "playwright-camfinx": {
    title: "CamFinx E2E",
    sub: "Testes E2E · TypeScript",
    desc: "App de finanças pessoais (Next.js + Supabase) que estou construindo. Suíte com mais de 160 testes E2E em Playwright, Page Objects e tabelas de decisão.",
    tags: ["Playwright", "TypeScript", "POM", "Fixtures"],
    g: ["#3178C6", "#0B1220"],
    code: "test('login', async ({ page }) => {\n  await loginPage.entrar();\n  await expect(dash).toBeVisible();\n});",
  },
  "playwright-camora": {
    title: "Camora E2E",
    sub: "Testes E2E · JavaScript",
    desc: "Sistema de gestão para lojas de semijoias que estou construindo. Testes E2E de smoke e autenticados, com limpeza de dados via Supabase e CI no GitHub Actions.",
    tags: ["Playwright", "JavaScript", "Supabase", "Smoke"],
    g: ["#2EAD33", "#0E5A2A"],
    code: "npm run test:smoke\nnpm run test:autenticado\nnpm run report",
  },
  "k6-camora": {
    title: "Camora k6",
    sub: "Performance · Carga e Seeds",
    desc: "Testes de carga e de pico com k6 para o Camora, além de scripts de seed para gerar dados de teste via API REST.",
    tags: ["k6", "JavaScript", "Load test", "Spike"],
    g: ["#7D64FF", "#2B1A78"],
    code: "export const options = {\n  stages: [{ duration: '1m', target: 50 }]\n};",
  },
  apiJava: {
    title: "RestAssured API Tests",
    sub: "Testes de API · Java",
    desc: "CRUD completo contra a JSONPlaceholder com JUnit 5, testes parametrizados, JSON Schema e CI no GitHub Actions.",
    tags: ["Java 21", "RestAssured", "JUnit 5", "GitHub Actions"],
    g: ["#E76F00", "#8A2C00"],
    code: "given().when().get(\"/posts/1\")\n  .then().statusCode(200)\n  .body(matchesJsonSchema(...));",
  },
  "playwright-actions": {
    title: "Playwright no GitHub Actions",
    sub: "CI/CD · Treinamento",
    desc: "Workflow de testes contínuos com Playwright rodando no GitHub Actions e relatórios no Tesults.",
    tags: ["Playwright", "TypeScript", "CI", "Tesults"],
    g: ["#2088FF", "#0B1220"],
    code: "on: [push, pull_request]\njobs:\n  test: runs-on: ubuntu-latest",
  },
};
const HIDDEN = ["portfolio"]; // repositórios que não aparecem na lista
const ORDER = ["gestaodecontas", "playwright-camfinx", "playwright-camora", "k6-camora", "apiJava", "playwright-actions"];

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function projectCard(name, info, repo) {
  const i = info || {
    title: name,
    sub: repo?.language ? `Projeto · ${repo.language}` : "Projeto",
    desc: repo?.description || "Repositório no GitHub.",
    tags: [repo?.language].filter(Boolean),
    g: ["#1E3A8A", "#3B82F6"],
    code: `git clone ${name}`,
  };
  const url = repo?.html_url || `https://github.com/${GITHUB_USER}/${name}`;
  const tag = repo?.fork ? "Fork" : "Repositório";
  const chips = `<div class="chips">${i.tags.map((t) => `<span class="chip">${esc(t)}</span>`).join("")}</div>`;
  if (i.featured) {
    return `
    <article class="project project-featured reveal">
      <a class="p-shot" href="${esc(i.live)}" target="_blank" rel="noopener" aria-label="Abrir ${esc(i.title)}">
        <span class="p-tag">${esc(i.badge)}</span>
        <img src="${esc(i.image)}" alt="Tela do ${esc(i.title)}" loading="lazy" />
      </a>
      <div class="p-body">
        <span class="p-sub">${esc(i.sub)}</span>
        <h3>${esc(i.title)}</h3>
        <p>${esc(i.desc)}</p>
        ${chips}
        <div class="p-actions">
          <a class="btn btn-primary btn-sm" href="${esc(i.live)}" target="_blank" rel="noopener">Ver app no ar ↗</a>
          <a class="btn btn-outline btn-sm" href="${esc(url)}" target="_blank" rel="noopener">Ver código ↗</a>
        </div>
      </div>
    </article>`;
  }
  return `
    <a class="project reveal" href="${esc(url)}" target="_blank" rel="noopener">
      <div class="p-cover" style="--g1:${i.g[0]};--g2:${i.g[1]}">
        <span class="p-tag">${tag}</span>
        <pre>${esc(i.code)}</pre>
      </div>
      <div class="p-body">
        <span class="p-sub">${esc(i.sub)}</span>
        <h3>${esc(i.title)}</h3>
        <p>${esc(i.desc)}</p>
        <div class="chips">${i.tags.map((t) => `<span class="chip">${esc(t)}</span>`).join("")}</div>
        <span class="p-link">Ver no GitHub ↗</span>
      </div>
    </a>`;
}

async function loadProjects() {
  const grid = document.getElementById("projectGrid");
  // Render imediato com os dados curados
  grid.innerHTML = ORDER.map((n) => projectCard(n, PROJECTS[n])).join("");
  observeReveals();
  // Tenta buscar repositórios novos na API do GitHub
  try {
    const res = await fetch(`https://api.github.com/users/${GITHUB_USER}/repos?per_page=100&sort=updated`);
    if (!res.ok) return;
    const repos = await res.json();
    const byName = Object.fromEntries(repos.map((r) => [r.name, r]));
    const extra = repos.filter((r) => !PROJECTS[r.name] && !HIDDEN.includes(r.name)).map((r) => r.name);
    const names = [...ORDER.filter((n) => byName[n] || !repos.length), ...extra];
    grid.innerHTML = names.map((n) => projectCard(n, PROJECTS[n], byName[n])).join("");
    grid.querySelectorAll(".reveal").forEach((el) => el.classList.add("in"));
  } catch { /* mantém o fallback */ }
}

// ===== Reveal on scroll =====
const io = new IntersectionObserver(
  (entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }),
  { threshold: 0.12 }
);
function observeReveals() { document.querySelectorAll(".reveal:not(.in)").forEach((el) => io.observe(el)); }

// ===== Greeting =====
const h = new Date().getHours();
document.getElementById("greeting").textContent = h < 12 ? "Bom dia" : h < 18 ? "Boa tarde" : "Boa noite";
document.getElementById("year").textContent = new Date().getFullYear();

// ===== Theme =====
const root = document.documentElement;
const saved = localStorage.getItem("theme");
root.dataset.theme = saved || "dark"; // padrão: Azul noturno (escuro)
document.getElementById("themeToggle").addEventListener("click", () => {
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
  localStorage.setItem("theme", root.dataset.theme);
});

// ===== Mobile menu =====
const nav = document.querySelector(".nav");
document.getElementById("burger").addEventListener("click", () => nav.classList.toggle("open"));
document.querySelectorAll(".nav-links a").forEach((a) => a.addEventListener("click", () => nav.classList.remove("open")));

// ===== Active link on scroll =====
const links = [...document.querySelectorAll(".nav-links a")];
const sections = links.map((a) => document.querySelector(a.getAttribute("href")));
const spy = new IntersectionObserver(
  (entries) => entries.forEach((e) => {
    if (e.isIntersecting) links.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + e.target.id));
  }),
  { rootMargin: "-45% 0px -50% 0px" }
);
sections.forEach((s) => s && spy.observe(s));

// ===== Contact form → WhatsApp ou e-mail =====
let via = "whatsapp";
document.querySelectorAll("#contactForm [data-via]").forEach((b) => b.addEventListener("click", () => (via = b.dataset.via)));
document.getElementById("contactForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const f = e.target;
  const msg = document.getElementById("formMsg");
  const nome = f.nome.value.trim(), email = f.email.value.trim(), texto = f.mensagem.value.trim();
  if (!nome || !texto || !/^\S+@\S+\.\S+$/.test(email)) {
    msg.textContent = "Preencha nome, um e-mail válido e a mensagem.";
    return;
  }
  const body = `Olá Maycon! Sou ${nome} (${email}).\n\n${texto}`;
  if (via === "email") {
    location.href = `mailto:${EMAIL}?subject=${encodeURIComponent("Contato pelo portfólio — " + nome)}&body=${encodeURIComponent(body)}`;
  } else {
    window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(body)}`, "_blank", "noopener");
  }
  msg.textContent = "Abrindo " + (via === "email" ? "seu app de e-mail" : "o WhatsApp") + "... obrigado pelo contato!";
  f.reset();
});

observeReveals();
loadProjects();
