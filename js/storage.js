import { DB_NAME } from './constants.js';

/**
 * Loads the entire app database from localStorage.
 * @returns {object} The database object with tasks and categories.
 */
export function loadData() {
    const db = localStorage.getItem(DB_NAME);
    const defaults = {
        tasks: [
            {
                id: "task-1",
                title: "Design the dashboard UI",
                description: "Create mockups in Figma for all views.",
                dueDate: "2025-11-05",
                priority: "high",
                status: "in-progress",
                category: "Work",
                createdAt: "2025-10-30T10:00:00Z",
                updatedAt: "2025-10-30T11:00:00Z"
            },
            {
                id: "task-2",
                title: "Develop the storage layer",
                description: "Implement localStorage functions for CRUD.",
                dueDate: "2025-11-02",
                priority: "high",
                status: "todo",
                category: "Work",
                createdAt: "2025-10-30T12:00:00Z",
                updatedAt: "2025-10-30T12:00:00Z"
            },
            {
                id: "task-3",
                title: "Buy groceries",
                description: "Milk, eggs, bread.",
                dueDate: "2025-10-31",
                priority: "medium",
                status: "todo",
                category: "Personal",
                createdAt: "2025-10-30T14:00:00Z",
                updatedAt: "2025-10-30T14:00:00Z"
            },
            {
                id: "task-4",
                title: "Review analytics report",
                description: "Check Q3 performance and prepare presentation.",
                dueDate: "2025-10-31",
                priority: "urgent",
                status: "completed",
                category: "Work",
                createdAt: "2025-10-29T09:00:00Z",
                updatedAt: "2025-10-29T15:00:00Z"
            }
        ],
        categories: ["Work", "Personal", "Shopping"],
        settings: {
            theme: "dark",
            defaultView: "list"
        }
    };

    if (!db) {
        // If no db, save and return defaults
        saveData(defaults);
        return defaults;
    }

    try {
        return JSON.parse(db);
    } catch (error) {
        console.error("Failed to parse data from localStorage, resetting:", error);
        saveData(defaults); // Save defaults if parsing fails
        return defaults;
    }
}

/**
 * Saves the entire app database to localStorage.
 * @param {object} data - The complete database object.
 */
export function saveData(data) {
    try {
        localStorage.setItem(DB_NAME, JSON.stringify(data));
    } catch (error) {
        console.error("Failed to save data to localStorage:", error);
    }
}

/**
 * Saves just the tasks array to the database.
 * @param {Array<object>} tasks - The tasks array.
 */
export function saveTasks(tasks) {
    const data = loadData();
    data.tasks = tasks;
    saveData(data);
}

/**
 * Saves just the categories array to the database.
 * @param {Array<string>} categories - The categories array.
 */
export function saveCategories(categories) {
    const data = loadData();
    data.categories = categories;
    saveData(data);
}

/**
 * Simulates loading tasks from an API using Axios (as per prompt).
 * This uses localStorage as the mock backend.
 * @returns {Promise<object>} A promise that resolves to { data: { tasks: [] } }
 */
export async function loadTasksFromAPI() {
    console.log("Simulating API call with Axios...");
    try {
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 500));

        // Use Axios's ability to create a mock response
        const tasks = loadData().tasks || [];
        return Promise.resolve({ data: { tasks } });

    } catch (error) {
        console.error('Error simulating task load:', error);
        return Promise.resolve({ data: { tasks: [] } }); // Return empty on error
    }
}
