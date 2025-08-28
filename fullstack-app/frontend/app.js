class TaskManager {
    constructor() {
        this.apiUrl = 'http://localhost:5001/api';
        this.tasks = [];
        this.init();
    }

    async init() {
        this.bindEvents();
        await this.checkBackendHealth();
        await this.loadTasks();
    }

    bindEvents() {
        const form = document.getElementById('task-form');
        form.addEventListener('submit', (e) => this.handleSubmit(e));
    }

    async checkBackendHealth() {
        const statusElement = document.getElementById('backend-status');
        try {
            console.log('Attempting to connect to:', this.apiUrl + '/health');
            const response = await fetch(`${this.apiUrl}/health`);
            console.log('Response status:', response.status);
            if (response.ok) {
                const data = await response.json();
                console.log('Backend response:', data);
                statusElement.innerHTML = '✅ Backend connected successfully';
                statusElement.style.background = '#d4edda';
                statusElement.style.color = '#155724';
            } else {
                throw new Error(`Backend responded with status: ${response.status}`);
            }
        } catch (error) {
            console.error('Backend connection error:', error);
            statusElement.innerHTML = `❌ Backend connection failed: ${error.message}`;
            statusElement.style.background = '#f8d7da';
            statusElement.style.color = '#721c24';
        }
    }

    async loadTasks() {
        const container = document.getElementById('tasks-container');
        
        try {
            const response = await fetch(`${this.apiUrl}/tasks`);
            if (!response.ok) {
                throw new Error('Failed to load tasks');
            }
            
            this.tasks = await response.json();
            this.renderTasks();
        } catch (error) {
            container.innerHTML = `
                <div class="error">
                    Failed to load tasks: ${error.message}
                </div>
            `;
        }
    }

    renderTasks() {
        const container = document.getElementById('tasks-container');
        
        if (this.tasks.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <h3>No tasks yet!</h3>
                    <p>Add your first task above to get started.</p>
                </div>
            `;
            return;
        }

        container.innerHTML = this.tasks.map(task => `
            <div class="task-item ${task.completed ? 'completed' : ''}">
                <div class="task-title">${this.escapeHtml(task.title)}</div>
                <div class="task-description">${this.escapeHtml(task.description || '')}</div>
                <div class="task-actions">
                    <button 
                        class="btn btn-small ${task.completed ? 'btn-secondary' : 'btn-success'}" 
                        onclick="taskManager.toggleTask(${task.id}, ${!task.completed})"
                    >
                        ${task.completed ? 'Mark Incomplete' : 'Mark Complete'}
                    </button>
                    <button 
                        class="btn btn-small btn-danger" 
                        onclick="taskManager.deleteTask(${task.id})"
                    >
                        Delete
                    </button>
                </div>
            </div>
        `).join('');
    }

    async handleSubmit(e) {
        e.preventDefault();
        
        const submitBtn = document.getElementById('submit-btn');
        const titleInput = document.getElementById('title');
        const descriptionInput = document.getElementById('description');
        
        const title = titleInput.value.trim();
        const description = descriptionInput.value.trim();
        
        if (!title) {
            alert('Please enter a task title');
            return;
        }

        submitBtn.disabled = true;
        submitBtn.textContent = 'Adding...';

        try {
            const response = await fetch(`${this.apiUrl}/tasks`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ title, description }),
            });

            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.error || 'Failed to create task');
            }

            // Clear form
            titleInput.value = '';
            descriptionInput.value = '';
            
            // Reload tasks
            await this.loadTasks();
            
        } catch (error) {
            alert(`Error: ${error.message}`);
        } finally {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Add Task';
        }
    }

    async toggleTask(taskId, completed) {
        try {
            const response = await fetch(`${this.apiUrl}/tasks/${taskId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ completed }),
            });

            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.error || 'Failed to update task');
            }

            await this.loadTasks();
        } catch (error) {
            alert(`Error: ${error.message}`);
        }
    }

    async deleteTask(taskId) {
        if (!confirm('Are you sure you want to delete this task?')) {
            return;
        }

        try {
            const response = await fetch(`${this.apiUrl}/tasks/${taskId}`, {
                method: 'DELETE',
            });

            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.error || 'Failed to delete task');
            }

            await this.loadTasks();
        } catch (error) {
            alert(`Error: ${error.message}`);
        }
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Initialize the task manager when the page loads
const taskManager = new TaskManager();
