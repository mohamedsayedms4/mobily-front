var myHttp = new XMLHttpRequest();

var allItems = [];

// فتح الاتصال
myHttp.open('GET', 'http://localhost:8080/api/v1/mobiles', true);

// إرسال الطلب
myHttp.send();

// متابعة حالة الطلب
myHttp.addEventListener('readystatechange', function () {
    if (myHttp.readyState === 4 && myHttp.status === 200) {
        allItems = JSON.parse(myHttp.response);
        console.log(allItems);
        displayItems();
        // console.log("Response:", myHttp.responseText); // النص القادم من السيرفر
        // لو عايز JSON 
        // var data = JSON.parse(myHttp.responseText);
        // console.log("Parsed JSON:", data);
    }
});

function displayItems(){
    var cartona = ``;
    for(var i=0; i<allItems.length ; i++){
      cartona +=`
        <div class="card">
    <img src="${allItems[i].image}" alt="Mobile Image">
    <div class="card-content">
      <h2>${allItems[i].brand}</h2>
      <p class="brand">Category: ${allItems[i].category}</p>
      
      <div class="info"><span>Year Released:</span> ${allItems[i].yearOfReleased}</div>
      <div class="info"><span>Operating System:</span> ${allItems[i].os.name}</div>
      <div class="info"><span>OS Type:</span> ${allItems[i].os.version}</div>
      <div class="info"><span>Manufacturer:</span> ${allItems[i].os.manufacturer}</div>
      <div class="info"><span>OS Rating:</span>${allItems[i].rating} </div>
    </div>
  </div>
        `
    }

    document.getElementById('rowData').innerHTML = cartona;
}

function scrollLeft(){
  document.getElementById("rowData").scrollBy({
    left: -320,   // نفس عرض الكارت تقريباً
    behavior: 'smooth'
  });
}

function scrollRight(){
  document.getElementById("rowData").scrollBy({
    left: 320,
    behavior: 'smooth'
  });
}

