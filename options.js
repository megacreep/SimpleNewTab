var gCurrentList = [];
var db = null;
var DB_NAME = 'SimpleNewTabDB';
var STORE_NAME = 'images';

function openDatabase() {
  return new Promise((resolve, reject) => {
    if (db) {
      resolve(db);
      return;
    }
    var request = indexedDB.open(DB_NAME, 1);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      db = request.result;
      resolve(db);
    };
    request.onupgradeneeded = (event) => {
      var database = event.target.result;
      if (!database.objectStoreNames.contains(STORE_NAME)) {
        database.createObjectStore(STORE_NAME);
      }
    };
  });
}

function saveImageToDb(id, blob) {
  return openDatabase().then(database => {
    return new Promise((resolve, reject) => {
      var transaction = database.transaction([STORE_NAME], 'readwrite');
      var store = transaction.objectStore(STORE_NAME);
      var request = store.put(blob, id);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  });
}

function getImageFromDb(id) {
  return openDatabase().then(database => {
    return new Promise((resolve, reject) => {
      var transaction = database.transaction([STORE_NAME], 'readonly');
      var store = transaction.objectStore(STORE_NAME);
      var request = store.get(id);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  });
}

function deleteImageFromDb(id) {
  return openDatabase().then(database => {
    return new Promise((resolve, reject) => {
      var transaction = database.transaction([STORE_NAME], 'readwrite');
      var store = transaction.objectStore(STORE_NAME);
      var request = store.delete(id);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  });
}

function uploadFile(file) {
  var id = md5(file.name + file.size + file.lastModified);
  saveImageToDb(id, file).then(() => {
    addFileIndex(id);
    var container = document.getElementById('container');
    var blobUrl = URL.createObjectURL(file);
    var img = createImage(id, blobUrl);
    container.appendChild(img);
  }).catch(err => {
    console.log('Error saving image: ' + err);
  });
}

function deleteFile(id) {
  deleteImageFromDb(id).catch(err => {
    console.log('Error deleting image: ' + err);
  });
  removeFileIndex(id);
}

function addFileIndex(id) {
  gCurrentList.push(id);
  chrome.storage.local.set({
    imageList: gCurrentList
  });
}

function removeFileIndex(id) {
  chrome.storage.local.get({
    imageList: []
  }, function(items) {
    var currentList = items.imageList;
    var index = currentList.indexOf(id);
    if (index > -1) {
      currentList.splice(index, 1);
      chrome.storage.local.set({
        imageList: currentList
      });
      gCurrentList = currentList;
    }
  });
}

function onDeleteClicked(event) {
  var targetElement = event.target || event.srcElement;
  var rootImg = targetElement.parentNode.parentNode;
  var id = rootImg.dataset.id;
  deleteFile(id);
  rootImg.parentNode.removeChild(rootImg);
}

function createImage(id, blobUrl) {
  var img = document.createElement('div');
  img.setAttribute('class', 'img');
  img.style.backgroundImage = 'url(' + blobUrl + ')';
  img.dataset.id = id;
  img.innerHTML = '<a class="overlay"><span class="icon"></span></a>';
  var removeButton = img.firstChild;
  removeButton.addEventListener('click', onDeleteClicked);
  return img;
}

async function loadImages() {
  var container = document.querySelector('#container');
  return new Promise(resolve => {
    chrome.storage.local.get({
      imageList: []
    }, async function(items) {
      var idList = items.imageList;
      var fragment = document.createDocumentFragment();
      for (var i = 0; i < idList.length; i++) {
        var id = idList[i];
        try {
          var blob = await getImageFromDb(id);
          if (blob) {
            var blobUrl = URL.createObjectURL(blob);
            var img = createImage(id, blobUrl);
            fragment.appendChild(img);
          }
        } catch (err) {
          console.log('Error loading image ' + id + ': ' + err);
        }
      }
      container.appendChild(fragment);
      gCurrentList = idList;
      resolve();
    });
  });
}

window.onload = function() {
  openDatabase().then(() => {
    loadImages();
  });
};

var dnd = DnDFileController('body', function(data) {
  for (var i = 0; i < data.items.length; i++) {
    var item = data.items[i];
    if (item.kind == 'file' && item.type.match('image/*')) {
      var file = item.getAsFile();
      if (file) {
        uploadFile(file);
      }
    }
  }
});
