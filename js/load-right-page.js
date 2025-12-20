async function loadLatestMobiles() {
    try {
        const response = await fetch('https://api.mobily.cloud/api/v1/mobiles/latest?page=0&size=5');
        const data = await response.json();

        const phonesContainer = document.getElementById('sidebarPhones');
        phonesContainer.innerHTML = '';

        data.content.forEach(mobile => {
            const phoneDiv = document.createElement('div');
            phoneDiv.className = 'sidebar-phone';
            phoneDiv.innerHTML = `
                <div class="sidebar-phone-img">
                    <img src="${mobile.image}" alt="${mobile.name}" style="width: 50px; height: 50px; object-fit: cover;">
                </div>
                <div class="sidebar-phone-info">
                    <div class="sidebar-phone-name">${mobile.brand} ${mobile.name}</div>
                    <div class="sidebar-phone-desc">${mobile.category} - ${mobile.yearOfReleased}</div>
                </div>
            `;
            
            // حدث الضغط للهاتف
            phoneDiv.addEventListener('click', () => {
                window.location.href = `details.html?id=${mobile.id}&lang=ar`; // رابط الصفحة المطلوبة
            });

            phonesContainer.appendChild(phoneDiv);
        });
    } catch (error) {
        console.error('Error fetching latest mobiles:', error);
    }
}

async function loadLatestArticles() {
    try {
        const response = await fetch('https://api.mobily.cloud/api/v1/articles');
        const data = await response.json();

        const newsContainer = document.getElementById('newsSection');
        newsContainer.innerHTML = '<h3>أحدث المقالات</h3>';

        data.content.forEach(article => {
            const newsItem = document.createElement('div');
            newsItem.className = 'news-item';
            
            // إنشاء العنصر مع صورة البانر كخلفية
           newsItem.innerHTML = `
    <div class="news-content">
        <h4 style="color: white; text-shadow: 2px 2px 4px rgba(0,0,0,0.8); font-weight: bold; position: relative; z-index: 2;">
            ${article.title}
        </h4>
        <!-- <p style="color: white; text-shadow: 1px 1px 2px rgba(0,0,0,0.8); position: relative; z-index: 2;">
            ${article.description.slice(0, 20)}...
        </p> -->
    </div>
`;

            // إضافة صورة البانر كخلفية مع تدرج للنص
            if (article.bannerUrl) {
                newsItem.style.backgroundImage = `linear-gradient(rgba(0,0,0,0.4), rgba(0,0,0,0.6)), url('${article.bannerUrl}')`;
                newsItem.style.backgroundSize = 'cover';
                newsItem.style.backgroundPosition = 'center';
                newsItem.style.backgroundRepeat = 'no-repeat';
                newsItem.style.minHeight = '100px';
                newsItem.style.position = 'relative';
                newsItem.style.borderRadius = '8px';
            } else {
                // في حالة عدم وجود صورة، استخدم الستايل الافتراضي
                newsItem.querySelector('h4').style.color = '#333';
                newsItem.querySelector('h4').style.textShadow = 'none';
                newsItem.querySelector('p').style.color = '#666';
                newsItem.querySelector('p').style.textShadow = 'none';
            }

            // حدث الضغط للمقال
            newsItem.addEventListener('click', () => {
                window.location.href = `news.html?id=${article.id}`; // رابط المقال
            });

            newsContainer.appendChild(newsItem);
        });
    } catch (error) {
        console.error('Error fetching articles:', error);
        const newsContainer = document.getElementById('newsSection');
        newsContainer.innerHTML += '<p>حدث خطأ أثناء تحميل المقالات</p>';
    }
}

window.addEventListener('DOMContentLoaded', () => {
    loadLatestMobiles();
    loadLatestArticles();
});