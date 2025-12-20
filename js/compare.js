// متغيرات لتخزين الهواتف المحددة
let selectedPhone1 = null;
let selectedPhone2 = null;

// إعداد أحداث البحث
document.getElementById('phone1').addEventListener('input', function() {
    searchPhones(this.value, 'results1');
});

document.getElementById('phone2').addEventListener('input', function() {
    searchPhones(this.value, 'results2');
});

// إخفاء نتائج البحث عند النقر خارجها
document.addEventListener('click', function(e) {
    if (!e.target.closest('.phone-search')) {
        hideAllResults();
    }
});

// أحداث إزالة الهاتف المحدد
document.querySelectorAll('.remove-selection').forEach(button => {
    button.addEventListener('click', function() {
        const target = this.getAttribute('data-target');
        clearSelection(target);
    });
});

// إرسال النموذج للمقارنة
document.getElementById('compareForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    if (!selectedPhone1 || !selectedPhone2) {
        alert('يرجى اختيار هاتفين للمقارنة');
        return;
    }
    
    if (selectedPhone1.id === selectedPhone2.id) {
        alert('يرجى اختيار هاتفين مختلفين للمقارنة');
        return;
    }
    
    comparePhones(selectedPhone1.id, selectedPhone2.id);
});

// وظيفة البحث عن الهواتف باستخدام API الحقيقي
function searchPhones(query, resultsContainerId) {
    const resultsContainer = document.getElementById(resultsContainerId);
    
    if (query.length < 2) {
        resultsContainer.style.display = 'none';
        return;
    }
    
    // استدعاء API البحث الحقيقي
    fetch(`https://api.mobily.cloud/api/v1/mobiles/search?keyword=${encodeURIComponent(query)}`)
      .then(response => {
          if (!response.ok) {
              throw new Error('Network response was not ok');
          }
          return response.json();
      })
      .then(data => {
          displaySearchResults(data, resultsContainerId);
      })
      .catch(error => {
          console.error('Error fetching search results:', error);
          // عرض رسالة خطأ للمستخدم
          resultsContainer.innerHTML = '<div class="search-result-item">خطأ في جلب النتائج</div>';
          resultsContainer.style.display = 'block';
      });
}

// عرض نتائج البحث
function displaySearchResults(phones, containerId) {
    const container = document.getElementById(containerId);
    container.innerHTML = '';
    
    if (!phones || phones.length === 0) {
        container.innerHTML = '<div class="search-result-item">لا توجد نتائج</div>';
        container.style.display = 'block';
        return;
    }
    
    phones.forEach(phone => {
        const item = document.createElement('div');
        item.className = 'search-result-item';
        item.innerHTML = `
            <img src="${phone.image}" alt="${phone.name}" onerror="this.src='https://via.placeholder.com/40x40?text=No+Image'">
            <div class="search-result-info">
                <div class="search-result-name">${phone.name}</div>
                <div class="search-result-brand">${phone.brand} - ${phone.yearOfReleased}</div>
            </div>
        `;
        
        item.addEventListener('click', function() {
            selectPhone(phone, containerId.replace('results', ''));
        });
        
        container.appendChild(item);
    });
    
    container.style.display = 'block';
}

// إخفاء جميع نتائج البحث
function hideAllResults() {
    document.querySelectorAll('.search-results').forEach(container => {
        container.style.display = 'none';
    });
}

// تحديد هاتف من نتائج البحث
function selectPhone(phone, target) {
    const selectedContainer = document.getElementById(`selected${target}`);
    const input = document.getElementById(`phone${target}`);
    
    // تحديث واجهة الهاتف المحدد
    document.getElementById(`selectedImg${target}`).src = phone.image;
    document.getElementById(`selectedName${target}`).textContent = phone.name;
    document.getElementById(`selectedBrand${target}`).textContent = `${phone.brand} - ${phone.yearOfReleased}`;
    selectedContainer.style.display = 'flex';
    
    // إخفاء حقل البحث وإظهار الهاتف المحدد
    input.style.display = 'none';
    
    // تخزين الهاتف المحدد
    if (target === '1') {
        selectedPhone1 = phone;
    } else {
        selectedPhone2 = phone;
    }
    
    // إخفاء نتائج البحث
    hideAllResults();
    
    // تفعيل زر المقارنة إذا تم اختيار هاتفين
    updateCompareButton();
}

