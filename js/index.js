var myHttp = new XMLHttpRequest();
var allItems = [];

myHttp.open('GET', 'https://api.mobily.cloud/api/v1/mobiles', true);
myHttp.send();

myHttp.addEventListener('readystatechange', function () {
    if (myHttp.readyState === 4 && myHttp.status === 200) {
        allItems = JSON.parse(myHttp.response);
        displayItems();
    }
});

function displayItems() {
    var cartona = ``;
    for (var i = 0; i < allItems.length; i++) {
        var stars = '';
        var rating = parseFloat(allItems[i].rating) || 0;
        var fullStars = Math.floor(rating);

        for (var j = 0; j < 5; j++) {
            if (j < fullStars) {
                stars += '★';
            } else if (j === fullStars && rating % 1 >= 0.5) {
                stars += '★';
            } else {
                stars += '☆';
            }
        }

        cartona += `
            <div class="card" onclick="goToDetails(${allItems[i].id}, 'ar')">
                <img src="${allItems[i].image}" alt="${allItems[i].brand} ${allItems[i].name}">
                <div class="card-content">
                    <h2>${allItems[i].brand} ${allItems[i].name}</h2>
                    <div class="card-details">
                        <div class="detail-item">
                            <span class="detail-label">الفئة:</span>
                            <span>${allItems[i].category}</span>
                        </div>
                        <div class="detail-item">
                            <span class="detail-label">نظام التشغيل:</span>
                            <span>${allItems[i].os.name} ${allItems[i].os.version}</span>
                        </div>
                    </div>
                    <div class="rating">
                        <span class="stars">${stars}</span>
                        <span class="rating-value">${allItems[i].rating}</span>
                    </div>
                </div>
            </div>
        `;
    }
    document.getElementById('rowData').innerHTML = cartona;
}

function goToDetails(id, lang) {
    window.location.href = "details.html?id=" + id + "&lang=" + lang;
}