import { animateModalOpen, animateModalClose } from './animations.js';

// --- Element Selectors ---
import { getEl, getAllEl } from './helpers.js';

// --- Sidebar ---
export function toggleSidebar() {
    const sidebar = getEl('#sidebar');
    const backdrop = getEl('#sidebar-backdrop');
    const isOpen = sidebar.classList.contains('translate-x-0');

    if (isOpen) {
        sidebar.classList.remove('translate-x-0');
        sidebar.classList.add('-translate-x-full');
        backdrop.classList.add('hidden');
    } else {
        sidebar.classList.add('translate-x-0');
        sidebar.classList.remove('-translate-x-full');
        backdrop.classList.remove('hidden');
    }
}

// --- Views ---
export function showView(viewId) {
    getAllEl('.view-content').forEach(view => {
        view.classList.add('hidden');
    });
    const activeView = getEl(`#${viewId}-view`);
    if (activeView) {
        activeView.classList.remove('hidden');
    }
}

export function updateActiveViewLinks(viewId) {
    // Sidebar nav
    getAllEl('#view-nav-links .nav-link').forEach(link => {
        link.classList.toggle('active', link.dataset.view === viewId);
    });
    // Main tabs
    getAllEl('#view-tabs .view-tab').forEach(tab => {
        tab.classList.toggle('active', tab.dataset.view === viewId);
    });
}

// --- Categories ---
export function renderCategories(categories, currentCategory, tasks) {
    const list = getEl('#category-list');
    const taskCountByCategory = tasks.reduce((acc, task) => {
        if(task.category) {
            acc[task.category] = (acc[task.category] || 0) + 1;
        }
        return acc;
    }, {});

    // Clear old categories, keeping "All"
    const allTasksCount = tasks.length;
    list.innerHTML = `<li><a href="#" class="nav-link category-link ${currentCategory === 'All' ? 'active' : ''}" data-category="All"><i data-lucide="inbox" class="w-5 h-5"></i> <span>All</span><span class="ml-auto text-xs font-mono bg-white/10 px-2 py-0.5 rounded">${allTasksCount}</span></a></li>`;

    categories.forEach(category => {
        let iconName = 'folder'; // Default icon
        switch (category.toLowerCase()) {
            case 'work':
                iconName = 'briefcase';
                break;
            case 'personal':
                iconName = 'user';
                break;
            case 'shopping':
                iconName = 'shopping-cart';
                break;
            // Add more cases for other categories
        }

        const count = taskCountByCategory[category] || 0;
        list.innerHTML += `
            <li class="flex items-center justify-between group">
                <a href="#" class="nav-link category-link ${currentCategory === category ? 'active' : ''}" data-category="${category}">
                    <i data-lucide="${iconName}" class="w-5 h-5"></i> <span>${category}</span>
                    <span class="ml-auto text-xs font-mono bg-white/10 px-2 py-0.5 rounded">${count}</span>
                </a>
                <button data-action="delete-category" data-category="${category}" class="text-white/50 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity duration-200 p-2 rounded-md -mr-2">
                    <i data-lucide="x" class="w-4 h-4"></i>
                </button>
            </li>
        `;
    });
    lucide.createIcons();
}

export function updateActiveCategoryLink(categoryName) {
    getAllEl('.category-link').forEach(link => {
        link.classList.toggle('active', link.dataset.category === categoryName);
    });
}

export function updateTaskCategoryDropdown(categories) {
    const select = getEl('#task-category');
    select.innerHTML = '<option value="">No Category</option>'; // Clear existing and add default
    categories.forEach(category => {
        select.innerHTML += `<option value="${category}">${category}</option>`;
    });
}

