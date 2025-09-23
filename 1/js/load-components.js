// ملف js/load-components.js
document.addEventListener('DOMContentLoaded', function() {
    // تحميل الهيدر
    fetch('components/header.html')
        .then(response => response.text())
        .then(data => {
            document.getElementById('header-container').innerHTML = data;
            // إعادة تهيئة dropdowns بعد تحميل الهيدر
            var dropdownElementList = [].slice.call(document.querySelectorAll('.dropdown-toggle'))
            var dropdownList = dropdownElementList.map(function (dropdownToggleEl) {
                return new bootstrap.Dropdown(dropdownToggleEl)
            });
            
            // إضافة وظيفة البحث
            initializeSearch();
        })
        .catch(error => console.error('Error loading header:', error));
    
    // متغيرات للبحث
    let searchTimeout;
    let searchDropdown;
    
    // وظيفة البحث
    function initializeSearch() {
        const searchBtn = document.querySelector('.search-btn');
        const searchInput = document.querySelector('.search-input');
        const searchBox = document.querySelector('.search-box');
        
        if (searchBtn && searchInput && searchBox) {
            // إنشاء عنصر القائمة المنسدلة للبحث
            searchDropdown = document.createElement('div');
            searchDropdown.className = 'search-dropdown';
            searchBox.appendChild(searchDropdown);
            
            // إضافة مستمع الأحداث للبحث أثناء الكتابة
            searchInput.addEventListener('input', function(e) {
                const searchTerm = e.target.value.trim();
                
                // إلغاء البحث السابق
                clearTimeout(searchTimeout);
                
                if (searchTerm.length >= 2) {
                    // إضافة تأخير للبحث لتجنب كثرة الطلبات
                    searchTimeout = setTimeout(() => {
                        performLiveSearch(searchTerm);
                    }, 300);
                } else {
                    hideSearchDropdown();
                }
            });
            
            // إضافة مستمع للنقر خارج البحث لإخفاء القائمة
            document.addEventListener('click', function(e) {
                if (!searchBox.contains(e.target)) {
                    hideSearchDropdown();
                }
            });
            
            // البحث عند النقر على زر البحث أو Enter
            searchBtn.addEventListener('click', performFullSearch);
            searchInput.addEventListener('keypress', function(e) {
                if (e.key === 'Enter') {
                    performFullSearch();
                }
            });
            
            // منع إخفاء القائمة عند النقر عليها
            searchDropdown.addEventListener('click', function(e) {
                e.stopPropagation();
            });
        }
    }
    
    // البحث المباشر أثناء الكتابة
    async function performLiveSearch(searchTerm) {
        try {
            showSearchLoading();
            
            const response = await fetch(`http://localhost:8080/api/v1/mobiles/search?keyword=${encodeURIComponent(searchTerm)}`);
            
            if (!response.ok) {
                throw new Error('Network response was not ok');
            }
            
            const results = await response.json();
            displaySearchResults(results);
            
        } catch (error) {
            console.error('Search error:', error);
            showSearchError();
        }
    }
    
    // عرض نتائج البحث
    function displaySearchResults(results) {
        if (!results || results.length === 0) {
            showNoResults();
            return;
        }
        
        let html = '';
        results.forEach(mobile => {
            html += `
                <a href="details.html?id=${mobile.id}" class="search-result-item">
                    <img src="${mobile.image || '/1/images/default-phone.png'}" 
                         alt="${mobile.name}" 
                         class="search-result-image"
                         onerror="this.src='/1/images/default-phone.png'">
                    <span class="search-result-name">${mobile.name}</span>
                </a>
            `;
        });
        
        searchDropdown.innerHTML = html;
        showSearchDropdown();
    }
    
    // عرض حالة التحميل
    function showSearchLoading() {
        searchDropdown.innerHTML = '<div class="search-loading">جاري البحث...</div>';
        showSearchDropdown();
    }
    
    // عرض رسالة عدم وجود نتائج
    function showNoResults() {
        searchDropdown.innerHTML = '<div class="search-no-results">لم يتم العثور على نتائج</div>';
        showSearchDropdown();
    }
    
    // عرض رسالة خطأ
    function showSearchError() {
        searchDropdown.innerHTML = '<div class="search-error">حدث خطأ في البحث، يرجى المحاولة مرة أخرى</div>';
        showSearchDropdown();
    }
    
    // إظهار القائمة المنسدلة
    function showSearchDropdown() {
        if (searchDropdown) {
            searchDropdown.classList.add('show');
        }
    }
    
    // إخفاء القائمة المنسدلة
    function hideSearchDropdown() {
        if (searchDropdown) {
            searchDropdown.classList.remove('show');
        }
    }
    
    // البحث الكامل (عند النقر على زر البحث أو Enter)
    function performFullSearch() {
        const searchTerm = document.querySelector('.search-input').value.trim();
        if (searchTerm) {
            // حفظ مصطلح البحث في localStorage للوصول إليه في صفحة النتائج
            localStorage.setItem('searchTerm', searchTerm);
            // الانتقال إلى صفحة نتائج البحث
            window.location.href = 'search-results.html';
        }
    }
});