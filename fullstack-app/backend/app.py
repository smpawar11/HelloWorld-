#!/usr/bin/env python3

from flask import Flask, request, jsonify
from flask_cors import CORS
import psycopg2
import os
import time
from datetime import datetime

app = Flask(__name__)
CORS(app)  # Enable CORS for frontend communication

# Database connection with retry logic
def get_db_connection():
    for i in range(10):
        try:
            conn = psycopg2.connect(
                host=os.environ.get('DB_HOST', 'database'),
                database=os.environ.get('DB_NAME', 'taskdb'),
                user=os.environ.get('DB_USER', 'postgres'),
                password=os.environ.get('DB_PASSWORD', 'password'),
                port=5432
            )
            return conn
        except psycopg2.OperationalError as e:
            print(f"Database connection attempt {i+1} failed: {e}")
            time.sleep(2)
    raise Exception("Could not connect to database after 10 attempts")

def init_db():
    """Initialize database tables"""
    conn = get_db_connection()
    cur = conn.cursor()
    cur.execute('''
        CREATE TABLE IF NOT EXISTS tasks (
            id SERIAL PRIMARY KEY,
            title VARCHAR(255) NOT NULL,
            description TEXT,
            completed BOOLEAN DEFAULT FALSE,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    conn.commit()
    cur.close()
    conn.close()
    print("Database initialized successfully")

@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({"status": "healthy", "service": "backend"})

@app.route('/api/tasks', methods=['GET'])
def get_tasks():
    """Get all tasks"""
    try:
        conn = get_db_connection()
        cur = conn.cursor()
        cur.execute('SELECT id, title, description, completed, created_at FROM tasks ORDER BY created_at DESC')
        tasks = cur.fetchall()
        cur.close()
        conn.close()
        
        task_list = []
        for task in tasks:
            task_list.append({
                'id': task[0],
                'title': task[1],
                'description': task[2],
                'completed': task[3],
                'created_at': task[4].isoformat() if task[4] else None
            })
        
        return jsonify(task_list)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/tasks', methods=['POST'])
def create_task():
    """Create a new task"""
    try:
        data = request.get_json()
        title = data.get('title')
        description = data.get('description', '')
        
        if not title:
            return jsonify({'error': 'Title is required'}), 400
        
        conn = get_db_connection()
        cur = conn.cursor()
        cur.execute(
            'INSERT INTO tasks (title, description) VALUES (%s, %s) RETURNING id, title, description, completed, created_at',
            (title, description)
        )
        task = cur.fetchone()
        conn.commit()
        cur.close()
        conn.close()
        
        new_task = {
            'id': task[0],
            'title': task[1],
            'description': task[2],
            'completed': task[3],
            'created_at': task[4].isoformat() if task[4] else None
        }
        
        return jsonify(new_task), 201
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/tasks/<int:task_id>', methods=['PUT'])
def update_task(task_id):
    """Update a task"""
    try:
        data = request.get_json()
        completed = data.get('completed')
        
        conn = get_db_connection()
        cur = conn.cursor()
        cur.execute(
            'UPDATE tasks SET completed = %s WHERE id = %s RETURNING id, title, description, completed, created_at',
            (completed, task_id)
        )
        task = cur.fetchone()
        conn.commit()
        cur.close()
        conn.close()
        
        if not task:
            return jsonify({'error': 'Task not found'}), 404
        
        updated_task = {
            'id': task[0],
            'title': task[1],
            'description': task[2],
            'completed': task[3],
            'created_at': task[4].isoformat() if task[4] else None
        }
        
        return jsonify(updated_task)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/tasks/<int:task_id>', methods=['DELETE'])
def delete_task(task_id):
    """Delete a task"""
    try:
        conn = get_db_connection()
        cur = conn.cursor()
        cur.execute('DELETE FROM tasks WHERE id = %s RETURNING id', (task_id,))
        deleted = cur.fetchone()
        conn.commit()
        cur.close()
        conn.close()
        
        if not deleted:
            return jsonify({'error': 'Task not found'}), 404
        
        return jsonify({'message': 'Task deleted successfully'})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == "__main__":
    print("Starting backend server...")
    init_db()
    app.run(host='0.0.0.0', port=5000, debug=True)