// --- Stats ---
export function renderStats(tasks) {
    const total = tasks.length;
    const completed = tasks.filter(t => t.status === 'completed').length;
    const urgent = tasks.filter(t => t.priority === 'urgent').length;

    getEl('#stat-total').textContent = total;
    getEl('#stat-completed').textContent = completed;
    getEl('#stat-urgent').textContent = urgent;

    // Update descriptions
    getEl('#stat-total-desc').textContent = total > 0 ? `${total} tasks in your list` : 'All tasks in your list';
    getEl('#stat-completed-desc').textContent = completed > 0 ? `${completed} tasks completed` : 'No tasks yet';
    getEl('#stat-urgent-desc').textContent = urgent > 0 ? `${urgent} urgent items` : 'High-priority items';

    // Animate stats counter (simple GSAP version)
    gsap.fromTo(
        ['#stat-total', '#stat-completed', '#stat-urgent'],
        { innerText: 0, snap: "innerText" },
        {
            duration: 0.5,
            stagger: 0.1,
            ease: 'power1.out',
            snap: "innerText",
            // Use a function to set the end value dynamically
            innerText: (index, target) => {
                switch (target.id) {
                    case 'stat-total': return total;
                    case 'stat-completed': return completed;
                    case 'stat-urgent': return urgent;
                    default: return 0;
                }
            }
        }
    );
}


// --- Task Rendering ---
export function renderTasks(tasks, view) {
    // Clear all views
    getEl('#task-list-body').innerHTML = '';
    getEl('#board-col-todo').innerHTML = '';
    getEl('#board-col-completed').innerHTML = '';

    if (view === 'list') {
        const listBody = getEl('#task-list-body');
        if (tasks.length > 0) {
            tasks.forEach(task => {
                listBody.innerHTML += createTaskListItemHTML(task);
            });
        }
    }

    if (view === 'board') {
        tasks.forEach(task => {
            const cardHTML = createTaskBoardCardHTML(task);
            const colId = `#board-col-${task.status.replace('-', '')}`;
            const col = getEl(colId);
            if (col) {
                col.innerHTML += cardHTML;
            }
        });
    }

    // Other views...
    if (view === 'calendar') {
        getEl('#calendar-view').innerHTML = '<p class="text-gray-400 text-center">Calendar View is not yet implemented.</p>';
    }
    if (view === 'today') {
        getEl('#today-view').innerHTML = '<p class="text-gray-400 text-center">Showing tasks due today.</p>';
        // We'd reuse the list or board renderer here, passing the 'today' filtered tasks
    }
    if (view === 'due') {
        getEl('#due-view').innerHTML = '<p class="text-gray-400 text-center">Showing overdue tasks.</p>';
        // We'd reuse the list or board renderer here, passing the 'due' filtered tasks
    }

    lucide.createIcons();
}

export function checkEmptyState(taskCount) {
    getEl('#empty-state').classList.toggle('hidden', taskCount > 0);
}

// --- Helper Functions ---
function getPriorityColor(priority) {
    const colors = {
        urgent: 'bg-red-500',
        high: 'bg-orange-500',
        medium: 'bg-yellow-500',
        low: 'bg-blue-500'
    };
    return colors[priority] || colors.low;
}

function getPriorityBadge(priority) {
    const badges = {
        urgent: `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium bg-red-500/10 text-red-400 border border-red-500/20">
                    <i data-lucide="alert-circle" class="w-3 h-3"></i>
                    Urgent
                 </span>`,
        high: `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium bg-orange-500/10 text-orange-400 border border-orange-500/20">
                    <i data-lucide="arrow-up" class="w-3 h-3"></i>
                    High
               </span>`,
        medium: `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium bg-yellow-500/10 text-yellow-400 border border-yellow-500/20">
                    <i data-lucide="minus" class="w-3 h-3"></i>
                    Medium
                 </span>`,
        low: `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium bg-blue-500/10 text-blue-400 border border-blue-500/20">
                    <i data-lucide="arrow-down" class="w-3 h-3"></i>
                    Low
              </span>`
    };
    return badges[priority] || badges.low;
}

