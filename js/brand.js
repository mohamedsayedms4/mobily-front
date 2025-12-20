const apiBase = "https://api.mobily.cloud/api/v1/mobiles/brand";

// استخراج البراند من الرابط
const urlParams = new URLSearchParams(window.location.search);
const brand = (urlParams.get("brand") || "SAMSUNG").toUpperCase();

// عناصر الصفحة
const brandTitle = document.getElementById("brand-title");
const mobileList = document.getElementById("mobile-list");
const pagination = document.getElementById("pagination");

// عنوان الماركة
brandTitle.textContent = `📋 الماركة: ${brand}`;

// Pagination
let currentPage = 0;
const pageSize = 12; // زي الهوم

// rating enum mapping
const ratingMap = {
  ONE_STAR: 1,
  TWO_STARS: 2,
  THREE_STARS: 3,
  FOUR_STARS: 4,
  FIVE_STARS: 5,
};

function starsFromEnum(enumVal) {
  const n = ratingMap[enumVal] ?? 0;
  return "★".repeat(n) + "☆".repeat(5 - n);
}

function placeholderImg() {
  return "https://via.placeholder.com/400x400?text=No+Image";
}

async function loadMobiles(page = 0) {
  try {
    const response = await fetch(
      `${apiBase}/${encodeURIComponent(brand)}?page=${page}&size=${pageSize}`
    );
    if (!response.ok) throw new Error("فشل تحميل البيانات");

    const data = await response.json();

    // تنظيف القائمة
    mobileList.innerHTML = "";

    const items = Array.isArray(data?.content) ? data.content : [];

    if (!items.length) {
      mobileList.innerHTML = `<div class="loading">لا توجد موبايلات لهذه الماركة حالياً.</div>`;
      pagination.innerHTML = "";
      return;
    }

    // ✅ عرض الموبايلات بنفس كارت الهوم + اعتماد MobileListDto
    items.forEach((mobile) => {
      const img = mobile?.mainImage || "";
      const name = mobile?.name || "غير محدد";
      const b = mobile?.brand || brand;
      const stars = starsFromEnum(mobile?.rating);

      const card = document.createElement("div");
      card.className = "product-card";
      card.innerHTML = `
        <div class="product-image">
          <img
            src="${img || placeholderImg()}"
            alt="${b} ${name}"
            onerror="this.onerror=null;this.src='${placeholderImg()}';"
          />
        </div>
        <div class="product-category">سعر و ماركة الموبايل</div>
        <div class="product-name">${b} ${name}</div>
        <div class="product-rating">${stars}</div>
      `;

      // فتح التفاصيل
      card.addEventListener("click", () => {
        window.location.href = `details.html?id=${mobile.id}&lang=ar`;
      });

      mobileList.appendChild(card);
    });

    // بناء الـ pagination
    buildPagination(data);

  } catch (err) {
    mobileList.innerHTML = `<div class="loading" style="color:#b42318">${err.message}</div>`;
    pagination.innerHTML = "";
  }
}

function buildPagination(data) {
  pagination.innerHTML = "";

  const totalPages = Number(data?.totalPages ?? 0);
  if (totalPages <= 1) return;

  const current = Number(data?.number ?? 0);
  const isFirst = Boolean(data?.first);
  const isLast = Boolean(data?.last);

  // السابق
  const prev = document.createElement("li");
  prev.className = `page-item ${isFirst ? "disabled" : ""}`;
  prev.innerHTML = `<a href="#">السابق</a>`;
  prev.addEventListener("click", (e) => {
    e.preventDefault();
    if (!isFirst) loadMobiles(current - 1);
  });
  pagination.appendChild(prev);

  // أرقام محدودة للموبايل
  const maxVisible = 5;
  let start = Math.max(0, current - Math.floor(maxVisible / 2));
  let end = Math.min(totalPages, start + maxVisible);
  if (end - start < maxVisible) start = Math.max(0, end - maxVisible);

  for (let i = start; i < end; i++) {
    const li = document.createElement("li");
    li.className = `page-item ${i === current ? "active" : ""}`;
    li.innerHTML = `<a href="#">${i + 1}</a>`;
    li.addEventListener("click", (e) => {
      e.preventDefault();
      loadMobiles(i);
    });
    pagination.appendChild(li);
  }

  // التالي
  const next = document.createElement("li");
  next.className = `page-item ${isLast ? "disabled" : ""}`;
  next.innerHTML = `<a href="#">التالي</a>`;
  next.addEventListener("click", (e) => {
    e.preventDefault();
    if (!isLast) loadMobiles(current + 1);
  });
  pagination.appendChild(next);
}

// تحميل أول صفحة
document.addEventListener("DOMContentLoaded", () => {
  loadMobiles(currentPage);
});
