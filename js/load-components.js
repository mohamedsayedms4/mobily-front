document.addEventListener("DOMContentLoaded", async () => {
  const headerContainer = document.getElementById("header-container");
  if (!headerContainer) return;

  try {
    const res = await fetch("components/header.html");
    const html = await res.text();
    headerContainer.innerHTML = html;

    initBrandsSheet();   // ✅ أهم جزء
  } catch (e) {
    console.error("Failed to load header:", e);
  }
});

function initBrandsSheet() {
  const openBtn = document.getElementById("openBrands");
  const sheet = document.getElementById("brandsSheet");
  const closeBackdrop = document.getElementById("closeBrands");
  const closeBtn = document.getElementById("closeBrandsBtn");

  if (!openBtn || !sheet) return;

  function openSheet() {
    sheet.classList.add("open");
    sheet.setAttribute("aria-hidden", "false");
    document.body.classList.add("no-scroll");
  }

  function closeSheet() {
    sheet.classList.remove("open");
    sheet.setAttribute("aria-hidden", "true");
    document.body.classList.remove("no-scroll");
  }

  openBtn.addEventListener("click", openSheet);
  if (closeBackdrop) closeBackdrop.addEventListener("click", closeSheet);
  if (closeBtn) closeBtn.addEventListener("click", closeSheet);

  // ✅ اقفل الشيت لما تختار ماركة
  sheet.addEventListener("click", (e) => {
    const a = e.target.closest(".brands-sheet__item");
    if (a) closeSheet();
  });

  // ✅ ESC يقفل (لو بتجرب على لابتوب)
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeSheet();
  });
}
