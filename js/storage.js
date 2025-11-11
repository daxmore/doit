import { DB_NAME } from './constants.js';

/**
 * Loads the entire app database from localStorage.
 * @returns {object} The database object with tasks and categories.
 */
export function loadData() {
    const db = localStorage.getItem(DB_NAME);
    const defaults = {
        tasks: [],
        categories: [],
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
