import { loadData, saveTasks } from './storage.js';

export async function getTasks() {
    const { tasks } = loadData();
    return tasks;
}

export async function updateTask(updatedTask) {
    const { tasks } = loadData();
    const taskIndex = tasks.findIndex(task => task.id === updatedTask.id);
    if (taskIndex !== -1) {
        tasks[taskIndex] = updatedTask;
        saveTasks(tasks);
    }
    return updatedTask;
}
