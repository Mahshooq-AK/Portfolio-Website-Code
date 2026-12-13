/* (c) 2026 Mahshooq Ayimbad Kandiyil. All rights reserved. */
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const phoneLayout = matchMedia("(max-width: 767px)");
const page = document.documentElement;
const hero = document.querySelector(".hero");
const heroImage = document.querySelector(".hero-image");
const constructionFrames = [...heroImage.querySelectorAll(".hero-stages span")];
const constructionStages = ["Foundations", "Concrete frame", "MEP installation", "Equipment & glazing", "Completed building"];
let activeStage = -1;
let constructionReady = false;
const constructionSprite = new Image();
constructionSprite.onload = () => {
  constructionReady = true;
  scheduleScroll();
};
if (!reducedMotion.matches) constructionSprite.src = "assets/mep-construction-stages.png";
const stage = document.querySelector("#stage");
const progressBar = document.querySelector("#progress");
const progressText = document.querySelector("#progress-text");
const work = document.querySelector("#work");
const workTitle = document.querySelector(".work-title");
const workGrid = document.querySelector(".work-grid");
const projectImages = [...document.querySelectorAll(".project-art")];

let queued = false;
function scheduleScroll() {
  if (queued) return;
  queued = true;
  requestAnimationFrame(updateScroll);
}

function updateScroll() {
  queued = false;
  heroImage.classList.toggle("hero-build", constructionReady && !reducedMotion.matches);
  if (reducedMotion.matches) return;
  const bounds = hero.getBoundingClientRect();
  if (bounds.bottom > 0 && constructionReady) {
    const distance = Math.max(1, bounds.height - innerHeight);
    const progress = Math.max(0, Math.min(1, -bounds.top / (distance * .94)));
    const position = progress * (constructionStages.length - 1);
    const currentFrame = Math.floor(position);
    const blend = position - currentFrame;
    // The uploaded photo sits behind the four construction frames.
    for (const [index, frame] of constructionFrames.entries()) {
      let opacity = 0;
      if (index === currentFrame) opacity = index === constructionFrames.length - 1 ? 1 - blend : 1;
      if (index === currentFrame + 1) opacity = blend;
      frame.style.opacity = opacity;
    }
    const nextStage = Math.round(position);
    if (nextStage !== activeStage) {
      heroImage.dataset.buildStage = String(nextStage);
      stage.textContent = constructionStages[nextStage];
      activeStage = nextStage;
    }
    const percentage = Math.round(progress * 100);
    progressBar.style.width = `${percentage}%`;
    progressText.textContent = percentage < 3 ? "Scroll to build" : `${percentage}%`;
  }
  const statementBounds = aboutStatement.getBoundingClientRect();
  const statementProgress = Math.max(0, Math.min(1,
    (innerHeight * .85 - statementBounds.top) / (statementBounds.height + innerHeight * .40)
  ));
  aboutStatement.style.setProperty("--word-progress", statementProgress * aboutWords.length);
  const workBounds = work.getBoundingClientRect();
  if (workBounds.top < innerHeight && workBounds.bottom > 0) {
    const titleHeight = workTitle.offsetHeight;
    const gridTop = workGrid.getBoundingClientRect().top;
    const overlap = Math.min(1, Math.max(0, (titleHeight * 1.65 - gridTop + 80) / (titleHeight * .65)));
    workTitle.style.setProperty("--work-scale", 1 - overlap * .17);
    workTitle.style.setProperty("--work-opacity", 1 - overlap);
    for (const art of projectImages) {
      const rect = art.getBoundingClientRect();
      if (rect.bottom >= 0 && rect.top <= innerHeight) {
        const offset = (rect.top + rect.height / 2 - innerHeight / 2) * .055;
        art.style.setProperty("--art-shift", `${Math.max(-24, Math.min(24, offset))}px`);
      }
    }
  }
}

window.addEventListener("scroll", scheduleScroll, { passive: true });
window.addEventListener("resize", scheduleScroll);
reducedMotion.addEventListener("change", () => {
  if (!reducedMotion.matches && !constructionSprite.src) constructionSprite.src = "assets/mep-construction-stages.png";
  scheduleScroll();
});
scheduleScroll();

const aboutStatement = document.querySelector("[data-word-highlight]");
const words = aboutStatement.textContent.split(/(\s+)/);
aboutStatement.replaceChildren(...words.map((word) => {
  if (!word.trim()) return document.createTextNode(word);
  const span = document.createElement("span");
  span.textContent = word;
  return span;
}));
const aboutWords = [...aboutStatement.querySelectorAll("span")];
aboutWords.forEach((word, index) => word.style.setProperty("--word-index", index));

if (!reducedMotion.matches && !location.hash) {
  const loader = document.querySelector(".loader");
  const counter = loader.querySelector("strong");
  loader.hidden = false;
  const started = performance.now();

  function count(now) {
    const progress = Math.min(1, (now - started) / 900);
    counter.textContent = String(Math.floor(progress * 100));
    if (progress < 1) {
      requestAnimationFrame(count);
    } else {
      loader.classList.add("leaving");
      page.classList.add("intro-play");
      setTimeout(() => { loader.hidden = true; }, 750);
    }
  }
  requestAnimationFrame(count);
}

if ("IntersectionObserver" in window && !reducedMotion.matches) {
  const observer = new IntersectionObserver((entries) => {
    let order = 0;
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.style.setProperty("--delay", `${Math.min(order++, 3) * 75}ms`);
      entry.target.classList.add("revealed");
      observer.unobserve(entry.target);
    }
  }, { threshold: .1 });
  document.querySelectorAll("[data-reveal]").forEach((element) => observer.observe(element));
}

const toggle = document.querySelector(".menu-toggle");
const menu = document.querySelector("#menu");
page.classList.add("has-menu");

function setMenu(open) {
  menu.classList.toggle("open", open);
  toggle.setAttribute("aria-expanded", String(open));
  toggle.textContent = open ? "Close" : "Menu";
  if (open) menu.querySelector("a").focus();
}

toggle.addEventListener("click", () => setMenu(!menu.classList.contains("open")));
menu.addEventListener("click", (event) => {
  const link = event.target.closest("a");
  if (!link || !menu.classList.contains("open")) return;
  setMenu(false);
  const section = document.querySelector(link.hash);
  section.setAttribute("tabindex", "-1");
  section.focus({ preventScroll: true });
});
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape" || !menu.classList.contains("open")) return;
  setMenu(false);
  toggle.focus();
});
phoneLayout.addEventListener("change", () => setMenu(false));

const clock = document.querySelector("#local-time");
const localTime = new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", hour: "2-digit", minute: "2-digit" });
const localDate = new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", day: "numeric", month: "short", year: "numeric" });
function updateClock() {
  const now = new Date();
  clock.textContent = `${localDate.format(now)} · ${localTime.format(now)}`;
  clock.dateTime = now.toISOString();
}
updateClock();
setInterval(updateClock, 15000);

const copyEmail = document.querySelector("#copy-email");
const emailLink = document.querySelector('.contact-item[href^="mailto:"]');
let resetCopyLabel;
copyEmail.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(emailLink.href.replace("mailto:", ""));
    copyEmail.textContent = "Email copied";
    clearTimeout(resetCopyLabel);
    resetCopyLabel = setTimeout(() => { copyEmail.textContent = "Copy email"; }, 1800);
  } catch {
    location.href = emailLink.href;
  }
});
