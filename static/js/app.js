/*
 * ============================================================================
 * TODO APPLICATION - FRONTEND JAVASCRIPT
 * ============================================================================
 *
 * This file handles all frontend logic for the Todo application, including:
 * - Making API calls to the Flask backend
 * - Managing application state
 * - Rendering todos dynamically
 * - Handling user interactions
 *
 * LEARNING OBJECTIVES:
 * - Understand async/await for handling asynchronous operations
 * - Learn how to make HTTP requests with the Fetch API
 * - See error handling best practices
 * - Understand DOM manipulation and event handling
 * ============================================================================
 */

// ============================================================================
// CONFIGURATION
// ============================================================================

/**
 * API_BASE_URL: The base URL for our Flask backend API
 *
 * This constant defines where our backend server is running. All API requests
 * will be made to endpoints under this URL. For example:
 * - GET http://localhost:5000/api/todos (get all todos)
 * - POST http://localhost:5000/api/todos (create new todo)
 */
const API_BASE_URL = 'http://localhost:5000/api/todos';

// ============================================================================
// APPLICATION STATE
// ============================================================================

/**
 * todos: Array to store all todo items
 *
 * This is our "single source of truth" for todo data. Instead of constantly
 * querying the DOM, we keep the data in memory and re-render when it changes.
 * This makes our app faster and easier to manage.
 *
 * Example structure:
 * [
 *   { id: 1, title: "Buy milk", description: "From store", completed: false },
 *   { id: 2, title: "Walk dog", description: "", completed: true }
 * ]
 */
let todos = [];

/**
 * currentFilter: Tracks which filter is active ('all', 'active', or 'completed')
 *
 * This determines which todos are displayed to the user. We store it in a
 * variable so we can easily switch between views without losing data.
 */
let currentFilter = 'all';

// ============================================================================
// DOM ELEMENT REFERENCES
// ============================================================================

/**
 * Cache DOM elements for better performance
 *
 * WHY? Looking up DOM elements is relatively slow. By storing references to
 * elements we use frequently, we avoid repeated lookups and make our app faster.
 *
 * We use getElementById() because it's the fastest way to find elements.
 */
const todoForm = document.getElementById('todoForm');
const todoList = document.getElementById('todoList');
const todoTitle = document.getElementById('todoTitle');
const todoDescription = document.getElementById('todoDescription');
const loading = document.getElementById('loading');
const errorMessage = document.getElementById('errorMessage');
const emptyState = document.getElementById('emptyState');
const editModal = document.getElementById('editModal');
const editForm = document.getElementById('editForm');
const filterButtons = document.querySelectorAll('.filter-btn');

// ============================================================================
// APPLICATION INITIALIZATION
// ============================================================================

/**
 * Initialize the application when the DOM is fully loaded
 *
 * WHY DOMContentLoaded? We need to wait for the HTML to be fully parsed before
 * we can access DOM elements. This event fires when the HTML is ready, but
 * before images and stylesheets finish loading.
 *
 * This is the entry point of our application - everything starts here!
 */
document.addEventListener('DOMContentLoaded', () => {
    // Load todos from the backend when the page first loads
    loadTodos();
    
    // Set up all event listeners (form submissions, button clicks, etc.)
    setupEventListeners();
});

// ============================================================================
// EVENT LISTENER SETUP
// ============================================================================

/**
 * Set up all event listeners for user interactions
 *
 * This function attaches event handlers to various elements. We do this in
 * one place to keep our code organized and make it easy to see all the
 * interactions our app supports.
 */
function setupEventListeners() {
    // Listen for form submission when user adds a new todo
    todoForm.addEventListener('submit', handleAddTodo);
    
    // Listen for form submission when user edits a todo
    editForm.addEventListener('submit', handleEditTodo);
    
    // Set up filter buttons (All, Active, Completed)
    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            // Update the current filter based on which button was clicked
            currentFilter = btn.dataset.filter; // Gets the 'data-filter' attribute
            
            // Update button styles to show which filter is active
            filterButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            // Re-render the todo list with the new filter
            renderTodos();
        });
    });
}

