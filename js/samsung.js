var myHttp = new XMLHttpRequest();
var allItems = [];

myHttp.open('GET', 'https://api.mobily.cloud/api/v1/mobiles', true);
myHttp.send();

myHttp.addEventListener('readystatechange', function () {
    if (myHttp.readyState === 4 && myHttp.status === 200) {
        allItems = JSON.parse(myHttp.response);
        displayProducts();
        displaySidebar();
    }
});

function displayProducts() {
    var cartona = ``;

    for (var i = 0; i < allItems.length; i++) {
        var phone = allItems[i];

        cartona += `
            <div class="product-card" onclick="goToDetails(${phone.id}, 'ar')">
                <div class="product-image galaxy-s">
                    ${phone.name}
                    <div class="product-badge">✨</div>
                </div>
                <div class="product-category">سعر و ماركة الموبايل</div>
                <div class="product-name">${phone.brand} ${phone.name}</div>
            </div>
        `;
    }

    document.getElementById('productsGrid').innerHTML = cartona;
}

function displaySidebar() {
    var latest = ``;
    for (var i = 0; i < Math.min(3, allItems.length); i++) {
        var phone = allItems[i];
        latest += `
            <div class="sidebar-phone" onclick="goToDetails(${phone.id}, 'ar')">
                <div class="sidebar-phone-img galaxy-s">${phone.name}</div>
                <div class="sidebar-phone-info">
                    <div class="sidebar-phone-name">سعر و ماركة الموبايل</div>
                    <div class="sidebar-phone-desc">${phone.brand} ${phone.name}</div>
                </div>
            </div>
        `;
    }
    document.getElementById('latestPhones').innerHTML = latest;
}

function goToDetails(id, lang) {
    window.location.href = "details.html?id=" + id + "&lang=" + lang;
}
