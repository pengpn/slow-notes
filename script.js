const articles = [
  {
    title: "备案后，我给个人网站定下的三条写作原则",
    category: "心得",
    date: "2026-05-14",
    minutes: "6 分钟",
    summary: "从“想写很多”回到“写得可持续”：主题边界、更新频率和公开表达的分寸。",
  },
  {
    title: "一个静态站点的上线清单",
    category: "技术",
    date: "2026-05-12",
    minutes: "9 分钟",
    summary: "域名解析、HTTPS、缓存、404 页面、备案链接和基础 SEO 的最小可用版本。",
  },
  {
    title: "我如何记录一次技术问题排查",
    category: "复盘",
    date: "2026-05-08",
    minutes: "8 分钟",
    summary: "不要只留下结论，最好留下假设、证据、排除项和下一次能复用的检查顺序。",
  },
  {
    title: "读源码时先画边界，再追细节",
    category: "技术",
    date: "2026-05-03",
    minutes: "7 分钟",
    summary: "比起逐行硬啃，更有效的是先找到模块责任、数据流和最关键的状态变化。",
  },
  {
    title: "把工作流整理成自己的工具箱",
    category: "心得",
    date: "2026-04-28",
    minutes: "5 分钟",
    summary: "工具不必多，但要能稳定减少重复劳动，并且在关键时刻不制造额外心智负担。",
  },
  {
    title: "一次性能优化没有立刻写代码",
    category: "复盘",
    date: "2026-04-20",
    minutes: "10 分钟",
    summary: "先确认瓶颈和度量口径，再决定索引、缓存、批处理还是交互层面的改变。",
  },
];

const grid = document.querySelector("#articleGrid");
const searchInput = document.querySelector("#searchInput");
const filterButtons = [...document.querySelectorAll(".filter-pill")];
const themeToggle = document.querySelector("#themeToggle");

let activeFilter = "all";

function formatDate(value) {
  return new Intl.DateTimeFormat("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(value));
}

function createCard(article) {
  const card = document.createElement("article");
  card.className = "article-card";
  card.innerHTML = `
    <div>
      <time datetime="${article.date}">${formatDate(article.date)}</time>
      <h3>${article.title}</h3>
      <p>${article.summary}</p>
    </div>
    <div class="card-footer">
      <span class="tag">${article.category} · ${article.minutes}</span>
      <a class="read-link" href="#about" aria-label="阅读 ${article.title}">阅读</a>
    </div>
  `;
  return card;
}

function renderArticles() {
  const query = searchInput.value.trim().toLowerCase();
  const visible = articles.filter((article) => {
    const inFilter = activeFilter === "all" || article.category === activeFilter;
    const haystack = `${article.title} ${article.category} ${article.summary}`.toLowerCase();
    return inFilter && haystack.includes(query);
  });

  grid.replaceChildren();

  if (!visible.length) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.textContent = "没有找到匹配的内容。";
    grid.append(empty);
    return;
  }

  visible.map(createCard).forEach((card) => grid.append(card));
}

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;
    filterButtons.forEach((item) => item.classList.toggle("is-active", item === button));
    renderArticles();
  });
});

searchInput.addEventListener("input", renderArticles);

themeToggle.addEventListener("click", () => {
  const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = nextTheme;
  localStorage.setItem("theme", nextTheme);
});

const savedTheme = localStorage.getItem("theme");
if (savedTheme) {
  document.documentElement.dataset.theme = savedTheme;
}

renderArticles();