// ============================================================================
// API FUNCTIONS - COMMUNICATING WITH THE BACKEND
// ============================================================================

/**
 * loadTodos: Fetch all todos from the backend API
 *
 * WHAT IS ASYNC/AWAIT?
 * ---------------------
 * The 'async' keyword before a function means it will return a Promise and
 * allows us to use 'await' inside it. 'await' pauses the function execution
 * until a Promise resolves, making asynchronous code look synchronous.
 *
 * WHY USE ASYNC/AWAIT?
 * --------------------
 * 1. READABILITY: Code reads top-to-bottom like synchronous code
 * 2. ERROR HANDLING: We can use try/catch blocks (familiar to most developers)
 * 3. DEBUGGING: Easier to debug than Promise chains (.then().then().catch())
 *
 * ALTERNATIVE (without async/await):
 * fetch(API_BASE_URL)
 *   .then(response => response.json())
 *   .then(data => { todos = data; renderTodos(); })
 *   .catch(error => showError('Failed to load todos'));
 *
 * HOW THIS FUNCTION WORKS:
 * ------------------------
 * 1. Show loading spinner to give user feedback
 * 2. Make HTTP GET request to backend
 * 3. Wait for response (await pauses here until server responds)
 * 4. Check if response is successful (status 200-299)
 * 5. Parse JSON data from response
 * 6. Update our local todos array
 * 7. Re-render the UI with new data
 * 8. Handle any errors that occur
 * 9. Always hide loading spinner (finally block runs no matter what)
 */
async function loadTodos() {
    try {
        // TRY BLOCK: Code that might fail goes here
        // If any line throws an error, execution jumps to the catch block
        
        showLoading(true);  // Show spinner while loading
        hideError();        // Clear any previous error messages
        
        // FETCH API: Modern way to make HTTP requests (replaces old XMLHttpRequest)
        // await pauses execution here until the server responds
        // This is a GET request by default (fetching data)
        const response = await fetch(API_BASE_URL);
        
        // CHECK RESPONSE STATUS
        // response.ok is true for status codes 200-299 (success)
        // If the server returns 404, 500, etc., response.ok will be false
        if (!response.ok) {
            // throw creates an error and jumps to the catch block
            throw new Error('Failed to load todos');
        }
        
        // PARSE JSON: Convert the response body from JSON string to JavaScript object
        // await is needed because parsing can take time for large responses
        todos = await response.json();
        
        // Update the UI with the new data
        renderTodos();
        
    } catch (error) {
        // CATCH BLOCK: Handles any errors from the try block
        // This includes network errors, JSON parsing errors, or our thrown errors
        
        // Show user-friendly error message
        showError('Failed to load todos. Please try again.');
        
        // Log technical details to browser console for debugging
        console.error('Error loading todos:', error);
        
    } finally {
        // FINALLY BLOCK: Always runs, whether try succeeded or catch caught an error
        // Perfect for cleanup tasks like hiding loading spinners
        showLoading(false);
    }
}

/**
 * createTodo: Send a new todo to the backend API
 *
 * HTTP METHOD: POST
 * ----------------
 * POST is used to CREATE new resources on the server. Unlike GET (which just
 * retrieves data), POST sends data in the request body to create something new.
 *
 * PARAMETERS:
 * -----------
 * @param {string} title - The todo's title (required)
 * @param {string} description - The todo's description (optional)
 *
 * HOW THIS FUNCTION WORKS:
 * ------------------------
 * 1. Make a POST request with the todo data
 * 2. Set headers to tell server we're sending JSON
 * 3. Convert JavaScript object to JSON string
 * 4. Wait for server to create the todo and respond
 * 5. Add the new todo to the beginning of our local array
 * 6. Re-render the UI to show the new todo
 *
 * WHY THROW ERROR IN CATCH?
 * -------------------------
 * We re-throw the error so the calling function (handleAddTodo) knows
 * something went wrong. This allows the caller to decide what to do next.
 */
