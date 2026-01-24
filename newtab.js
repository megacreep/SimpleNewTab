var DB_NAME = 'SimpleNewTabDB';
var STORE_NAME = 'images';

function setBackgroundImage(url) {
  document.body.style.backgroundImage = 'url(' + url + ')';
}

function openDatabase() {
  return new Promise((resolve, reject) => {
    var request = indexedDB.open(DB_NAME, 1);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
    request.onupgradeneeded = (event) => {
      var database = event.target.result;
      if (!database.objectStoreNames.contains(STORE_NAME)) {
        database.createObjectStore(STORE_NAME);
      }
    };
  });
}

function getImageFromDb(db, id) {
  return new Promise((resolve, reject) => {
    var transaction = db.transaction([STORE_NAME], 'readonly');
    var store = transaction.objectStore(STORE_NAME);
    var request = store.get(id);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function randomSet() {
  chrome.storage.local.get({
    imageList: []
  }, async function(items) {
    var idList = items.imageList;
    if (idList.length === 0) return;
    var id = idList[Math.floor(Math.random() * idList.length)];
    try {
      var db = await openDatabase();
      var blob = await getImageFromDb(db, id);
      if (blob) {
        var blobUrl = URL.createObjectURL(blob);
        setBackgroundImage(blobUrl);
      }
    } catch (err) {
      console.log('Error loading image: ' + err);
    }
  });
}

window.onload = function() {
  randomSet();
  initializeTasksUI();
};
