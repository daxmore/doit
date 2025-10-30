import { getEl } from './helpers.js';
import * as storage from './storage.js';
import * as ui from './ui.js';
import * as animations from './animations.js';

// --- STATE ---
let appState = {
    tasks: [],
    categories: [],
    currentView: 'list',
    currentCategory: 'All',
    filters: {
        search: '',
        filterDate: null,
    },
    editingTaskId: null,
};

// --- INITIALIZATION ---
document.addEventListener('DOMContentLoaded', () => {
    // 0. Register GSAP plugins
    gsap.registerPlugin(ScrollTrigger);

    // 1. Initialize Lucide Icons
    lucide.createIcons();
    
    // 2. Load data from storage
    const data = storage.loadData();
    appState.tasks = data.tasks;
    appState.categories = data.categories;

    // 3. Initial Render
    ui.renderCategories(appState.categories, appState.currentCategory, appState.tasks);
    ui.updateTaskCategoryDropdown(appState.categories);
    refreshAllUI();
    
    // 4. Setup Event Listeners
    setupEventListeners();

    // 5. Run page load animations
    animations.animatePageLoad();
});

// --- UI REFRESH ---
function refreshAllUI() {
    const filteredTasks = getFilteredTasks();
    ui.renderTasks(filteredTasks, appState.currentView);
    ui.renderStats(appState.tasks);
    ui.showView(appState.currentView);
    ui.updateActiveViewLinks(appState.currentView);
    ui.checkEmptyState(filteredTasks.length);
}

// --- DATA FILTERING ---
function getFilteredTasks() {
    const { search, filterDate } = appState.filters;
    const searchLower = search.toLowerCase();

    let filtered = appState.tasks.filter(task => {
        // Category filter
        const categoryMatch = appState.currentCategory === 'All' || task.category === appState.currentCategory;
        
        // Search filter
        const searchMatch = !searchLower || 
                            task.title.toLowerCase().includes(searchLower) ||
                            task.description.toLowerCase().includes(searchLower);

        // Date filter
        let dateMatch = true;
        if (filterDate && task.dueDate) {
            const taskDate = new Date(task.dueDate);
            const filterDay = new Date(filterDate);
            dateMatch = taskDate.toDateString() === filterDay.toDateString();
        }
        if (filterDate && !task.dueDate) {
            dateMatch = false; // Don't show tasks without due date if filtering
        }

        // View filters
        let viewMatch = true;
        const today = new Date().toISOString().split('T')[0];

        switch (appState.currentView) {
            case 'today':
                viewMatch = task.dueDate === today;
                break;
            case 'due':
                viewMatch = task.dueDate && task.dueDate < today; // Simple "overdue" filter for now
                break;
            // 'list', 'board', 'calendar' show all (after other filters)
        }

        return categoryMatch && searchMatch && dateMatch && viewMatch;
    });

    // Sort tasks: completed tasks at the bottom, otherwise by creation date
    filtered.sort((a, b) => {
        if (a.status === 'completed' && b.status !== 'completed') return 1;
        if (a.status !== 'completed' && b.status === 'completed') return -1;
        return new Date(b.createdAt) - new Date(a.createdAt);
    });

    return filtered;
}

// --- EVENT LISTENERS ---
function setupEventListeners() {
    // Sidebar
    getEl('#sidebar-toggle-btn').addEventListener('click', ui.toggleSidebar);
    getEl('#sidebar-backdrop').addEventListener('click', ui.toggleSidebar);
    getEl('#sidebar-collapse-btn').addEventListener('click', ui.toggleSidebarCollapse);

    // View Switching
    getEl('#view-nav-links').addEventListener('click', handleViewChange);
    getEl('#view-tabs').addEventListener('click', handleViewChange);

    // Category Filtering
    getEl('#category-list').addEventListener('click', handleCategoryAction);
    
    // Task Modal
    getEl('#new-task-btn').addEventListener('click', openNewTaskModal);
    getEl('#modal-close-btn').addEventListener('click', ui.closeTaskModal);
    getEl('#modal-cancel-btn').addEventListener('click', ui.closeTaskModal);
    getEl('#task-form').addEventListener('submit', handleTaskFormSubmit);

    // Category Modal
    getEl('#new-category-btn').addEventListener('click', openNewCategoryModal);
    getEl('#category-modal-cancel-btn').addEventListener('click', ui.closeCategoryModal);
    getEl('#category-form').addEventListener('submit', handleCategoryFormSubmit);

    // Delete Category Modal
    getEl('#delete-category-modal-close-btn').addEventListener('click', ui.closeDeleteCategoryModal);
    getEl('#delete-category-modal-cancel-btn').addEventListener('click', ui.closeDeleteCategoryModal);
    getEl('#delete-category-modal-confirm-btn').addEventListener('click', handleDeleteCategoryConfirm);
    
    // Delete Task Modal
    getEl('#delete-task-modal-close-btn').addEventListener('click', ui.closeDeleteTaskModal);
    getEl('#delete-task-modal-cancel-btn').addEventListener('click', ui.closeDeleteTaskModal);
    getEl('#delete-task-modal-confirm-btn').addEventListener('click', handleDeleteTaskConfirm);

    // Task Actions (delegated)
    getEl('#list-view').addEventListener('click', handleTaskAction);
    getEl('#board-view').addEventListener('click', handleTaskAction);

    // Filtering
    getEl('#search-bar').addEventListener('input', handleSearch);
    getEl('#date-filter-apply').addEventListener('click', handleDateFilter);

    // Spotlight Effect (REMOVED)
}

// --- EVENT HANDLERS ---