// مسح الهاتف المحدد
function clearSelection(target) {
    const selectedContainer = document.getElementById(`selected${target}`);
    const input = document.getElementById(`phone${target}`);
    
    selectedContainer.style.display = 'none';
    input.style.display = 'block';
    input.value = '';
    
    if (target === '1') {
        selectedPhone1 = null;
    } else {
        selectedPhone2 = null;
    }
    
    // تحديث حالة زر المقارنة
    updateCompareButton();
}

// تحديث حالة زر المقارنة
function updateCompareButton() {
    const compareBtn = document.getElementById('compareBtn');
    compareBtn.disabled = !(selectedPhone1 && selectedPhone2);
}

// مقارنة الهواتف باستخدام API الحقيقي فقط
function comparePhones(id1, id2) {
    // إظهار مؤشر التحميل
    document.getElementById('loading').style.display = 'block';
    document.getElementById('comparisonResult').style.display = 'none';
    
    // استدعاء API المقارنة الحقيقي
    fetch(`https://api.mobily.cloud/api/v1/mobiles/compare?id1=${id1}&id2=${id2}`)
      .then(response => {
          if (!response.ok) {
              throw new Error(`HTTP error! status: ${response.status}`);
          }
          return response.json();
      })
      .then(data => {
          document.getElementById('loading').style.display = 'none';
          displayComparisonResult(data);
      })
      .catch(error => {
          console.error('Error fetching comparison data:', error);
          document.getElementById('loading').style.display = 'none';
          alert('حدث خطأ أثناء جلب بيانات المقارنة. يرجى المحاولة مرة أخرى.');
      });
}

// عرض نتائج المقارنة
function displayComparisonResult(phones) {
    const phonesContainer = document.getElementById('phonesContainer');
    const comparisonTable = document.getElementById('comparisonTable');
    
    // التحقق من وجود بيانات
    if (!phones || phones.length === 0) {
        alert('لا توجد بيانات للمقارنة');
        return;
    }
    
    // إظهار قسم النتائج
    document.getElementById('comparisonResult').style.display = 'block';
    
    // تفريغ المحتوى القديم
    phonesContainer.innerHTML = '';
    comparisonTable.innerHTML = '';
    
    // عرض بطاقات الهواتف
    phones.forEach(phone => {
        const phoneCard = document.createElement('div');
        phoneCard.className = 'phone-card';
        
        // إنشاء النجوم للتقييم
        const ratingStars = createRatingStars(phone.rating);
        
        phoneCard.innerHTML = `
            <div class="phone-header">
                <div class="phone-basic-info">
                    <img src="${phone.images ? phone.images[0] : phone.image || 'https://via.placeholder.com/80x80?text=No+Image'}" 
                         alt="${phone.name}" class="phone-image" 
                         onerror="this.src='https://via.placeholder.com/80x80?text=No+Image'">
                    <div>
                        <div class="phone-name">${phone.name || 'غير متوفر'}</div>
                        <div class="phone-brand">${phone.brandAr || phone.brand || 'غير متوفر'}</div>
                    </div>
                </div>
                <div class="phone-rating">
                    ${ratingStars}
                </div>
            </div>
            <div class="phone-details">
                <p>${phone.shortReviewAr || 'لا يوجد وصف متوفر'}</p>
                
                <div class="specs-section">
                    <div class="specs-title">
                        <i class="fas fa-microchip"></i> المعالج
                    </div>
                    <div class="specs-grid">
                        <div class="spec-item">
                            <span class="spec-label">النوع</span>
                            <span class="spec-value">${phone.processor?.nameAr || phone.processor?.name || 'غير متوفر'}</span>
                        </div>
                        <div class="spec-item">
                            <span class="spec-label">عدد النوى</span>
                            <span class="spec-value">${phone.processor?.cores || 'غير متوفر'}</span>
                        </div>
                        <div class="spec-item">
                            <span class="spec-label">السرعة (GHz)</span>
                            <span class="spec-value">${phone.processor?.clockSpeed || 'غير متوفر'}</span>
                        </div>
                    </div>
                </div>
                
                <div class="specs-section">
                    <div class="specs-title">
                        <i class="fas fa-tv"></i> الشاشة
                    </div>
                    <div class="specs-grid">
                        <div class="spec-item">
                            <span class="spec-label">الحجم (بوصة)</span>
                            <span class="spec-value">${phone.screen?.size || 'غير متوفر'}</span>
                        </div>
                        <div class="spec-item">
                            <span class="spec-label">الدقة</span>
                            <span class="spec-value">${phone.screen?.resolutionAr || phone.screen?.resolution || 'غير متوفر'}</span>
                        </div>
                        <div class="spec-item">
                            <span class="spec-label">النوع</span>
                            <span class="spec-value">${phone.screen?.typeAr || phone.screen?.type || 'غير متوفر'}</span>
                        </div>
                    </div>
                </div>
                
                <div class="specs-section">
                    <div class="specs-title">
                        <i class="fas fa-camera"></i> الكاميرا
                    </div>
                    <div class="specs-grid">
                        <div class="spec-item">
                            <span class="spec-label">الخلفية (ميجابكسل)</span>
                            <span class="spec-value">${phone.rearCamera?.megapixels || 'غير متوفر'}</span>
                        </div>
                        <div class="spec-item">
                            <span class="spec-label">الأمامية (ميجابكسل)</span>
                            <span class="spec-value">${phone.frontCamera?.megapixels || 'غير متوفر'}</span>
                        </div>
                        <div class="spec-item">
                            <span class="spec-label">المميزات</span>
                            <span class="spec-value">${phone.rearCamera?.featuresAr?.slice(0, 2)?.join('، ') || phone.rearCamera?.features?.slice(0, 2)?.join('، ') || 'غير متوفر'}</span>
                        </div>
                    </div>
                </div>
                
                <div class="price-section">
                    <div class="price-title">
                        <i class="fas fa-tag"></i> السعر
                    </div>
                    <div class="price-amount">${phone.prices?.[0] ? phone.prices[0].amount + ' ' + phone.prices[0].currency : 'غير متوفر'}</div>
                    <div class="price-country">${phone.prices?.[0]?.countryAr || phone.prices?.[0]?.country || ''}</div>
                </div>
            </div>
        `;
        
        phonesContainer.appendChild(phoneCard);
    });
    
    // إنشاء جدول المقارنة
    createComparisonTable(phones, comparisonTable);
    
    // التمرير إلى قسم النتائج
    document.getElementById('comparisonResult').scrollIntoView({ behavior: 'smooth' });
}

