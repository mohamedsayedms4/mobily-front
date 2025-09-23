const apiBase = "http://localhost:8080/api/v1/mobiles/brand";

// استخراج البراند من الرابط
const urlParams = new URLSearchParams(window.location.search);
const brand = urlParams.get("brand") || "SAMSUNG";

// عناصر الصفحة
const brandTitle = document.getElementById("brand-title");
const mobileList = document.getElementById("mobile-list");
const pagination = document.getElementById("pagination");

// عنوان الماركة
brandTitle.textContent = `📋 الماركة: ${brand}`;

// تحميل البيانات
let currentPage = 0;
const pageSize = 6; // عدد العناصر في الصفحة

async function loadMobiles(page = 0) {
  try {
    const response = await fetch(`${apiBase}/${brand}?page=${page}&size=${pageSize}`);
    if (!response.ok) throw new Error("فشل تحميل البيانات");
    const data = await response.json();

    // تنظيف القائمة
    mobileList.innerHTML = "";

    // عرض الموبايلات
    data.content.forEach(mobile => {
      const col = document.createElement("div");
      col.className = "col-md-4";
      col.innerHTML = `
        <div class="card mobile-card shadow-sm">
          <img src="${mobile.image}" class="card-img-top" alt="${mobile.name || ''}">
          <div class="card-body">
            <h5 class="card-title">${mobile.brand} - ${mobile.name || "غير محدد"}</h5>
            <p class="card-text">
              📅 سنة الإصدار: ${mobile.yearOfReleased} <br>
              🏷️ الفئة: ${mobile.category} <br>
              ⚙️ النظام: ${mobile.os.name} ${mobile.os.version}
            </p>
          </div>
        </div>
      `;
      mobileList.appendChild(col);
    });

    // بناء الـ pagination
    pagination.innerHTML = "";

    // زر السابق
    const prev = document.createElement("li");
    prev.className = `page-item ${data.first ? "disabled" : ""}`;
    prev.innerHTML = `<a class="page-link" href="#">السابق</a>`;
    prev.addEventListener("click", (e) => {
      e.preventDefault();
      if (!data.first) loadMobiles(data.number - 1);
    });
    pagination.appendChild(prev);

    // الأرقام
    for (let i = 0; i < data.totalPages; i++) {
      const li = document.createElement("li");
      li.className = `page-item ${i === data.number ? "active" : ""}`;
      li.innerHTML = `<a class="page-link" href="#">${i + 1}</a>`;
      li.addEventListener("click", (e) => {
        e.preventDefault();
        loadMobiles(i);
      });
      pagination.appendChild(li);
    }

    // زر التالي
    const next = document.createElement("li");
    next.className = `page-item ${data.last ? "disabled" : ""}`;
    next.innerHTML = `<a class="page-link" href="#">التالي</a>`;
    next.addEventListener("click", (e) => {
      e.preventDefault();
      if (!data.last) loadMobiles(data.number + 1);
    });
    pagination.appendChild(next);

  } catch (err) {
    mobileList.innerHTML = `<div class="alert alert-danger">${err.message}</div>`;
  }
}

// تحميل أول صفحة
loadMobiles(currentPage);
