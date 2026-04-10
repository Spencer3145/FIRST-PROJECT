// app.js
document.addEventListener('DOMContentLoaded', () => {
    const todoForm = document.getElementById('todo-form');
    const todoInput = document.getElementById('todo-input');
    const todoList = document.getElementById('todo-list');
    const taskStats = document.getElementById('task-stats');
    const clearCompletedBtn = document.getElementById('clear-completed');

    // State array loaded from localStorage
    let todos = JSON.parse(localStorage.getItem('zen_todos')) || [];

    // Save to local storage
    const saveTodos = () => {
        localStorage.setItem('zen_todos', JSON.stringify(todos));
    };

    // Render the state
    const renderTodos = () => {
        todoList.innerHTML = '';
        
        if (todos.length === 0) {
            todoList.innerHTML = `
                <li class="empty-state">
                    <svg viewBox="0 0 24 24" width="48" height="48" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round">
                        <circle cx="12" cy="12" r="10"></circle>
                        <line x1="12" y1="8" x2="12" y2="12"></line>
                        <line x1="12" y1="16" x2="12.01" y2="16"></line>
                    </svg>
                    <p>No tasks yet. Add one above to get started!</p>
                </li>
            `;
        } else {
            todos.forEach((todo, index) => {
                const li = document.createElement('li');
                li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
                li.dataset.index = index;
                
                li.innerHTML = `
                    <div class="custom-checkbox" aria-label="Toggle completion" tabindex="0">
                        <svg viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"></polyline></svg>
                    </div>
                    <span class="todo-text">${escapeHTML(todo.text)}</span>
                    <button class="delete-btn" aria-label="Delete task">
                        <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round">
                            <line x1="18" y1="6" x2="6" y2="18"></line>
                            <line x1="6" y1="6" x2="18" y2="18"></line>
                        </svg>
                    </button>
                `;
                
                // Add events
                const checkbox = li.querySelector('.custom-checkbox');
                checkbox.addEventListener('click', () => toggleTodo(index));
                checkbox.addEventListener('keypress', (e) => {
                    if(e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        toggleTodo(index);
                    }
                });

                const deleteBtn = li.querySelector('.delete-btn');
                deleteBtn.addEventListener('click', () => deleteTodo(index, li));

                todoList.appendChild(li);
            });
        }
        
        updateStats();
    };

    // Add new todo
    const addTodo = (text) => {
        if (text.trim() === '') return;
        todos.unshift({ text: text.trim(), completed: false }); // Add to the top
        saveTodos();
        renderTodos();
    };

    // Toggle completion
    const toggleTodo = (index) => {
        todos[index].completed = !todos[index].completed;
        saveTodos();
        renderTodos();
    };

    // Delete todo with animation
    const deleteTodo = (index, element) => {
        element.style.animation = 'slideOut 0.3s ease forwards';
        setTimeout(() => {
            todos.splice(index, 1);
            saveTodos();
            renderTodos();
        }, 300);
    };

    // Clear all completed tasks
    const clearCompleted = () => {
        todos = todos.filter(t => !t.completed);
        saveTodos();
        renderTodos();
    };

    // Update statistics
    const updateStats = () => {
        const activeTasks = todos.filter(t => !t.completed).length;
        taskStats.textContent = `${activeTasks} task${activeTasks !== 1 ? 's' : ''} remaining`;
        
        const hasCompleted = todos.some(t => t.completed);
        clearCompletedBtn.style.display = hasCompleted ? 'block' : 'none';
        clearCompletedBtn.style.opacity = hasCompleted ? '1' : '0.5';
    };

    // Helper to escape HTML characters from user input to prevent XSS
    const escapeHTML = (str) => {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    };

    // Event Listeners
    todoForm.addEventListener('submit', (e) => {
        e.preventDefault();
        addTodo(todoInput.value);
        todoInput.value = '';
    });

    clearCompletedBtn.addEventListener('click', clearCompleted);

    // Initial render
    renderTodos();
});