function getStatusBadge(status) {
    const badges = {
        todo: `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium bg-gray-500/10 text-gray-400 border border-gray-500/20">
                    <div class="w-1.5 h-1.5 rounded-full bg-gray-400"></div>
                    To Do
               </span>`,
        'in-progress': `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                            <div class="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse"></div>
                            In Progress
                        </span>`,
        completed: `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium bg-green-500/10 text-green-400 border border-green-500/20">
                        <i data-lucide="check" class="w-3 h-3"></i>
                        Completed
                    </span>`
    };
    return badges[status] || badges.todo;
}

function getDueDateColor(dueDate) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(dueDate);
    due.setHours(0, 0, 0, 0);
    const diffDays = Math.ceil((due - today) / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) return 'text-red-400'; // Overdue
    if (diffDays === 0) return 'text-orange-400'; // Due today
    if (diffDays <= 3) return 'text-yellow-400'; // Due soon
    return 'text-gray-400'; // Future
}

function formatDueDate(dueDate) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(dueDate);
    due.setHours(0, 0, 0, 0);
    const diffDays = Math.ceil((due - today) / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) return `Overdue by ${Math.abs(diffDays)}d`;
    if (diffDays === 0) return 'Due today';
    if (diffDays === 1) return 'Due tomorrow';
    if (diffDays <= 7) return `Due in ${diffDays}d`;
    
    return due.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

// --- HTML Templates ---
function createTaskListItemHTML(task) {
    const isCompleted = task.status === 'completed';
    return `
    <tr data-task-id="${task.id}" class="group relative transition-all duration-300 border-b border-white/10 hover:bg-white/5">
        <!-- Selection & Status -->
        <td class="p-4 w-12">
            <div class="flex items-center justify-center">
                <label class="relative cursor-pointer">
                    <input 
                        type="checkbox" 
                        data-action="toggle-status" 
                        ${isCompleted ? 'checked' : ''} 
                        class="peer sr-only"
                    >
                    <div class="w-5 h-5 rounded-md border-2 border-white/20 bg-transparent peer-checked:bg-white peer-checked:border-white transition-all duration-200 flex items-center justify-center">
                        <svg class="w-3 h-3 text-black opacity-0 peer-checked:opacity-100 transition-opacity" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7"></path>
                        </svg>
                    </div>
                </label>
            </div>
        </td>

        <!-- Priority Indicator -->
        <td class="p-4 w-2">
            <div class="w-1.5 h-8 rounded-full ${getPriorityColor(task.priority)} transition-all duration-300"></div>
        </td>

        <!-- Task Content -->
        <td class="p-4 flex-1">
            <div class="flex flex-col gap-1.5">
                <div class="flex items-center gap-3">
                    <h3 class="font-semibold text-[15px] ${isCompleted ? 'line-through text-white/40' : 'text-white/90'} transition-all duration-300 group-hover:text-white">
                        ${task.title}
                    </h3>
                    ${getPriorityBadge(task.priority)}
                </div>
                ${task.description ? `
                    <p class="text-sm ${isCompleted ? 'line-through text-white/30' : 'text-white/50'} transition-all duration-300 leading-relaxed">
                        ${task.description.length > 80 ? task.description.substring(0, 80) + '...' : task.description}
                    </p>
                ` : ''}
                
                <!-- Task Meta Info -->
                <div class="flex items-center gap-4 mt-1">
                    ${getStatusBadge(task.status)}
                    ${task.dueDate ? `
                        <div class="flex items-center gap-1.5 text-xs ${getDueDateColor(task.dueDate)}">
                            <i data-lucide="calendar" class="w-3.5 h-3.5"></i>
                            <span>${formatDueDate(task.dueDate)}</span>
                        </div>
                    ` : ''}
                    ${task.category ? `
                        <div class="flex items-center gap-1.5 text-xs text-white/50">
                            <i data-lucide="tag" class="w-3.5 h-3.5"></i>
                            <span>${task.category}</span>
                        </div>
                    ` : ''}
                </div>
            </div>
        </td>

        <!-- Actions -->
        <td class="p-4 w-32">
            <div class="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                <button 
                    data-action="edit" 
                    class="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white/80 hover:text-white transition-all duration-200 hover:scale-105"
                    title="Edit task"
                >
                    <i data-lucide="edit-2" class="w-4 h-4"></i>
                </button>
                <button 
                    data-action="delete" 
                    class="p-2 rounded-lg bg-white/10 hover:bg-red-500/20 text-white/80 hover:text-red-400 transition-all duration-200 hover:scale-105"
                    title="Delete task"
                >
                    <i data-lucide="trash-2" class="w-4 h-4"></i>
                </button>
            </div>
        </td>
    </tr>
    `;
}

