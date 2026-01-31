// Google Tasks API Module

var TasksAPI = (function() {
  var CACHE_KEY = 'tasksCache';
  var CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

  // Get auth token using Chrome Identity API
  function getAuthToken(interactive) {
    return new Promise(function(resolve, reject) {
      chrome.identity.getAuthToken({ interactive: interactive }, function(token) {
        if (chrome.runtime.lastError) {
          reject(new Error(chrome.runtime.lastError.message));
        } else {
          resolve(token);
        }
      });
    });
  }

  // Remove cached auth token (for re-auth scenarios)
  function removeCachedAuthToken(token) {
    return new Promise(function(resolve) {
      chrome.identity.removeCachedAuthToken({ token: token }, function() {
        resolve();
      });
    });
  }

  // Fetch task lists from Google Tasks API
  function fetchTaskLists(token) {
    return fetch('https://tasks.googleapis.com/tasks/v1/users/@me/lists', {
      headers: {
        'Authorization': 'Bearer ' + token
      }
    })
    .then(function(response) {
      if (!response.ok) {
        if (response.status === 401) {
          throw new Error('AUTH_ERROR');
        }
        throw new Error('Failed to fetch task lists: ' + response.status);
      }
      return response.json();
    })
    .then(function(data) {
      return data.items || [];
    });
  }

  // Fetch tasks for a specific list
  function fetchTasks(token, listId) {
    var url = 'https://tasks.googleapis.com/tasks/v1/lists/' + encodeURIComponent(listId) + '/tasks';
    url += '?showCompleted=false&showHidden=false';

    return fetch(url, {
      headers: {
        'Authorization': 'Bearer ' + token
      }
    })
    .then(function(response) {
      if (!response.ok) {
        if (response.status === 401) {
          throw new Error('AUTH_ERROR');
        }
        throw new Error('Failed to fetch tasks: ' + response.status);
      }
      return response.json();
    })
    .then(function(data) {
      return data.items || [];
    });
  }

  // Get cached tasks from storage
  function getCachedTasks() {
    return new Promise(function(resolve) {
      chrome.storage.local.get([CACHE_KEY], function(result) {
        resolve(result[CACHE_KEY] || null);
      });
    });
  }

  // Save tasks to cache
  function saveCachedTasks(data) {
    var cacheData = {
      timestamp: Date.now(),
      data: data
    };
    return new Promise(function(resolve) {
      chrome.storage.local.set({ [CACHE_KEY]: cacheData }, function() {
        resolve();
      });
    });
  }

  // Check if cache is still valid
  function isCacheValid(cache) {
    if (!cache || !cache.timestamp) return false;
    return (Date.now() - cache.timestamp) < CACHE_DURATION;
  }

  // Main function to get all tasks with caching
  function getAllTasks(forceRefresh) {
    return getCachedTasks().then(function(cache) {
      // Return cached data if valid and not forcing refresh
      if (!forceRefresh && isCacheValid(cache)) {
        return { data: cache.data, fromCache: true };
      }

      // Fetch fresh data
      return getAuthToken(false)
        .then(function(token) {
          return fetchTaskLists(token).then(function(lists) {
            // Fetch tasks for each list
            var promises = lists.map(function(list) {
              return fetchTasks(token, list.id).then(function(tasks) {
                return {
                  id: list.id,
                  title: list.title,
                  tasks: tasks
                };
              });
            });
            return Promise.all(promises);
          });
        })
        .then(function(taskLists) {
          // Save to cache
          return saveCachedTasks(taskLists).then(function() {
            return { data: taskLists, fromCache: false };
          });
        })
        .catch(function(error) {
          // If we have cached data and there's an error, return cached data
          if (cache && cache.data) {
            console.log('Using cached tasks due to error:', error.message);
            return { data: cache.data, fromCache: true, error: error.message };
          }
          throw error;
        });
    });
  }

  // Check if user is authenticated (non-interactive)
  function isAuthenticated() {
    return getAuthToken(false)
      .then(function() {
        return true;
      })
      .catch(function() {
        return false;
      });
  }

  // Sign in with interactive prompt
  function signIn() {
    return getAuthToken(true);
  }

  // Sign out - remove cached token
  function signOut() {
    return getAuthToken(false)
      .then(function(token) {
        return removeCachedAuthToken(token);
      })
      .then(function() {
        // Clear cached tasks
        return new Promise(function(resolve) {
          chrome.storage.local.remove([CACHE_KEY], resolve);
        });
      })
      .catch(function() {
        // Ignore errors during sign out
      });
  }

  // Public API
  return {
    getAllTasks: getAllTasks,
    isAuthenticated: isAuthenticated,
    signIn: signIn,
    signOut: signOut
  };
})();