async function createTodo(title, description) {
    try {
        // FETCH WITH OPTIONS: For POST/PUT/DELETE, we need to configure the request
        const response = await fetch(API_BASE_URL, {
            // METHOD: Specifies the HTTP verb (GET, POST, PUT, DELETE, etc.)
            method: 'POST',
            
            // HEADERS: Metadata about the request
            // Content-Type tells the server what format we're sending
            headers: {
                'Content-Type': 'application/json',  // We're sending JSON data
            },
            
            // BODY: The actual data we're sending
            // JSON.stringify() converts JavaScript object to JSON string
            // .trim() removes whitespace from beginning and end of strings
            body: JSON.stringify({
                title: title.trim(),
                description: description.trim(),
            }),
        });
        
        // Check if the server successfully created the todo
        if (!response.ok) {
            throw new Error('Failed to create todo');
        }
        
        // Parse the server's response (contains the new todo with its ID)
        const newTodo = await response.json();
        
        // UNSHIFT: Add new todo to the BEGINNING of the array
        // This makes new todos appear at the top of the list
        // Alternative: todos.push(newTodo) would add to the end
        todos.unshift(newTodo);
        
        // Update the UI to show the new todo
        renderTodos();
        
        // Return the new todo in case the caller needs it
        return newTodo;
        
    } catch (error) {
        // Show error to user
        showError('Failed to create todo. Please try again.');
        console.error('Error creating todo:', error);
        
        // RE-THROW: Pass the error up to the calling function
        // This lets handleAddTodo know the operation failed
        throw error;
    }
}

/**
 * updateTodo: Modify an existing todo on the backend
 *
 * HTTP METHOD: PUT
 * ----------------
 * PUT is used to UPDATE existing resources. We send the todo's ID in the URL
 * and the changes in the request body.
 *
 * PARAMETERS:
 * -----------
 * @param {number} id - The ID of the todo to update
 * @param {object} updates - Object containing fields to update
 *                          Example: { completed: true } or { title: "New title" }
 *
 * URL TEMPLATE LITERALS:
 * ----------------------
 * `${API_BASE_URL}/${id}` creates a URL like: http://localhost:5000/api/todos/5
 * The backticks (`) allow us to embed variables using ${variable}
 *
 * HOW THIS FUNCTION WORKS:
 * ------------------------
 * 1. Send PUT request to /api/todos/{id} with the updates
 * 2. Wait for server to update the todo
 * 3. Find the todo in our local array by ID
 * 4. Replace the old todo with the updated version
 * 5. Re-render the UI to show the changes
 */
async function updateTodo(id, updates) {
    try {
        // TEMPLATE LITERAL: Build URL with the specific todo's ID
        // Example: if id=5, URL becomes "http://localhost:5000/api/todos/5"
        const response = await fetch(`${API_BASE_URL}/${id}`, {
            method: 'PUT',  // PUT method for updating existing resources
            headers: {
                'Content-Type': 'application/json',
            },
            // Send only the fields that need to be updated
            body: JSON.stringify(updates),
        });
        
        if (!response.ok) {
            throw new Error('Failed to update todo');
        }
        
        // Get the updated todo from the server
        const updatedTodo = await response.json();
        
        // FINDINDEX: Find the position of the todo in our array
        // Returns the index (0, 1, 2, etc.) or -1 if not found
        // Arrow function: t => t.id === id means "find todo where id matches"
        const index = todos.findIndex(t => t.id === id);
        
        // If we found the todo (index is not -1)
        if (index !== -1) {
            // Replace the old todo with the updated version
            todos[index] = updatedTodo;
        }
        
        // Update the UI to reflect the changes
        renderTodos();
        
        return updatedTodo;
        
    } catch (error) {
        showError('Failed to update todo. Please try again.');
        console.error('Error updating todo:', error);
        throw error;
    }
}

/**
 * deleteTodo: Remove a todo from the backend
 *
 * HTTP METHOD: DELETE
 * -------------------
 * DELETE is used to REMOVE resources from the server. We only need to send
 * the ID in the URL - no request body needed.
 *
 * PARAMETERS:
 * -----------
 * @param {number} id - The ID of the todo to delete
 *
 * HOW THIS FUNCTION WORKS:
 * ------------------------
 * 1. Send DELETE request to /api/todos/{id}
 * 2. Wait for server to delete the todo
 * 3. Remove the todo from our local array
 * 4. Re-render the UI (todo disappears from the list)
 */
