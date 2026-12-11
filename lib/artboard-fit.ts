export const SIDE_INSET = 150;
export const ARTBOARD_WIDTH = 1440;
export const CONTENT_INSET = 60;
export const FLUID_BREAKPOINT = 759;

export type FitBase = { inner: number; outer: number; height: number };

/** Scale a fixed artboard so its content edges sit SIDE_INSET from the viewport. */
export function artboardScale(artboardWidth: number, contentInset: number) {
  const width = document.documentElement.clientWidth;
  const contentWidth = Math.max(1, artboardWidth - contentInset * 2);
  return Math.max(0.2, (width - SIDE_INSET * 2) / contentWidth);
}

/** Wide screens keep the 1440 artboard. Narrow screens use a fluid layout. */
export function applyArtboardFit(artboardWidth = ARTBOARD_WIDTH, contentInset = CONTENT_INSET) {
  const root = document.documentElement;
  const fluid = window.matchMedia(`(max-width: ${FLUID_BREAKPOINT}px)`).matches;
  if (fluid) root.dataset.layout = "fluid";
  else delete root.dataset.layout;
  const scale = fluid ? 1 : artboardScale(artboardWidth, contentInset);
  root.style.setProperty("--page-scale", String(scale));
  root.style.setProperty("--content-inset", fluid ? "20px" : `${contentInset}px`);
  syncArtboardBox();
  syncSoftwareArc();
}

export function rememberFit(base: FitBase) {
  base.inner = window.innerWidth;
  base.outer = window.outerWidth;
  base.height = window.innerHeight;
}

/**
 * Browsers without CSS zoom scale with transform. The artboard is taken out
 * of flow so its unscaled box does not lengthen the page, while artwork can
 * still paint past the frame.
 */
export function syncArtboardBox() {
  const root = document.documentElement;
  if (root.dataset.layout === "fluid") {
    for (const selector of [".header-scale", ".pb-scale", ".page-scale"]) {
      const box = document.querySelector<HTMLElement>(selector);
      if (box) box.style.height = "";
    }
    const pbScale = document.querySelector<HTMLElement>(".pb-scale");
    if (pbScale) pbScale.style.marginTop = "";
    return;
  }
  if (root.dataset.scale !== "transform") return;
  const scale = Number.parseFloat(getComputedStyle(root).getPropertyValue("--page-scale")) || 1;

  const fit = (inner: HTMLElement | null, outer: HTMLElement | null) => {
    if (!inner || !outer) return;
    outer.style.height = `${inner.offsetHeight * scale}px`;
  };

  fit(document.querySelector(".header-artboard"), document.querySelector(".header-scale"));
  fit(document.querySelector(".pb-sheet"), document.querySelector(".pb-scale"));
  fit(document.querySelector(".page-shell"), document.querySelector(".page-scale"));
}

const softwareWatched = new WeakSet<HTMLElement>();

/** Keep the homepage software glow aligned to the shared oval. */
export function syncSoftwareArc() {
  const root = document.documentElement;
  const lower = document.querySelector<HTMLElement>(".lower");
  const software = document.querySelector<HTMLElement>("#software");
  if (!lower || !software || root.dataset.layout !== "fluid") {
    root.style.removeProperty("--software-from-lower");
    return;
  }
  const top = software.getBoundingClientRect().top - lower.getBoundingClientRect().top;
  root.style.setProperty("--software-from-lower", `${top}px`);
  if (softwareWatched.has(software)) return;
  softwareWatched.add(software);
  const update = () => syncSoftwareArc();
  new MutationObserver(update).observe(software, { attributes: true, attributeFilter: ["class"] });
  let tracking = false;
  software.addEventListener("transitionstart", (event) => {
    if (event.target !== software || tracking) return;
    tracking = true;
    const started = performance.now();
    const tick = () => {
      syncSoftwareArc();
      if (performance.now() - started < 320) requestAnimationFrame(tick);
      else tracking = false;
    };
    requestAnimationFrame(tick);
  });
  software.addEventListener("transitionend", (event) => {
    if (event.target !== software) return;
    update();
  });
  void document.fonts?.ready.then(update);
}

/** Browser zoom changes the viewport but leaves the outer window stable. */
export function isBrowserZoom(base: FitBase) {
  if (!base.inner || !base.outer || !base.height) return false;
  const innerR = window.innerWidth / base.inner;
  const outerR = window.outerWidth / base.outer;
  const heightR = window.innerHeight / base.height;
  const outerStable = Math.abs(outerR - 1) < 0.02;
  const viewportChanged = Math.abs(innerR - 1) > 0.02 || Math.abs(heightR - 1) > 0.02;
  return outerStable && viewportChanged;
}