function createTaskBoardCardHTML(task) {
    const isCompleted = task.status === 'completed';
    return `
        <div data-task-id="${task.id}" class="bg-black border border-white/10 rounded-lg p-4 space-y-3 task-card hover:border-white/20 transition-all duration-200 group">
            <div class="flex justify-between items-start gap-3">
                <div class="flex items-start gap-3 flex-1">
                    <div class="w-1 h-16 rounded-full ${getPriorityColor(task.priority)} flex-shrink-0 mt-1"></div>
                    <div class="flex-1">
                        <h4 class="font-semibold text-[15px] ${isCompleted ? 'line-through text-white/40' : 'text-white/90'} mb-1">
                            ${task.title}
                        </h4>
                        ${task.description ? `
                            <p class="text-sm ${isCompleted ? 'line-through text-white/30' : 'text-white/50'}">
                                ${task.description.length > 80 ? task.description.substring(0, 80) + '...' : task.description}
                            </p>
                        ` : ''}
                    </div>
                </div>
                ${getPriorityBadge(task.priority)}
            </div>
            
            <div class="flex flex-wrap gap-2">
                ${getStatusBadge(task.status)}
                ${task.category ? `
                    <div class="flex items-center gap-1.5 text-xs text-white/50">
                        <i data-lucide="tag" class="w-3.5 h-3.5"></i>
                        <span>${task.category}</span>
                    </div>
                ` : ''}
            </div>
            
            <div class="flex justify-between items-center pt-3 border-t border-white/10 mt-3">
                ${task.dueDate ? `
                    <span class="text-xs ${getDueDateColor(task.dueDate)} flex items-center gap-1.5">
                        <i data-lucide="calendar" class="w-3.5 h-3.5"></i>
                        ${formatDueDate(task.dueDate)}
                    </span>
                ` : '<span class="text-xs text-white/40">No due date</span>'}
                
                <div class="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                    <button 
                        data-action="edit" 
                        class="p-1.5 rounded-md bg-white/10 hover:bg-white/20 text-white/80 hover:text-white transition-all"
                        title="Edit task"
                    >
                        <i data-lucide="edit-2" class="w-3.5 h-3.5"></i>
                    </button>
                    <button 
                        data-action="delete" 
                        class="p-1.5 rounded-md bg-white/10 hover:bg-red-500/20 text-white/80 hover:text-red-400 transition-all"
                        title="Delete task"
                    >
                        <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
                    </button>
                </div>
            </div>
        </div>
    `;
}

// --- Task Modal ---
export function openTaskModal(task = null) {
    const form = getEl('#task-form');
    form.reset();
    const statusField = getEl('.task-status-field');

    if (task) {
        // Edit mode
        statusField.style.display = 'block';
        getEl('#modal-title').textContent = 'Edit Task';
        getEl('#task-id').value = task.id;
        getEl('#task-title').value = task.title;
        getEl('#task-description').value = task.description;
        getEl('#task-due-date').value = task.dueDate;
        getEl('#task-priority').value = task.priority;
        getEl('#task-category').value = task.category;
        getEl('#task-status').value = task.status;
    } else {
        // New task mode
        statusField.style.display = 'none';
        getEl('#modal-title').textContent = 'New Task';
        getEl('#task-id').value = '';
        getEl('#task-priority').value = 'low';
        getEl('#task-status').value = 'todo';
    }

    getEl('#task-modal').classList.remove('hidden');
    animateModalOpen(getEl('#task-form'));
}

