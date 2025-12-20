// details.js
const params = new URLSearchParams(window.location.search);
const id = params.get("id");
const lang = (params.get("lang") || "ar").toLowerCase();
const isAr = lang === "ar";

const detailsEl = document.getElementById("details");

if (!id) {
  detailsEl.innerHTML = `
    <div class="details-card">
      <div class="details-head">
        <div>
          <h2 class="details-title">خطأ</h2>
          <p class="details-sub">لم يتم العثور على ID للموبايل في الرابط.</p>
        </div>
      </div>
    </div>
  `;
} else {
  fetchMobile();
}

function fetchMobile() {
  detailsEl.innerHTML = `
    <div class="loading">
      جاري تحميل تفاصيل الموبايل...
      <div class="shimmer"></div>
    </div>
  `;

  // ملاحظة: endpoint ثابت عندك
  const url = `https://api.mobily.cloud/api/v1/mobiles/${encodeURIComponent(id)}?lang=${encodeURIComponent(lang)}`;

  const myHttp = new XMLHttpRequest();
  myHttp.open("GET", url, true);
  myHttp.send();

  myHttp.addEventListener("readystatechange", function () {
    if (myHttp.readyState !== 4) return;

    if (myHttp.status === 200) {
      const mobile = JSON.parse(myHttp.responseText);
      renderDetails(mobile);
      setupRevealOnScroll();
      setupLightbox();
      setupGallery();
    } else {
      detailsEl.innerHTML = `
        <div class="details-card">
          <div class="details-head">
            <div>
              <h2 class="details-title">خطأ في تحميل البيانات</h2>
              <p class="details-sub">لم نتمكن من تحميل تفاصيل هذا الموبايل. حاول مرة أخرى.</p>
            </div>
            <div class="badges">
              <span class="badge-pill">HTTP: ${myHttp.status}</span>
            </div>
          </div>
          <div class="spec-section in-view">
            <p style="margin:0;font-weight:800;color:rgba(30,58,95,.85)">
              قد يكون هناك مشكلة في السيرفر أو الـ CORS أو الـ ID غير صحيح.
            </p>
          </div>
        </div>
      `;
    }
  });
}

/* ---------------- Helpers ---------------- */

function get(obj, path, fallback = "") {
  try {
    return path.split(".").reduce((acc, key) => (acc && acc[key] !== undefined ? acc[key] : undefined), obj) ?? fallback;
  } catch {
    return fallback;
  }
}

function normalizeArray(v) {
  if (!v) return [];
  if (Array.isArray(v)) return v.filter(Boolean);
  if (typeof v === "string") {
    const split = v.includes(",") ? v.split(",").map(s => s.trim()).filter(Boolean) : [v];
    return split;
  }
  return [];
}

function pickText(m, arPath, enPath, neutralPath) {
  if (isAr) return get(m, arPath, get(m, neutralPath, ""));
  return get(m, enPath, get(m, neutralPath, ""));
}

function kvItem(label, value) {
  if (!value) return "";
  return `
    <div class="kv-item">
      <div class="kv-label">${label}</div>
      <div class="kv-value">${value}</div>
    </div>
  `;
}

function chips(title, arr) {
  const items = normalizeArray(arr);
  if (!items.length) return "";
  return `
    <div class="kv-item" style="justify-content:flex-start;gap:1rem">
      <div class="kv-label">${title}</div>
      <div class="chips">${items.map(x => `<span class="chip">${escapeHtml(x)}</span>`).join("")}</div>
    </div>
  `;
}

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

/* ---------------- Render ---------------- */