async function deleteTodo(id) {
    try {
        // DELETE request - no body needed, just the ID in the URL
        const response = await fetch(`${API_BASE_URL}/${id}`, {
            method: 'DELETE',
        });
        
        if (!response.ok) {
            throw new Error('Failed to delete todo');
        }
        
        // FILTER: Create a new array without the deleted todo
        // Keep all todos where id does NOT equal the deleted id
        // Example: if deleting id=5, keep all todos where t.id !== 5
        todos = todos.filter(t => t.id !== id);
        
        // Update the UI (the deleted todo will no longer appear)
        renderTodos();
        
    } catch (error) {
        showError('Failed to delete todo. Please try again.');
        console.error('Error deleting todo:', error);
        throw error;
    }
}

// ============================================================================
// EVENT HANDLERS - RESPONDING TO USER INTERACTIONS
// ============================================================================

/**
 * handleAddTodo: Process form submission when user creates a new todo
 *
 * EVENT PARAMETER (e):
 * --------------------
 * When an event occurs (like form submission), the browser passes an event
 * object containing information about what happened. We call it 'e' or 'event'.
 *
 * e.preventDefault():
 * -------------------
 * By default, form submission reloads the page. preventDefault() stops this
 * default behavior so we can handle the submission with JavaScript instead.
 *
 * WHY ASYNC?
 * ----------
 * We need to wait for createTodo() to finish before resetting the form.
 * If we didn't use async/await, the form would reset before the todo was created!
 *
 * HOW THIS FUNCTION WORKS:
 * ------------------------
 * 1. Prevent page reload
 * 2. Get values from form inputs
 * 3. Validate that title is not empty
 * 4. Call createTodo() and wait for it to complete
 * 5. Clear the form and focus on title input for next todo
 */
async function handleAddTodo(e) {
    // PREVENT DEFAULT: Stop the form from submitting normally (which reloads page)
    e.preventDefault();
    
    // Get values from the input fields
    const title = todoTitle.value;
    const description = todoDescription.value;
    
    // VALIDATION: Check if title is empty (after removing whitespace)
    if (!title.trim()) {
        showError('Please enter a todo title');
        return;  // Exit early if validation fails
    }
    
    try {
        // AWAIT: Wait for the todo to be created before continuing
        await createTodo(title, description);
        
        // SUCCESS: Clear the form for the next todo
        todoForm.reset();
        
        // FOCUS: Put cursor back in title field for better UX
        // User can immediately start typing the next todo
        todoTitle.focus();
        
    } catch (error) {
        // Error already handled in createTodo (shows error message to user)
        // We catch it here to prevent unhandled promise rejection
    }
}

/**
 * handleToggleComplete: Mark a todo as complete or incomplete
 *
 * PARAMETERS:
 * -----------
 * @param {number} id - The todo's ID
 * @param {boolean} completed - Current completion status
 *
 * LOGICAL NOT (!):
 * ----------------
 * !completed flips the boolean value:
 * - If completed is true, !completed is false
 * - If completed is false, !completed is true
 * This toggles between complete and incomplete states.
 *
 * HOW THIS FUNCTION WORKS:
 * ------------------------
 * 1. Call updateTodo with the opposite of current completed status
 * 2. Server updates the todo
 * 3. UI automatically updates to show new status (checkbox and styling)
 */
async function handleToggleComplete(id, completed) {
    try {
        // Toggle the completed status by sending the opposite value
        // Example: if completed=true, send { completed: false }
        await updateTodo(id, { completed: !completed });
    } catch (error) {
        // Error already handled in updateTodo
    }
}

/**
 * handleDelete: Delete a todo after user confirmation
 *
 * CONFIRM DIALOG:
 * ---------------
 * confirm() shows a browser dialog with OK/Cancel buttons
 * Returns true if user clicks OK, false if they click Cancel
 *
 * WHY CONFIRM?
 * ------------
 * Deletion is permanent! We ask for confirmation to prevent accidental deletions.
 * This is a common UX pattern for destructive actions.
 *
 * HOW THIS FUNCTION WORKS:
 * ------------------------
 * 1. Show confirmation dialog
 * 2. If user clicks OK, proceed with deletion
 * 3. If user clicks Cancel, do nothing (todo is safe)
 */