function handleViewChange(e) {
    const link = e.target.closest('[data-view]');
    if (!link) return;
    e.preventDefault();
    
    const view = link.dataset.view;
    appState.currentView = view;
    refreshAllUI();
}

function handleCategoryChange(e) {
    const link = e.target.closest('.category-link');
    if (!link) return;
    e.preventDefault();

    const category = link.dataset.category;
    appState.currentCategory = category;
    
    ui.updateActiveCategoryLink(category);
    refreshAllUI();
}

function handleCategoryAction(e) {
    const button = e.target.closest('[data-action="delete-category"]');
    const link = e.target.closest('.category-link');

    if (button) {
        e.preventDefault();
        const categoryToDelete = button.dataset.category;
        appState.categoryToDelete = categoryToDelete; // Store category to delete in appState
        ui.openDeleteCategoryModal(categoryToDelete);
    } else if (link) {
        handleCategoryChange(e);
    }
}

function deleteCategory(categoryName) {
    appState.tasks = appState.tasks.filter(task => task.category !== categoryName);
    appState.categories = appState.categories.filter(cat => cat !== categoryName);
    
    storage.saveTasks(appState.tasks);
    storage.saveCategories(appState.categories);
    
    if (appState.currentCategory === categoryName) {
        appState.currentCategory = 'All';
    }

    refreshAllUI();
    ui.showToast(`Category "${categoryName}" and its tasks deleted.`, 'success');
}

function handleDeleteCategoryConfirm() {
    if (appState.categoryToDelete) {
        deleteCategory(appState.categoryToDelete);
        appState.categoryToDelete = null; // Clear the stored category
        ui.closeDeleteCategoryModal();
    }
}

function handleSearch(e) {
    appState.filters.search = e.target.value;
    // Debounce this in a real app
    refreshAllUI();
}

function handleDateFilter() {
    appState.filters.filterDate = getEl('#date-filter-start').value || null;
    refreshAllUI();
}

// --- Task CRUD Handlers ---
function openNewTaskModal() {
    appState.editingTaskId = null;
    ui.openTaskModal();
}

function openEditTaskModal(taskId) {
    appState.editingTaskId = taskId;
    const task = appState.tasks.find(t => t.id === taskId);
    if (task) {
        ui.openTaskModal(task);
    }
}

function handleTaskFormSubmit(e) {
    e.preventDefault();
    const formData = ui.getTaskFormData();
    
    try {
        if (appState.editingTaskId) {
            // Update
            const updatedTask = { ...formData, id: appState.editingTaskId, updatedAt: new Date().toISOString() };
            appState.tasks = appState.tasks.map(t => t.id === appState.editingTaskId ? updatedTask : t);
            ui.showToast('Task updated successfully!', 'success');
        } else {
            // Create
            const newTask = { ...formData, id: `task-${Date.now()}`, createdAt: new Date().toISOString() };
            appState.tasks.unshift(newTask);
            ui.showToast('Task added successfully!', 'success');
        }
        
        storage.saveTasks(appState.tasks);
        refreshAllUI();
        ui.closeTaskModal();
        
        // Animate new task if just added
        if (!appState.editingTaskId) {
            setTimeout(() => {
                const newTaskEl = document.querySelector(`[data-task-id="${appState.tasks[0].id}"]`);
                if (newTaskEl) animations.animateTaskIn(newTaskEl);
            }, 100);
        }

    } catch (error) {
        console.error('Error saving task:', error);
        ui.showToast('Error saving task.', 'error');
    }
}

function handleTaskAction(e) {
    const button = e.target.closest('[data-action]');
    if (!button) return;

    const action = button.dataset.action;
    const taskEl = button.closest('[data-task-id]');
    const taskId = taskEl.dataset.taskId;

    switch (action) {
        case 'edit':
            openEditTaskModal(taskId);
            break;
        case 'delete':
            ui.openDeleteTaskModal(taskId);
            break;
        case 'toggle-status':
             toggleTaskStatus(taskId);
            break;
    }
}

function handleDeleteTaskConfirm() {
    const taskId = getEl('#delete-task-modal').dataset.taskId;
    if (taskId) {
        const taskEl = document.querySelector(`[data-task-id="${taskId}"]`);
        deleteTask(taskId, taskEl);
        ui.closeDeleteTaskModal();
    }
}

function deleteTask(taskId, taskEl) {
    animations.animateTaskOut(taskEl, () => {
        appState.tasks = appState.tasks.filter(t => t.id !== taskId);
        storage.saveTasks(appState.tasks);
        refreshAllUI();
        ui.showToast('Task deleted.', 'success');
    });
}



function toggleTaskStatus(taskId) {
    const task = appState.tasks.find(t => t.id === taskId);
    if (!task) return;

    if (task.status === 'completed') {
        task.status = 'todo';
    } else {
        task.status = 'completed';
    }
    task.updatedAt = new Date().toISOString();
    
    storage.saveTasks(appState.tasks);
    refreshAllUI();
    ui.showToast('Task status updated.', 'success');
}


// --- Category CRUD Handlers ---
function openNewCategoryModal() {
    ui.openCategoryModal();
}

function handleCategoryFormSubmit(e) {
    e.preventDefault();
    const name = getEl('#category-name').value.trim();
    if (name && !appState.categories.includes(name)) {
        appState.categories.push(name);
        storage.saveCategories(appState.categories);
        
        ui.renderCategories(appState.categories, appState.currentCategory, appState.tasks);
        ui.updateTaskCategoryDropdown(appState.categories);
        ui.closeCategoryModal();
        ui.showToast('Category added!', 'success');
    } else if (appState.categories.includes(name)) {
        ui.showToast('Category already exists.', 'error');
    }
}

