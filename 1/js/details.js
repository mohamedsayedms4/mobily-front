const params = new URLSearchParams(window.location.search);
const id = params.get("id");
const lang = params.get("lang") || "ar";

var myHttp = new XMLHttpRequest();
myHttp.open('GET', `http://localhost:8080/api/v1/mobiles/${id}?lang=${lang}`, true);
myHttp.send();

myHttp.addEventListener('readystatechange', function () {
    if (myHttp.readyState === 4) {
        if (myHttp.status === 200) {
            var mobile = JSON.parse(myHttp.response);
            displayDetails(mobile);
        } else {
            document.getElementById('details').innerHTML = `
                <div class="details-card">
                    <div class="header">
                        <h2>خطأ في تحميل البيانات</h2>
                    </div>
                    <div class="spec-section">
                        <p>لم نتمكن من تحميل تفاصيل هذا الموبايل. يرجى المحاولة مرة أخرى لاحقًا.</p>
                        <p>رمز الخطأ: ${myHttp.status}</p>
                    </div>
                </div>
            `;
        }
    }
});

function displayDetails(mobile) {
    let html = `
        <div class="details-card">
            <div class="header">
                <h2>${mobile.brand} - ${mobile.name}</h2>
            </div>

            <div class="images">
                ${mobile.images.map(img => `<img src="${img}" alt="${mobile.name} image">`).join("")}
            </div>

            <div class="spec-section">
                <h3>📖 الوصف</h3>
                <div class="description">
                    <p><strong>مراجعة قصيرة:</strong> ${mobile.shortReview}</p>
                    <p><strong>المواصفات التفصيلية:</strong> ${mobile.detailedSpecs}</p>
                </div>
            </div>

            <div class="spec-section">
                <h3>⚡ المعالج</h3>
                <ul>
                    <li><span class="spec-label">الاسم:</span> <span class="spec-value">${mobile.processor.name}</span></li>
                    <li><span class="spec-label">المصنّع:</span> <span class="spec-value">${mobile.processor.manufacturer}</span></li>
                    <li><span class="spec-label">النواة:</span> <span class="spec-value">${mobile.processor.cores} - ${mobile.processor.clockSpeed}GHz</span></li>
                    <li><span class="spec-label">المعمارية:</span> <span class="spec-value">${mobile.processor.architecture}</span></li>
                    <li><span class="spec-label">GPU:</span> <span class="spec-value">${mobile.processor.gpu}</span></li>
                    <li><span class="spec-label">التقييم:</span> <span class="spec-value">${mobile.processor.rating}/10</span></li>
                </ul>
            </div>

            <div class="spec-section">
                <h3>🖥️ الشاشة</h3>
                <ul>
                    <li><span class="spec-label">المقاس:</span> <span class="spec-value">${mobile.screen.size}"</span></li>
                    <li><span class="spec-label">الدقة:</span> <span class="spec-value">${mobile.screen.resolution}</span></li>
                    <li><span class="spec-label">النوع:</span> <span class="spec-value">${mobile.screen.type}</span></li>
                    <li><span class="spec-label">التحديث:</span> <span class="spec-value">${mobile.screen.refreshRate}Hz</span></li>
                    <li><span class="spec-label">الحماية:</span> <span class="spec-value">${mobile.screen.protection}</span></li>
                    <li><span class="spec-label">التقييم:</span> <span class="spec-value">${mobile.screen.rating}/10</span></li>
                </ul>
            </div>

            <div class="spec-section">
                <h3>🔋 البطارية</h3>
                <ul>
                    <li><span class="spec-label">السعة:</span> <span class="spec-value">${mobile.battery.capacity} mAh</span></li>
                    <li><span class="spec-label">النوع:</span> <span class="spec-value">${mobile.battery.type}</span></li>
                    <li><span class="spec-label">شحن سريع:</span> <span class="spec-value">${mobile.battery.fastCharging ? "✅ نعم" : "❌ لا"}</span></li>
                    <li><span class="spec-label">شحن لاسلكي:</span> <span class="spec-value">${mobile.battery.wirelessCharging ? "✅ نعم" : "❌ لا"}</span></li>
                    <li><span class="spec-label">المصنّع:</span> <span class="spec-value">${mobile.battery.manufacturer}</span></li>
                    <li><span class="spec-label">التقييم:</span> <span class="spec-value">${mobile.battery.rating}/10</span></li>
                </ul>
            </div>

            <div class="spec-section">
                <h3>📱 نظام التشغيل</h3>
                <ul>
                    <li><span class="spec-label">الاسم:</span> <span class="spec-value">${mobile.os.name}</span></li>
                    <li><span class="spec-label">الإصدار:</span> <span class="spec-value">${mobile.os.version}</span></li>
                    <li><span class="spec-label">النوع:</span> <span class="spec-value">${mobile.os.type}</span></li>
                    <li><span class="spec-label">المصنّع:</span> <span class="spec-value">${mobile.os.manufacturer}</span></li>
                    <li><span class="spec-label">التقييم:</span> <span class="spec-value">${mobile.os.rating}/10</span></li>
                </ul>
            </div>

            <div class="spec-section">
                <h3>📸 الكاميرات</h3>
                <div class="camera-section">
                    <div class="camera-card">
                        <h4>📷 الكاميرا الخلفية</h4>
                        <p><strong>${mobile.rearCamera.megapixels} ميجابكسل</strong></p>
                        <p>الفتحة: f/${mobile.rearCamera.aperture}</p>
                        <p>المزايا: ${mobile.rearCamera.features.join(", ")}</p>
                    </div>
                    <div class="camera-card">
                        <h4>🤳 الكاميرا الأمامية</h4>
                        <p><strong>${mobile.frontCamera.megapixels} ميجابكسل</strong></p>
                        <p>الفتحة: f/${mobile.frontCamera.aperture}</p>
                    </div>
                </div>
            </div>

            <div class="spec-section">
                <h3>💽 الذاكرة</h3>
                <ul>
                    <li><span class="spec-label">RAM:</span> <span class="spec-value">${mobile.rams.map(r => `${r.size}GB ${r.type}`).join(", ")}</span></li>
                    <li><span class="spec-label">التخزين:</span> <span class="spec-value">${mobile.storageCapacity.join(", ")}</span></li>
                    <li><span class="spec-label">مواد التصنيع:</span> <span class="spec-value">${mobile.manufacturingMaterial.join(", ")}</span></li>
                </ul>
            </div>

            <div class="spec-section">
                <h3>💵 الأسعار</h3>
                <div class="price-grid">
                    ${mobile.prices.map(p => `
                        <div class="price-card">
                            <h4>${p.country}</h4>
                            <p><strong>${p.amount} ${p.currency}</strong></p>
                            <p>${p.version}</p>
                        </div>
                    `).join("")}
                </div>
            </div>

            <div class="spec-section">
                <h3>🛒 روابط الشراء</h3>
                <div class="links-grid">
                    ${mobile.linksForBuy.map(link => `
                        <a href="${link}" target="_blank" class="buy-link">
                            <i class="fa fa-shopping-cart"></i> شراء من هنا
                        </a>
                    `).join("")}
                </div>
            </div>
        </div>
    `;

    document.getElementById('details').innerHTML = html;
}