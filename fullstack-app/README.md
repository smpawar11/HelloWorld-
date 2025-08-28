# 🐋 Docker Fullstack Task Manager

A complete fullstack application demonstrating Docker containerization with separate containers for:
- **Frontend**: Nginx serving HTML/CSS/JavaScript
- **Backend**: Python Flask API
- **Database**: PostgreSQL

## 📁 Project Structure

```
fullstack-app/
├── docker-compose.yml          # Orchestrates all services
├── README.md                   # This file
├── backend/                    # Python Flask API
│   ├── app.py                 # Main Flask application
│   ├── requirements.txt       # Python dependencies
│   └── Dockerfile            # Backend container config
└── frontend/                  # Static web frontend
    ├── index.html            # Main HTML page
    ├── app.js                # Frontend JavaScript
    ├── nginx.conf            # Nginx configuration
    └── Dockerfile            # Frontend container config
```

## 🚀 Quick Start

### Prerequisites
- Docker installed
- Docker Compose installed

### 1. Start the Application

```bash
# Navigate to the fullstack-app directory
cd fullstack-app

# Start all services
docker-compose up -d
```

This command will:
- Create a PostgreSQL database container
- Build and start the Python Flask backend
- Build and start the Nginx frontend
- Set up networking between containers

### 2. Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000/api/health
- **Database**: localhost:5432 (if you want to connect directly)

### 3. Stop the Application

```bash
docker-compose down
```

To also remove volumes (delete all data):
```bash
docker-compose down -v
```

## 🔧 Development

### View Logs

```bash
# All services
docker-compose logs

# Specific service
docker-compose logs backend
docker-compose logs frontend
docker-compose logs database
```

### Rebuild After Changes

```bash
# Rebuild all services
docker-compose up --build

# Rebuild specific service
docker-compose up --build backend
```

### Execute Commands in Containers

```bash
# Access backend container shell
docker-compose exec backend /bin/bash

# Access database
docker-compose exec database psql -U postgres -d taskdb
```

## 📋 API Endpoints

The backend exposes these REST API endpoints:

- `GET /api/health` - Health check
- `GET /api/tasks` - Get all tasks
- `POST /api/tasks` - Create a new task
- `PUT /api/tasks/{id}` - Update a task (mark complete/incomplete)
- `DELETE /api/tasks/{id}` - Delete a task

## 🏗 Container Architecture

### Frontend Container
- **Base Image**: nginx:alpine
- **Port**: 3000 → 80
- **Purpose**: Serves static HTML/CSS/JS files
- **Features**: CORS enabled for API calls

### Backend Container
- **Base Image**: python:3.11-slim
- **Port**: 5000
- **Purpose**: REST API server
- **Dependencies**: Flask, Flask-CORS, psycopg2

### Database Container
- **Base Image**: postgres:13-alpine
- **Port**: 5432
- **Purpose**: Data persistence
- **Features**: Health checks, volume mounting

## 🌐 Networking

All containers communicate through a custom Docker network (`app-network`):
- Frontend calls backend API on `http://backend:5000`
- Backend connects to database on `database:5432`
- Host machine accesses services via exposed ports

## 💾 Data Persistence

- Database data is stored in a Docker volume (`postgres_data`)
- Data persists between container restarts
- Use `docker-compose down -v` to remove all data

## 🔍 Troubleshooting

### Backend Connection Issues
```bash
# Check if backend container is running
docker-compose ps

# View backend logs
docker-compose logs backend

# Check database connection
docker-compose exec backend python -c "import psycopg2; print('DB connection OK')"
```

### Frontend Not Loading
```bash
# Check nginx logs
docker-compose logs frontend

# Verify frontend container is running
docker-compose ps frontend
```

### Database Issues
```bash
# Check database logs
docker-compose logs database

# Access database directly
docker-compose exec database psql -U postgres -d taskdb
```

## 🎯 Learning Objectives

This project demonstrates:

1. **Multi-container Applications**: Multiple services working together
2. **Container Networking**: Inter-container communication
3. **Docker Compose**: Service orchestration
4. **Volume Management**: Data persistence
5. **Environment Variables**: Configuration management
6. **Health Checks**: Service monitoring
7. **Port Mapping**: External access to services
8. **Dependency Management**: Service startup order

## 🚀 Next Steps

Try these modifications to learn more:

1. **Add Redis caching**: Cache API responses
2. **Add reverse proxy**: Use Nginx as API gateway
3. **Environment configs**: Create dev/staging/prod environments
4. **Monitoring**: Add Prometheus/Grafana containers
5. **Load balancing**: Run multiple backend instances
6. **SSL/HTTPS**: Add certificate management
7. **CI/CD**: Automate building and deployment

## 📝 Notes

- Backend includes retry logic for database connections
- Frontend has error handling for API failures
- All containers use Alpine Linux for smaller image sizes
- CORS is configured for cross-origin requests
- Database uses health checks to ensure proper startup order