async function handleDelete(id) {
    // Show confirmation dialog - only proceed if user clicks OK
    if (confirm('Are you sure you want to delete this todo?')) {
        try {
            await deleteTodo(id);
        } catch (error) {
            // Error already handled in deleteTodo
        }
    }
}

/**
 * handleEdit: Open the edit modal with the todo's current data
 *
 * MODAL:
 * ------
 * A modal is a dialog box that appears on top of the page content.
 * It focuses user attention on a specific task (editing in this case).
 *
 * HOW THIS FUNCTION WORKS:
 * ------------------------
 * 1. Populate the edit form with the todo's current values
 * 2. Show the modal (change display from 'none' to 'flex')
 * 3. User can now edit the todo in the modal
 */
function handleEdit(todo) {
    // Fill in the hidden ID field (needed to know which todo to update)
    document.getElementById('editTodoId').value = todo.id;
    
    // Fill in the title field with current title
    document.getElementById('editTodoTitle').value = todo.title;
    
    // Fill in description, or empty string if no description exists
    // The || operator provides a default value if description is null/undefined
    document.getElementById('editTodoDescription').value = todo.description || '';
    
    // Show the modal by changing its display style
    editModal.style.display = 'flex';
}

/**
 * handleEditTodo: Process the edit form submission
 *
 * PARSEINT:
 * ---------
 * Form values are always strings. parseInt() converts "5" to the number 5.
 * This is important because our API expects a number for the ID.
 *
 * HOW THIS FUNCTION WORKS:
 * ------------------------
 * 1. Prevent form from reloading the page
 * 2. Get values from the edit form
 * 3. Validate that title is not empty
 * 4. Send update to the server
 * 5. Close the modal on success
 */
async function handleEditTodo(e) {
    e.preventDefault();  // Prevent page reload
    
    // Get values from the edit form
    // parseInt converts the string ID to a number
    const id = parseInt(document.getElementById('editTodoId').value);
    const title = document.getElementById('editTodoTitle').value;
    const description = document.getElementById('editTodoDescription').value;
    
    // Validate title is not empty
    if (!title.trim()) {
        showError('Please enter a todo title');
        return;
    }
    
    try {
        // Update the todo with new values
        await updateTodo(id, {
            title: title.trim(),
            description: description.trim(),
        });
        
        // Close the modal after successful update
        closeEditModal();
        
    } catch (error) {
        // Error already handled in updateTodo
    }
}

/**
 * closeEditModal: Hide the edit modal and clear the form
 *
 * WHY RESET THE FORM?
 * -------------------
 * If we don't reset, the old values will still be there next time we open
 * the modal. This could confuse users or lead to editing the wrong todo.
 */
function closeEditModal() {
    // Hide the modal
    editModal.style.display = 'none';
    
    // Clear all form fields
    editForm.reset();
}

// ============================================================================
// RENDER FUNCTIONS - UPDATING THE USER INTERFACE
// ============================================================================

/**
 * renderTodos: Main function to display todos on the page
 *
 * DOM MANIPULATION:
 * -----------------
 * The DOM (Document Object Model) is the browser's representation of the HTML.
 * We manipulate it to dynamically update what the user sees without reloading.
 *
 * DECLARATIVE RENDERING:
 * ----------------------
 * Instead of manually adding/removing elements, we:
 * 1. Get the current data (filtered todos)
 * 2. Generate HTML for all todos
 * 3. Replace the entire list
 * This is simpler and less error-prone than incremental updates.
 *
 * HOW THIS FUNCTION WORKS:
 * ------------------------
 * 1. Get todos based on current filter (all/active/completed)
 * 2. If no todos, show empty state message
 * 3. If todos exist, generate HTML for each and display them
 * 4. Update the statistics (total, active, completed counts)
 */