export function closeTaskModal() {
    animateModalClose(getEl('#task-form'), () => {
        getEl('#task-modal').classList.add('hidden');
    });
}

export function getTaskFormData() {
    return {
        title: getEl('#task-title').value.trim(),
        description: getEl('#task-description').value.trim(),
        dueDate: getEl('#task-due-date').value,
        priority: getEl('#task-priority').value,
        category: getEl('#task-category').value || null,
        status: getEl('#task-status').value,
    };
}

// --- Category Modal ---
export function openCategoryModal() {
    getEl('#category-form').reset();
    getEl('#category-modal').classList.remove('hidden');
    animateModalOpen(getEl('#category-form'));
}

export function closeCategoryModal() {
    animateModalClose(getEl('#category-form'), () => {
        getEl('#category-modal').classList.add('hidden');
    });
}

// --- Toast Notification ---
let toastTimer;
export function showToast(message, type = 'success') {
    const toast = getEl('#toast');
    const icon = getEl('#toast-icon');

    getEl('#toast-message').textContent = message;

    // Reset classes
    toast.classList.remove('bg-green-500/10', 'text-green-400', 'border-green-500/20', 'bg-red-500/10', 'text-red-400', 'border-red-500/20');
    icon.innerHTML = ''; // Clear icon

    if (type === 'success') {
        toast.classList.add('bg-green-500/10', 'text-green-400', 'border-green-500/20');
        icon.setAttribute('data-lucide', 'check-circle');
    } else if (type === 'error') {
        toast.classList.add('bg-red-500/10', 'text-red-400', 'border-red-500/20');
        icon.setAttribute('data-lucide', 'alert-circle');
    } else {
        icon.setAttribute('data-lucide', 'info');
    }

    lucide.createIcons();

    toast.classList.remove('translate-x-[calc(100%+3rem)]');

    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
        toast.classList.add('translate-x-[calc(100%+3rem)]');
    }, 3000);
}

export function toggleSidebarCollapse() {
    const sidebar = getEl('#sidebar');
    const mainContent = getEl('main');
    const collapseBtn = getEl('#sidebar-collapse-btn');
    const collapseBtnSvg = collapseBtn.querySelector('svg');

    sidebar.classList.toggle('collapsed');
    mainContent.classList.toggle('sidebar-collapsed');

    if (sidebar.classList.contains('collapsed')) {
        if (collapseBtnSvg) {
            collapseBtnSvg.style.transform = 'rotate(180deg)';
        }
    } else {
        if (collapseBtnSvg) {
            collapseBtnSvg.style.transform = 'rotate(0deg)';
        }
    }
}

// --- Delete Task Modal ---
export function openDeleteTaskModal(taskId) {
    getEl('#delete-task-modal').dataset.taskId = taskId;
    getEl('#delete-task-modal').classList.remove('hidden');
    animateModalOpen(getEl('#delete-task-modal').querySelector('.card'));
}

export function closeDeleteTaskModal() {
    animateModalClose(getEl('#delete-task-modal').querySelector('.card'), () => {
        getEl('#delete-task-modal').classList.add('hidden');
    });
}

// --- Delete Category Modal ---
export function openDeleteCategoryModal(categoryName) {
    getEl('#delete-category-name').textContent = categoryName;
    getEl('#delete-category-modal').classList.remove('hidden');
    animateModalOpen(getEl('#delete-category-modal').querySelector('.card'));
}

export function closeDeleteCategoryModal() {
    animateModalClose(getEl('#delete-category-modal').querySelector('.card'), () => {
        getEl('#delete-category-modal').classList.add('hidden');
    });
}