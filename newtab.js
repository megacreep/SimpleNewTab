var DB_NAME = 'SimpleNewTabDB';
var STORE_NAME = 'images';

var MAX_COLUMNS = 5;
var MAX_IMAGES_PER_COLUMN = 8;
var MAX_TOTAL_IMAGES = MAX_COLUMNS * MAX_IMAGES_PER_COLUMN;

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

function shuffleArray(array) {
  var shuffled = array.slice();
  for (var i = shuffled.length - 1; i > 0; i--) {
    var j = Math.floor(Math.random() * (i + 1));
    var temp = shuffled[i];
    shuffled[i] = shuffled[j];
    shuffled[j] = temp;
  }
  return shuffled;
}

function selectRandomImages(idList, maxCount) {
  if (idList.length <= maxCount) {
    return shuffleArray(idList);
  }
  return shuffleArray(idList).slice(0, maxCount);
}

function createMasonryImage(blobUrl) {
  var img = document.createElement('img');
  img.className = 'masonry-item';
  img.src = blobUrl;
  img.onload = function() {
    img.classList.add('loaded');
  };
  img.onerror = function() {
    img.remove();
  };
  return img;
}

function showEmptyState() {
  var container = document.getElementById('masonry-container');
  container.innerHTML = '<div class="empty-state">Add images in options to see them here</div>';
}

function loadMasonryImages() {
  chrome.storage.local.get({
    imageList: []
  }, async function(items) {
    var idList = items.imageList;
    var container = document.getElementById('masonry-container');

    if (idList.length === 0) {
      showEmptyState();
      return;
    }

    var selectedIds = selectRandomImages(idList, MAX_TOTAL_IMAGES);

    try {
      var db = await openDatabase();

      for (var i = 0; i < selectedIds.length; i++) {
        var id = selectedIds[i];
        try {
          var blob = await getImageFromDb(db, id);
          if (blob) {
            var blobUrl = URL.createObjectURL(blob);
            var img = createMasonryImage(blobUrl);
            container.appendChild(img);
          }
        } catch (err) {
          console.log('Error loading image ' + id + ': ' + err);
        }
      }
    } catch (err) {
      console.log('Error opening database: ' + err);
      showEmptyState();
    }
  });
}

window.onload = function() {
  loadMasonryImages();
  initializeTasksUI();
};