function renderTodos() {
    // Get the todos that match the current filter
    const filteredTodos = getFilteredTodos();
    
    // Check if there are any todos to display
    if (filteredTodos.length === 0) {
        // Clear the list
        todoList.innerHTML = '';
        
        // Show the "no todos" message
        emptyState.style.display = 'block';
    } else {
        // Hide the empty state message
        emptyState.style.display = 'none';
        
        // MAP: Transform each todo into HTML, then JOIN into one string
        // Example: [todo1, todo2] -> ["<div>...</div>", "<div>...</div>"] -> "<div>...</div><div>...</div>"
        todoList.innerHTML = filteredTodos.map(todo => createTodoElement(todo)).join('');
    }
    
    // Update the statistics display
    updateStats();
}

/**
 * getFilteredTodos: Return todos based on the current filter
 *
 * FILTER METHOD:
 * --------------
 * Array.filter() creates a new array with only items that pass a test.
 * The test is a function that returns true (keep) or false (remove).
 *
 * SWITCH STATEMENT:
 * -----------------
 * Like if/else but cleaner for multiple conditions. Checks currentFilter
 * and returns the appropriate filtered array.
 *
 * HOW THIS FUNCTION WORKS:
 * ------------------------
 * - 'active': Return only incomplete todos (!t.completed)
 * - 'completed': Return only completed todos (t.completed)
 * - 'all' (default): Return all todos
 */
function getFilteredTodos() {
    switch (currentFilter) {
        case 'active':
            // FILTER: Keep only todos where completed is false
            return todos.filter(t => !t.completed);
            
        case 'completed':
            // FILTER: Keep only todos where completed is true
            return todos.filter(t => t.completed);
            
        default:
            // Return all todos (no filtering)
            return todos;
    }
}

/**
 * createTodoElement: Generate HTML for a single todo item
 *
 * TEMPLATE LITERALS:
 * ------------------
 * Using backticks (`) allows us to write multi-line strings with embedded
 * variables. This makes HTML generation much more readable.
 *
 * TERNARY OPERATOR (? :):
 * -----------------------
 * Shorthand for if/else: condition ? valueIfTrue : valueIfFalse
 * Example: todo.completed ? 'completed' : ''
 * Means: if completed, add 'completed' class, otherwise add nothing
 *
 * XSS PROTECTION:
 * ---------------
 * We use escapeHtml() to prevent Cross-Site Scripting attacks. If a user
 * enters "<script>alert('hack')</script>" as a title, it will be displayed
 * as text, not executed as code.
 *
 * HOW THIS FUNCTION WORKS:
 * ------------------------
 * 1. Format the creation date
 * 2. Build HTML string with todo data
 * 3. Add conditional classes and attributes
 * 4. Escape user input to prevent XSS
 * 5. Return the complete HTML string
 */
function createTodoElement(todo) {
    // DATE FORMATTING: Convert ISO string to readable format
    // Example: "2024-01-15T10:30:00Z" -> "Jan 15, 2024"
    const date = new Date(todo.created_at);
    const formattedDate = date.toLocaleDateString('en-US', {
        month: 'short',  // "Jan" instead of "January"
        day: 'numeric',  // "15" instead of "15th"
        year: 'numeric'  // "2024"
    });
    
    // TEMPLATE LITERAL: Build HTML with embedded JavaScript expressions
    return `
        <div class="todo-item ${todo.completed ? 'completed' : ''}" data-id="${todo.id}">
            <div class="todo-header">
                <input
                    type="checkbox"
                    class="todo-checkbox"
                    ${todo.completed ? 'checked' : ''}
                    onchange="handleToggleComplete(${todo.id}, ${todo.completed})"
                >
                <div class="todo-content">
                    <div class="todo-title">${escapeHtml(todo.title)}</div>
                    ${todo.description ? `<div class="todo-description">${escapeHtml(todo.description)}</div>` : ''}
                </div>
            </div>
            <div class="todo-meta">
                <span class="todo-date">📅 ${formattedDate}</span>
            </div>
            <div class="todo-actions">
                <button class="action-btn edit-btn" onclick='handleEdit(${JSON.stringify(todo)})'>
                    ✏️ Edit
                </button>
                <button class="action-btn delete-btn" onclick="handleDelete(${todo.id})">
                    🗑️ Delete
                </button>
            </div>
        </div>
    `;
}