function renderDetails(mobile) {
  const brand = get(mobile, "brand", "");
  const brandAr = get(mobile, "brandAr", "");
  const name = get(mobile, "name", "");
  const category = get(mobile, "category", "");
  const rating = get(mobile, "rating", "");
  const year = get(mobile, "yearOfReleased", "");

  // صور
  const images = normalizeArray(get(mobile, "images", []));
  const mainImage = get(mobile, "mainImage", "") || images[0] || "";

  // وصف
  const shortReview = pickText(mobile, "shortReviewAr", "shortReviewEn", "shortReview");
  const detailedSpecs = pickText(mobile, "detailedSpecsAr", "detailedSpecsEn", "detailedSpecs");
  const detailedSpecsList = normalizeArray(detailedSpecs);

  // Processor
  const pName = pickText(mobile, "processor.nameAr", "processor.nameEn", "processor.name");
  const pManufacturer = pickText(mobile, "processor.manufacturerAr", "processor.manufacturerEn", "processor.manufacturer");
  const pCores = get(mobile, "processor.cores", "");
  const pClock = get(mobile, "processor.clockSpeed", "");
  const pArch = get(mobile, "processor.architecture", "");
  const pGpu = get(mobile, "processor.gpu", "");
  const pRating = get(mobile, "processor.rating", "");

  // Screen
  const sSize = get(mobile, "screen.size", "");
  const sRes = pickText(mobile, "screen.resolutionAr", "screen.resolutionEn", "screen.resolution");
  const sType = get(mobile, "screen.type", "");
  const sHz = get(mobile, "screen.refreshRate", "");
  const sProt = get(mobile, "screen.protection", "");
  const sRating = get(mobile, "screen.rating", "");

  // Battery (داعم للنسختين)
  const bCap = get(mobile, "battery.capacityMah", get(mobile, "battery.capacity", ""));
  const bType = get(mobile, "battery.type", "");
  const wiredW = get(mobile, "battery.wiredCharging.powerWatts", "");
  const wirelessW = get(mobile, "battery.wirelessCharging.powerWatts", "");
  const reverseW = get(mobile, "battery.reverseCharging.powerWatts", "");

  // OS
  const osName = pickText(mobile, "os.nameAr", "os.nameEn", "os.name");
  const osVersion = pickText(mobile, "os.versionAr", "os.versionEn", "os.version");
  const osUi = pickText(mobile, "os.uiNameAr", "os.uiNameEn", "os.uiName");
  const osUiVer = get(mobile, "os.uiVersion", "");
  const osType = get(mobile, "os.type", "");
  const osRating = get(mobile, "os.rating", "");

  // Cameras
  const rearMp = get(mobile, "rearCamera.megapixels", "");
  const rearAperture = get(mobile, "rearCamera.aperture", "");
  const rearFeatures = normalizeArray(get(mobile, "rearCamera.features", []));
  const rearVideo = normalizeArray(get(mobile, "rearCamera.videoFeatures", []));
  const rearRating = get(mobile, "rearCamera.rating", "");

  const frontMp = get(mobile, "frontCamera.megapixels", "");
  const frontAperture = get(mobile, "frontCamera.aperture", "");
  const frontFeatures = normalizeArray(get(mobile, "frontCamera.features", []));
  const frontRating = get(mobile, "frontCamera.rating", "");

  // Memory
  const rams = normalizeArray(get(mobile, "rams", [])).map(r => {
    const size = get(r, "size", "");
    const type = get(r, "type", "");
    return `${size}GB ${type}`.trim();
  });
  const storage = normalizeArray(get(mobile, "storageCapacity", []));
  const material = normalizeArray(get(mobile, "manufacturingMaterial", []));

  // Prices
  const prices = normalizeArray(get(mobile, "prices", []));
  // Links
  const links = normalizeArray(get(mobile, "linksForBuy", []));

  // Title (Arabic brand if exists)
  const brandDisplay = isAr ? (brandAr || brand) : brand;

  const badgesHtml = [
    category ? `<span class="badge-pill"><i class="fa fa-tags"></i> ${escapeHtml(category)}</span>` : "",
    rating ? `<span class="badge-pill"><i class="fa fa-star"></i> ${escapeHtml(rating)}</span>` : "",
    year ? `<span class="badge-pill"><i class="fa fa-calendar"></i> ${escapeHtml(year)}</span>` : ""
  ].join("");

  const thumbsHtml = (images.length ? images : (mainImage ? [mainImage] : [])).slice(0, 12).map((img, idx) => `
    <div class="thumb ${idx === 0 ? "is-active" : ""}" data-src="${escapeHtml(img)}" title="صورة ${idx + 1}">
      <img src="${escapeHtml(img)}" alt="${escapeHtml(name)}">
    </div>
  `).join("");

  const summaryText = shortReview || (detailedSpecsList[0] || "");
  const detailsListHtml = detailedSpecsList.length
    ? `<div class="chips">${detailedSpecsList.map(x => `<span class="chip">${escapeHtml(x)}</span>`).join("")}</div>`
    : `<p style="margin:0;font-weight:800;color:rgba(30,58,95,.85)">لا توجد ماركة الموبايل تفصيلية متاحة.</p>`;

  detailsEl.innerHTML = `
    <div class="details-card">
      <div class="details-head">
        <div>
          <h2 class="details-title">${escapeHtml(brandDisplay)} - ${escapeHtml(name)}</h2>
          <p class="details-sub">عرض شامل للماركة الموبايل والأسعار وروابط الشراء.</p>
        </div>
        <div class="badges">${badgesHtml}</div>
      </div>

      <div class="hero">
        <div class="gallery">
          <div class="gallery-main" id="galleryMain" title="اضغط للتكبير">
            ${mainImage ? `<img src="${escapeHtml(mainImage)}" alt="${escapeHtml(name)}">` : `<img src="" alt="">`}
          </div>
          <div class="thumbs" id="thumbs">
            ${thumbsHtml}
          </div>
        </div>

        <div class="summary">
          <h3>ملخص سريع</h3>
          <p>${escapeHtml(summaryText || "لا يوجد ملخص متاح حالياً.")}</p>
        </div>
      </div>

      <section class="spec-section" data-reveal>
        <h3><i class="fa fa-info-circle"></i> الوصف والماركة الموبايل</h3>
        ${detailsListHtml}
      </section>

      <section class="spec-section" data-reveal>
        <h3><i class="fa fa-bolt"></i> المعالج</h3>
        <div class="kv">
          ${kvItem("الاسم", escapeHtml(pName))}
          ${kvItem("المصنّع", escapeHtml(pManufacturer))}
          ${kvItem("الأنوية", pCores ? escapeHtml(String(pCores)) : "")}
          ${kvItem("السرعة", pClock ? escapeHtml(`${pClock} GHz`) : "")}
          ${kvItem("المعمارية", escapeHtml(pArch))}
          ${kvItem("GPU", escapeHtml(pGpu))}
          ${kvItem("التقييم", pRating ? escapeHtml(String(pRating)) : "")}
        </div>
      </section>

      <section class="spec-section" data-reveal>
        <h3><i class="fa fa-desktop"></i> الشاشة</h3>
        <div class="kv">
          ${kvItem("المقاس", sSize ? escapeHtml(`${sSize}"`) : "")}
          ${kvItem("الدقة", escapeHtml(sRes))}
          ${kvItem("النوع", escapeHtml(sType))}
          ${kvItem("معدل التحديث", sHz ? escapeHtml(`${sHz} Hz`) : "")}
          ${kvItem("الحماية", escapeHtml(sProt))}
          ${kvItem("التقييم", sRating ? escapeHtml(String(sRating)) : "")}
        </div>
      </section>

      <section class="spec-section" data-reveal>
        <h3><i class="fa fa-battery-full"></i> البطارية والشحن</h3>
        <div class="kv">
          ${kvItem("السعة", bCap ? escapeHtml(`${bCap} mAh`) : "")}
          ${kvItem("النوع", escapeHtml(bType))}
          ${kvItem("شحن سلكي", wiredW ? escapeHtml(`${wiredW}W`) : "")}
          ${kvItem("شحن لاسلكي", wirelessW ? escapeHtml(`${wirelessW}W`) : "")}
          ${kvItem("شحن عكسي", reverseW ? escapeHtml(`${reverseW}W`) : "")}
        </div>
      </section>

      <section class="spec-section" data-reveal>
        <h3><i class="fa fa-android"></i> نظام التشغيل</h3>
        <div class="kv">
          ${kvItem("الاسم", escapeHtml(osName))}
          ${kvItem("الإصدار", escapeHtml(osVersion))}
          ${kvItem("الواجهة", escapeHtml(osUi))}
          ${kvItem("إصدار الواجهة", osUiVer ? escapeHtml(String(osUiVer)) : "")}
          ${kvItem("النوع", escapeHtml(osType))}
          ${kvItem("التقييم", osRating ? escapeHtml(String(osRating)) : "")}
        </div>
      </section>

      <section class="spec-section" data-reveal>
        <h3><i class="fa fa-camera"></i> الكاميرات</h3>
        <div class="camera-grid">
          <div class="camera-card">
            <h4>📷 الكاميرا الخلفية</h4>
            <div class="kv">
              ${kvItem("الميجابكسل", rearMp ? escapeHtml(`${rearMp} MP`) : "")}
              ${kvItem("فتحة العدسة", rearAperture ? escapeHtml(`f/${rearAperture}`) : "")}
              ${kvItem("التقييم", rearRating ? escapeHtml(String(rearRating)) : "")}
            </div>
            ${rearFeatures.length ? `<div style="margin-top:.75rem">${chips("المزايا", rearFeatures)}</div>` : ""}
            ${rearVideo.length ? `<div style="margin-top:.5rem">${chips("الفيديو", rearVideo)}</div>` : ""}
          </div>

          <div class="camera-card">
            <h4>🤳 الكاميرا الأمامية</h4>
            <div class="kv">
              ${kvItem("الميجابكسل", frontMp ? escapeHtml(`${frontMp} MP`) : "")}
              ${kvItem("فتحة العدسة", frontAperture ? escapeHtml(`f/${frontAperture}`) : "")}
              ${kvItem("التقييم", frontRating ? escapeHtml(String(frontRating)) : "")}
            </div>
            ${frontFeatures.length ? `<div style="margin-top:.75rem">${chips("المزايا", frontFeatures)}</div>` : ""}
          </div>
        </div>
      </section>

      <section class="spec-section" data-reveal>
        <h3><i class="fa fa-hdd-o"></i> الذاكرة والتخزين</h3>
        <div class="kv">
          ${chips("RAM", rams)}
          ${chips("التخزين", storage)}
          ${chips("مواد التصنيع", material)}
        </div>
      </section>

      <section class="spec-section" data-reveal>
        <h3><i class="fa fa-money"></i> الأسعار</h3>
        ${
          prices.length
            ? `<div class="price-grid">
                ${prices.map(p => {
                  const country = pickText(p, "countryAr", "countryEn", "country");
                  const amount = get(p, "amount", "");
                  const currency = get(p, "currency", "");
                  const version = get(p, "storageCapacity", get(p, "version", ""));
                  return `
                    <div class="price-card">
                      <h4>${escapeHtml(country || "سعر")}</h4>
                      <div class="price-amount">${escapeHtml(`${amount} ${currency}`.trim())}</div>
                      ${version ? `<p class="price-note">${escapeHtml(String(version))}</p>` : `<p class="price-note">—</p>`}
                    </div>
                  `;
                }).join("")}
              </div>`
            : `<p style="margin:0;font-weight:800;color:rgba(30,58,95,.85)">لا توجد أسعار متاحة حالياً.</p>`
        }
      </section>

      <section class="spec-section" data-reveal>
        <h3><i class="fa fa-shopping-cart"></i> روابط الشراء</h3>
        ${
          links.length
            ? `<div class="links-grid">
                ${links.map(link => `
                  <a href="${escapeHtml(link)}" target="_blank" rel="noopener" class="buy-link">
                    <i class="fa fa-shopping-cart"></i> شراء من هنا
                  </a>
                `).join("")}
              </div>`
            : `<p style="margin:0;font-weight:800;color:rgba(30,58,95,.85)">لا توجد روابط شراء مضافة.</p>`
        }
      </section>
    </div>

    <div class="lightbox" id="lightbox">
      <button class="close" id="lightboxClose" aria-label="Close">×</button>
      <img id="lightboxImg" alt="preview">
    </div>
  `;
}

/* ---------------- Animations / UX ---------------- */

function setupRevealOnScroll(){
  const els = document.querySelectorAll("[data-reveal]");
  const io = new IntersectionObserver((entries)=>{
    entries.forEach(e=>{
      if(e.isIntersecting) e.target.classList.add("in-view");
    });
  }, { threshold: 0.12 });
  els.forEach(el => io.observe(el));
}

function setupGallery(){
  const thumbs = document.getElementById("thumbs");
  const main = document.querySelector("#galleryMain img");
  if (!thumbs || !main) return;

  thumbs.addEventListener("click", (e)=>{
    const t = e.target.closest(".thumb");
    if(!t) return;

    const src = t.getAttribute("data-src");
    if(!src) return;

    main.src = src;

    thumbs.querySelectorAll(".thumb").forEach(x => x.classList.remove("is-active"));
    t.classList.add("is-active");
  });
}

function setupLightbox(){
  const lb = document.getElementById("lightbox");
  const lbImg = document.getElementById("lightboxImg");
  const closeBtn = document.getElementById("lightboxClose");
  const main = document.querySelector("#galleryMain img");
  if(!lb || !lbImg || !closeBtn || !main) return;

  function open(src){
    if(!src) return;
    lbImg.src = src;
    lb.classList.add("is-open");
  }
  function close(){
    lb.classList.remove("is-open");
    lbImg.src = "";
  }

  document.getElementById("galleryMain")?.addEventListener("click", ()=> open(main.src));
  closeBtn.addEventListener("click", close);
  lb.addEventListener("click", (e)=> { if(e.target === lb) close(); });
  document.addEventListener("keydown", (e)=> { if(e.key === "Escape") close(); });
}
