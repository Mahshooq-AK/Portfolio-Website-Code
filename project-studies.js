/* (c) 2026 Mahshooq Ayimbad Kandiyil. All rights reserved. */
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const clamp = (value) => Math.max(0, Math.min(1, value));
const ease = (value) => value * value * (3 - 2 * value);
let frame = 0;

const studies = [...document.querySelectorAll("[data-study]")].map((sheet) => {
  const model = sheet.dataset.study === "model";
  const pieces = [];
  for (const shape of sheet.querySelector("[data-study-geometry]").children) {
    const previous = pieces.at(-1);
    if (model && shape.localName === "polygon" && previous?.length < 3 && previous[0].localName === "polygon") {
      previous.push(shape);
    } else {
      pieces.push([shape]);
    }
    if (!model && shape.hasAttribute("stroke")) {
      shape.style.setProperty("--line-length", `${shape.getTotalLength()}px`);
    }
  }
  return { sheet, model, pieces };
});

function updateStudies() {
  frame = 0;
  if (reducedMotion.matches) return;
  const viewportHeight = document.documentElement.clientHeight;
  const maxScroll = document.documentElement.scrollHeight - viewportHeight;

  for (const { sheet, model, pieces } of studies) {
    const top = sheet.getBoundingClientRect().top;
    const start = scrollY + top - viewportHeight * (model ? .96 : .91);
    const end = Math.min(maxScroll, start + viewportHeight * .47);
    const progress = clamp((scrollY - start) / Math.max(1, end - start));
    const duration = model ? 2 : 1;
    const position = progress * (pieces.length - 1 + duration);

    pieces.forEach((shapes, index) => {
      const phase = ease(clamp((position - index) / duration));
      for (const shape of shapes) {
        shape.style.setProperty("--piece-progress", phase);
        if (!model && shape.hasAttribute("stroke")) shape.classList.toggle("tracing", phase < 1);
      }
    });
  }
}

function scheduleStudies() {
  if (!frame && !reducedMotion.matches) frame = requestAnimationFrame(updateStudies);
}

addEventListener("scroll", scheduleStudies, { passive: true });
addEventListener("resize", scheduleStudies);
addEventListener("pageshow", scheduleStudies);
reducedMotion.addEventListener("change", scheduleStudies);
updateStudies();

// Lightbox: open drawings and the project photo in place; close with Esc, a second click, or the close button.
const lightbox = document.createElement("dialog");
lightbox.className = "lightbox";
lightbox.setAttribute("aria-label", "Enlarged image");
lightbox.innerHTML = '<button type="button" class="lightbox-close" aria-label="Close (Esc)">Close <kbd>Esc</kbd></button><img alt="">';
document.body.append(lightbox);
const lightboxImage = lightbox.querySelector("img");

function openLightbox(src, alt) {
  lightboxImage.src = src;
  lightboxImage.alt = alt || "";
  lightbox.showModal();
  document.documentElement.classList.add("lightbox-open");
}

function closeLightbox() {
  if (lightbox.open) lightbox.close();
}

lightbox.addEventListener("click", closeLightbox);
lightbox.addEventListener("close", () => {
  document.documentElement.classList.remove("lightbox-open");
  lightboxImage.removeAttribute("src");
});

for (const link of document.querySelectorAll(".study-grid a")) {
  link.addEventListener("click", (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.button !== 0) return;
    event.preventDefault();
    openLightbox(link.href, link.querySelector("svg")?.getAttribute("aria-label") || link.getAttribute("aria-label"));
  });
}

for (const image of document.querySelectorAll(".detail-visual img")) {
  image.tabIndex = 0;
  image.setAttribute("role", "button");
  image.setAttribute("aria-label", `Enlarge: ${image.alt}`);
  image.addEventListener("click", () => openLightbox(image.currentSrc || image.src, image.alt));
  image.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openLightbox(image.currentSrc || image.src, image.alt);
    }
  });
}