function createRatingStars(rating) {
    const starMap = {
        "ONE_STAR": 1,
        "TWO_STARS": 2,
        "THREE_STARS": 3,
        "FOUR_STARS": 4,
        "FIVE_STARS": 5
    };
    
    const starCount = starMap[rating] || 0;
    let starsHTML = '';
    
    for (let i = 0; i < 5; i++) {
        if (i < starCount) {
            starsHTML += '<i class="fas fa-star star filled"></i>';
        } else {
            starsHTML += '<i class="far fa-star star"></i>';
        }
    }
    
    return starsHTML;
}

function createComparisonTable(phones, container) {
    const comparisons = [
        { category: "السنة", key: "yearOfReleased", isHigherBetter: true },
        { category: "حجم الشاشة (بوصة)", key: "screen.size", isHigherBetter: true },
        { category: "دقة الكاميرا الخلفية (ميجابكسل)", key: "rearCamera.megapixels", isHigherBetter: true },
        { category: "دقة الكاميرا الأمامية (ميجابكسل)", key: "frontCamera.megapixels", isHigherBetter: true },
        { category: "سعة البطارية (mAh)", key: "battery.capacity", isHigherBetter: true },
        { category: "الذاكرة العشوائية (GB)", key: "rams.0.size", isHigherBetter: true },
        { category: "عدد نوى المعالج", key: "processor.cores", isHigherBetter: true },
        { category: "سرعة المعالج (GHz)", key: "processor.clockSpeed", isHigherBetter: true }
    ];
    
    comparisons.forEach(comp => {
        const row = document.createElement('div');
        row.className = 'table-row';
        
        // الحصول على القيم من الهواتف
        const value1 = getNestedValue(phones[0], comp.key);
        const value2 = getNestedValue(phones[1], comp.key);
        
        // تحديد الفائز
        let winner1 = false;
        let winner2 = false;
        
        if (value1 !== undefined && value2 !== undefined && value1 !== null && value2 !== null) {
            if (comp.isHigherBetter) {
                winner1 = value1 > value2;
                winner2 = value2 > value1;
            } else {
                winner1 = value1 < value2;
                winner2 = value2 < value1;
            }
        }
        
        row.innerHTML = `
            <div class="table-category">${comp.category}</div>
            <div class="${winner1 ? 'winner' : ''}">${value1 !== undefined && value1 !== null ? value1 : 'غير متوفر'}</div>
            <div class="${winner2 ? 'winner' : ''}">${value2 !== undefined && value2 !== null ? value2 : 'غير متوفر'}</div>
        `;
        
        container.appendChild(row);
    });
}

function getNestedValue(obj, path) {
    return path.split('.').reduce((acc, part) => acc && acc[part], obj);
}