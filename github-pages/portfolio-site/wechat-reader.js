(() => {
  const page = document.querySelector("[data-wechat-reader]");
  if (!page) return;

  const articles = [
    {
      number: "01",
      theme: "intermission",
      tag: "特别栏目 / INTERMISSION",
      title: "小大人们别走开，休息一下，马上回来。",
      en: "PLEASE STAND BY",
      intro: "以动画节目中场休息的方式，重新翻出少儿频道、主题曲和童年等待的记忆，是一篇带有互动趣味的特别栏目。",
      image: "./assets/works/wechat/articles/01.png",
      width: 1260,
      height: 17892,
    },
    {
      number: "02",
      theme: "cats",
      tag: "经典动画 / CLASSIC ANIMATION",
      title: "猫猫是动画界的灵感缪斯",
      en: "ANIMATION MUSES",
      intro: "盘点童年动画里令人印象深刻的猫咪角色，从黑猫警长到不同作品中的经典猫形象，观察它们为何总能成为故事里的灵感缪斯。",
      image: "./assets/works/wechat/articles/02.png",
      width: 1260,
      height: 39376,
    },
    {
      number: "03",
      theme: "heroine",
      tag: "女性角色 / HEROINES",
      title: "你是我少女时代的英雄主义",
      en: "HEROINES OF OUR CHILDHOOD",
      intro: "回看小时候动画里那些有个性、令人难忘的女性角色，重读她们各自的勇敢、温柔与独特魅力。",
      image: "./assets/works/wechat/articles/03.png",
      width: 1260,
      height: 34949,
    },
    {
      number: "04",
      theme: "magic",
      tag: "魔法少女 / MAGICAL GIRL",
      title: "美少女变身",
      en: "THE TRANSFORMATION",
      intro: "围绕经典魔法少女动画展开，回顾那些令人印象深刻的变身场景、咒语、服饰与少女角色。",
      image: "./assets/works/wechat/articles/04.png",
      width: 1260,
      height: 47120,
    },
    {
      number: "05",
      theme: "love",
      tag: "520 SPECIAL / 情侣特辑",
      title: "是谁从小就这么会磕？",
      en: "CHILDHOOD CP ARCHIVE",
      intro: "从童年动画中的经典情侣与心动瞬间出发，重新回顾那些让人从小就会“磕”的角色关系。",
      image: "./assets/works/wechat/articles/05.png",
      width: 1260,
      height: 39520,
    },
    {
      number: "06",
      theme: "duo",
      tag: "搭档特辑 / PARTNER SPECIAL",
      title: "喜欢哪对组合？说话！",
      en: "ICONIC PARTNERS",
      intro: "盘点童年动画里的经典搭档与组合，从并肩作战到吵吵闹闹，展现不同角色之间的默契和有趣互动。",
      image: "./assets/works/wechat/articles/06.png",
      width: 1260,
      height: 35787,
    },
    {
      number: "07",
      theme: "family",
      tag: "六一特辑 / CHILDREN'S DAY",
      title: "动画片里的天选家庭，还缺孩子吗？",
      en: "CHOSEN ANIMATED FAMILIES",
      intro: "盘点童年动画里温暖、有趣、令人羡慕的家庭关系，重新打开那些关于陪伴与成长的家庭故事。",
      image: "./assets/works/wechat/articles/07.png",
      width: 1260,
      height: 40141,
    },
    {
      number: "08",
      theme: "worldcup",
      tag: "世界杯特辑 / WORLD CUP SPECIAL",
      title: "世界杯正在上演的剧情，原来我们小时候的足球动画早就演过了。",
      en: "THE MATCH WE ALREADY SAW",
      intro: "结合世界杯话题，回顾小时候看过的经典足球动画，寻找动画故事与现实赛事之间有趣的情绪关联。",
      image: "./assets/works/wechat/articles/08.png",
      width: 1260,
      height: 36149,
    },
  ];

  const elements = {
    tag: page.querySelector("[data-article-tag]"),
    en: page.querySelector("[data-article-en]"),
    number: page.querySelector("[data-article-number]"),
    title: page.querySelector("[data-article-title]"),
    lead: page.querySelector("[data-article-lead]"),
    issue: page.querySelector("[data-reader-issue]"),
    metaTag: page.querySelector("[data-meta-tag]"),
    metaSize: page.querySelector("[data-meta-size]"),
    metaMode: page.querySelector("[data-meta-mode]"),
    image: page.querySelector("[data-article-image]"),
    scroll: page.querySelector("[data-phone-scroll]"),
    progress: page.querySelector("[data-scroll-progress]"),
    topTags: [...page.querySelectorAll("[data-top-tag]")],
  };

  const initialParam = Number(new URL(window.location.href).searchParams.get("article"));
  let currentIndex = Number.isInteger(initialParam) && initialParam >= 1 && initialParam <= articles.length
    ? initialParam - 1
    : 0;
  let loadToken = 0;

  const updateProgress = () => {
    if (!elements.scroll || !elements.progress) return;
    const max = elements.scroll.scrollHeight - elements.scroll.clientHeight;
    const ratio = max > 0 ? Math.min(1, Math.max(0, elements.scroll.scrollTop / max)) : 0;
    elements.progress.style.width = `${(ratio * 100).toFixed(2)}%`;
  };

  const renderArticle = (index, updateUrl = true) => {
    currentIndex = (index + articles.length) % articles.length;
    const article = articles[currentIndex];
    document.body.dataset.articleTheme = article.theme;
    document.title = `${article.title} · 童梦动画放映厅`;

    if (elements.tag) elements.tag.textContent = article.tag;
    if (elements.en) elements.en.textContent = article.en;
    if (elements.number) elements.number.textContent = article.number;
    if (elements.title) {
      elements.title.textContent = article.title;
      elements.title.dataset.long = String(article.title.length > 24);
    }
    if (elements.lead) elements.lead.textContent = article.intro;
    if (elements.issue) elements.issue.textContent = `ARTICLE ${article.number} / 08 · ${article.en}`;
    if (elements.metaTag) elements.metaTag.textContent = article.tag.split(" / ")[0];
    if (elements.metaSize) elements.metaSize.textContent = `1260 × ${article.height}`;
    if (elements.metaMode) elements.metaMode.textContent = window.innerWidth <= 820 ? "FULL-WIDTH MOBILE" : "PHONE SCROLL";
    elements.topTags.forEach((item) => {
      item.textContent = `${article.number} / 08 — ${article.tag}`;
    });

    if (updateUrl) {
      const nextUrl = new URL(window.location.href);
      nextUrl.searchParams.set("article", String(currentIndex + 1));
      window.history.replaceState(null, "", nextUrl.pathname + nextUrl.search + nextUrl.hash);
    }

    if (elements.scroll) {
      elements.scroll.scrollTop = 0;
      elements.scroll.classList.add("is-loading");
      elements.scroll.setAttribute("aria-label", `${article.title}完整长图阅读区域`);
    }
    if (elements.progress) elements.progress.style.width = "0%";

    const token = ++loadToken;
    if (elements.image) {
      elements.image.onload = () => {
        if (token !== loadToken) return;
        elements.scroll?.classList.remove("is-loading");
        updateProgress();
      };
      elements.image.onerror = () => {
        if (token !== loadToken) return;
        elements.scroll?.classList.remove("is-loading");
        const loading = page.querySelector("[data-phone-loading]");
        if (loading) loading.textContent = "ARTICLE IMAGE UNAVAILABLE";
      };
      elements.image.width = article.width;
      elements.image.height = article.height;
      elements.image.alt = `《${article.title}》公众号文章完整长图`;
      elements.image.src = article.image;
      if (elements.image.complete && elements.image.naturalWidth > 0) {
        elements.scroll?.classList.remove("is-loading");
      }
    }
  };

  page.querySelectorAll("[data-article-prev]").forEach((button) => {
    button.addEventListener("click", () => {
      renderArticle(currentIndex - 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  });
  page.querySelectorAll("[data-article-next]").forEach((button) => {
    button.addEventListener("click", () => {
      renderArticle(currentIndex + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  });

  elements.scroll?.addEventListener("scroll", updateProgress, { passive: true });
  elements.scroll?.addEventListener("wheel", (event) => {
    // The default wheel action scrolls this inner panel. Preventing the wheel
    // event from bubbling avoids scroll chaining at the beginning and end.
    event.stopPropagation();
  }, { passive: true });

  window.addEventListener("resize", () => {
    if (elements.metaMode) {
      elements.metaMode.textContent = window.innerWidth <= 820 ? "FULL-WIDTH MOBILE" : "PHONE SCROLL";
    }
    updateProgress();
  });

  renderArticle(currentIndex, false);
  updateProgress();
})();
