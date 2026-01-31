// Tasks Sidebar UI Module

var TasksUI = (function() {
  var SIDEBAR_STATE_KEY = 'tasksSidebarExpanded';
  var sidebar = null;
  var content = null;

  // Create the sidebar DOM structure
  function createSidebar() {
    sidebar = document.createElement('div');
    sidebar.className = 'tasks-sidebar';

    // Toggle button
    var toggle = document.createElement('button');
    toggle.className = 'tasks-toggle';
    toggle.title = 'Toggle Tasks';
    toggle.addEventListener('click', toggleSidebar);
    sidebar.appendChild(toggle);

    // Header
    var header = document.createElement('div');
    header.className = 'tasks-header';
    header.innerHTML = '<svg class="tasks-header-icon" viewBox="0 0 24 24" fill="currentColor"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-9 14l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>Tasks';
    sidebar.appendChild(header);

    // Content area
    content = document.createElement('div');
    content.className = 'tasks-content';
    sidebar.appendChild(content);

    var mainContainer = document.getElementById('main-container');
    if (mainContainer) {
      mainContainer.appendChild(sidebar);
    } else {
      document.body.appendChild(sidebar);
    }

    // Restore sidebar state, then show and enable animations
    chrome.storage.local.get([SIDEBAR_STATE_KEY], function(result) {
      if (result[SIDEBAR_STATE_KEY] !== false) {
        sidebar.classList.add('expanded');
      }
      // Show sidebar after state is set
      sidebar.classList.add('ready');
      // Enable transitions after next frame
      requestAnimationFrame(function() {
        requestAnimationFrame(function() {
          sidebar.classList.add('animate');
        });
      });
    });

    return sidebar;
  }

  // Toggle sidebar visibility
  function toggleSidebar() {
    var isExpanded = sidebar.classList.toggle('expanded');
    chrome.storage.local.set({ [SIDEBAR_STATE_KEY]: isExpanded });
  }

  // Show loading state
  function showLoading() {
    content.innerHTML = '<div class="tasks-loading">Loading tasks</div>';
  }

  // Show sign-in button
  function showSignIn() {
    content.innerHTML = '';

    var signinContainer = document.createElement('div');
    signinContainer.className = 'tasks-signin';

    var text = document.createElement('div');
    text.className = 'tasks-signin-text';
    text.textContent = 'Connect to Google Tasks to see your tasks here';
    signinContainer.appendChild(text);

    var btn = document.createElement('button');
    btn.className = 'tasks-signin-btn';
    btn.textContent = 'Connect Google Tasks';
    btn.addEventListener('click', handleSignIn);
    signinContainer.appendChild(btn);

    content.appendChild(signinContainer);
  }

  // Handle sign-in button click
  function handleSignIn() {
    showLoading();
    TasksAPI.signIn()
      .then(function() {
        loadTasks();
      })
      .catch(function(error) {
        console.error('Sign in failed:', error);
        showError('Failed to sign in. Please try again.');
      });
  }

  // Show error state
  function showError(message) {
    content.innerHTML = '';

    var errorContainer = document.createElement('div');
    errorContainer.className = 'tasks-error';
    errorContainer.textContent = message;

    var retryBtn = document.createElement('button');
    retryBtn.className = 'tasks-retry-btn';
    retryBtn.textContent = 'Retry';
    retryBtn.addEventListener('click', function() {
      loadTasks(true);
    });
    errorContainer.appendChild(retryBtn);

    content.appendChild(errorContainer);
  }

  // Show empty state
  function showEmpty() {
    content.innerHTML = '<div class="tasks-empty"><div class="tasks-empty-icon">&#10003;</div><div>No tasks</div></div>';
  }

  // Render tasks into sidebar
  function renderTasks(taskLists) {
    content.innerHTML = '';

    // Check if there are any tasks
    var hasAnyTasks = taskLists.some(function(list) {
      return list.tasks && list.tasks.length > 0;
    });

    if (!hasAnyTasks) {
      showEmpty();
      return;
    }

    taskLists.forEach(function(list) {
      if (!list.tasks || list.tasks.length === 0) return;

      var listEl = document.createElement('div');
      listEl.className = 'task-list';

      // List header
      var header = document.createElement('div');
      header.className = 'task-list-header';
      header.textContent = list.title;
      header.addEventListener('click', function() {
        listEl.classList.toggle('collapsed');
      });
      listEl.appendChild(header);

      // Task items container
      var itemsContainer = document.createElement('div');
      itemsContainer.className = 'task-list-items';

      list.tasks.forEach(function(task) {
        var taskEl = document.createElement('div');
        taskEl.className = 'task-item';

        var title = document.createElement('div');
        title.className = 'task-item-title';
        title.textContent = task.title;
        taskEl.appendChild(title);

        if (task.due) {
          var due = document.createElement('div');
          due.className = 'task-item-due';
          var dueDate = new Date(task.due);
          var today = new Date();
          today.setHours(0, 0, 0, 0);

          if (dueDate < today) {
            due.classList.add('overdue');
          }

          due.textContent = 'Due: ' + dueDate.toLocaleDateString();
          taskEl.appendChild(due);
        }

        itemsContainer.appendChild(taskEl);
      });

      listEl.appendChild(itemsContainer);
      content.appendChild(listEl);
    });
  }

  // Load tasks from API
  function loadTasks(forceRefresh) {
    showLoading();

    TasksAPI.getAllTasks(forceRefresh)
      .then(function(result) {
        renderTasks(result.data);
      })
      .catch(function(error) {
        if (error.message === 'The user is not signed in.' ||
            error.message === 'OAuth2 not granted or revoked.' ||
            error.message === 'AUTH_ERROR') {
          showSignIn();
        } else {
          console.error('Failed to load tasks:', error);
          showError('Failed to load tasks');
        }
      });
  }

  // Initialize the tasks UI
  function initialize() {
    createSidebar();

    // Check if user is authenticated
    TasksAPI.isAuthenticated()
      .then(function(isAuth) {
        if (isAuth) {
          loadTasks();
        } else {
          showSignIn();
        }
      });
  }

  // Public API
  return {
    initialize: initialize,
    loadTasks: loadTasks,
    toggleSidebar: toggleSidebar
  };
})();

// Initialize when called
function initializeTasksUI() {
  TasksUI.initialize();
}

function loadTasks(forceRefresh) {
  TasksUI.loadTasks(forceRefresh);
}