/**
 * updateStats: Update the statistics display (total, active, completed)
 *
 * FILTER FOR COUNTING:
 * --------------------
 * We use filter().length to count items that match a condition.
 * This is more readable than a loop with a counter.
 *
 * TEXTCONTENT vs INNERHTML:
 * --------------------------
 * textContent is safer for displaying numbers/text because it doesn't
 * interpret HTML. innerHTML would parse HTML tags, which we don't need here.
 *
 * HOW THIS FUNCTION WORKS:
 * ------------------------
 * 1. Count total todos
 * 2. Count active (incomplete) todos
 * 3. Count completed todos
 * 4. Update the display elements with these counts
 */
function updateStats() {
    // Count all todos
    const total = todos.length;
    
    // Count incomplete todos
    const active = todos.filter(t => !t.completed).length;
    
    // Count completed todos
    const completed = todos.filter(t => t.completed).length;
    
    // Update the DOM elements with the counts
    document.getElementById('totalCount').textContent = total;
    document.getElementById('activeCount').textContent = active;
    document.getElementById('completedCount').textContent = completed;
}

// ============================================================================
// UTILITY FUNCTIONS - HELPER FUNCTIONS USED THROUGHOUT THE APP
// ============================================================================

/**
 * showLoading: Show or hide the loading spinner
 *
 * TERNARY OPERATOR:
 * -----------------
 * show ? 'block' : 'none' means:
 * - If show is true, set display to 'block' (visible)
 * - If show is false, set display to 'none' (hidden)
 *
 * WHY SHOW LOADING?
 * -----------------
 * Network requests can take time. A loading indicator gives users feedback
 * that something is happening, improving perceived performance.
 */
function showLoading(show) {
    loading.style.display = show ? 'block' : 'none';
}

/**
 * showError: Display an error message to the user
 *
 * SETTIMEOUT:
 * -----------
 * setTimeout() executes a function after a delay (in milliseconds).
 * 5000ms = 5 seconds. This auto-hides the error after 5 seconds.
 *
 * WHY AUTO-HIDE?
 * --------------
 * Error messages shouldn't stay on screen forever. Auto-hiding keeps the
 * UI clean and prevents old errors from confusing users.
 *
 * HOW THIS FUNCTION WORKS:
 * ------------------------
 * 1. Set the error message text
 * 2. Show the error element
 * 3. Set a timer to hide it after 5 seconds
 */
function showError(message) {
    // Set the error message text
    errorMessage.textContent = message;
    
    // Make the error visible
    errorMessage.style.display = 'block';
    
    // SETTIMEOUT: Hide the error after 5 seconds (5000 milliseconds)
    // Arrow function: () => hideError() is shorthand for function() { hideError(); }
    setTimeout(() => {
        hideError();
    }, 5000);
}

/**
 * hideError: Hide the error message
 */
function hideError() {
    errorMessage.style.display = 'none';
}

/**
 * escapeHtml: Prevent XSS (Cross-Site Scripting) attacks
 *
 * XSS ATTACK EXAMPLE:
 * -------------------
 * If a user enters: <script>alert('hacked')</script>
 * Without escaping, this would execute as JavaScript!
 * With escaping, it displays as text: <script>alert('hacked')</script>
 *
 * HOW IT WORKS:
 * -------------
 * 1. Create a temporary div element
 * 2. Set its textContent (browser automatically escapes special characters)
 * 3. Read back the innerHTML (which now has escaped characters)
 * 4. Return the safe HTML
 *
 * EXAMPLE:
 * --------
 * Input:  <script>alert('xss')</script>
 * Output: <script>alert('xss')</script>
 */
function escapeHtml(text) {
    // Create a temporary div element (not added to the page)
    const div = document.createElement('div');
    
    // Set text content (browser escapes HTML automatically)
    div.textContent = text;
    
    // Get the escaped HTML
    return div.innerHTML;
}

// Close modal when clicking outside
editModal.addEventListener('click', (e) => {
    if (e.target === editModal) {
        closeEditModal();
    }
});

// Close modal with Escape key
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && editModal.style.display === 'flex') {
        closeEditModal();
    }
});

// Made with Bob
