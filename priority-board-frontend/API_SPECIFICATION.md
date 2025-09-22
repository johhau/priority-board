# Priority Board API Specification

## Overview
This document outlines the REST API endpoints your Azure backend needs to implement for the Priority Board application.

## Base URL
```
http://your-azure-domain.com/api
```

## Database Schema

### Teams Table
```sql
CREATE TABLE teams (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    color VARCHAR(7) NOT NULL, -- hex color code
    members TEXT[] NOT NULL DEFAULT '{}', -- array of member names
    "order" INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### Tasks Table
```sql
CREATE TABLE tasks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255) NOT NULL,
    why TEXT NOT NULL,
    dependencies TEXT[] NOT NULL DEFAULT '{}', -- array of dependency strings
    estimated_weeks INTEGER NOT NULL,
    team_id UUID NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
    "order" INTEGER NOT NULL DEFAULT 0,
    priority VARCHAR(10) NOT NULL CHECK (priority IN ('high', 'medium', 'low')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

## API Endpoints

### Teams

#### GET /api/teams
Get all teams
```json
Response: [
  {
    "id": "uuid",
    "name": "string",
    "color": "#hex",
    "members": ["string"],
    "order": 0,
    "createdAt": "2024-01-01T00:00:00Z"
  }
]
```

#### POST /api/teams
Create a new team
```json
Request Body: {
  "name": "string",
  "color": "#hex",
  "members": ["string"],
  "order": 0
}

Response: {
  "id": "uuid",
  "name": "string",
  "color": "#hex",
  "members": ["string"],
  "order": 0,
  "createdAt": "2024-01-01T00:00:00Z"
}
```

#### PUT /api/teams/:id
Update a team
```json
Request Body: {
  "name": "string",
  "color": "#hex",
  "members": ["string"],
  "order": 0
}

Response: {
  "id": "uuid",
  "name": "string",
  "color": "#hex",
  "members": ["string"],
  "order": 0,
  "createdAt": "2024-01-01T00:00:00Z"
}
```

#### DELETE /api/teams/:id
Delete a team and all its tasks

#### PATCH /api/teams/:id/order
Update team order
```json
Request Body: {
  "order": 0
}

Response: {
  "id": "uuid",
  "name": "string",
  "color": "#hex",
  "members": ["string"],
  "order": 0,
  "createdAt": "2024-01-01T00:00:00Z"
}
```

### Tasks

#### GET /api/tasks
Get all tasks
```json
Response: [
  {
    "id": "uuid",
    "title": "string",
    "why": "string",
    "dependencies": ["string"],
    "estimatedWeeks": 0,
    "teamId": "uuid",
    "order": 0,
    "priority": "high|medium|low",
    "createdAt": "2024-01-01T00:00:00Z",
    "updatedAt": "2024-01-01T00:00:00Z"
  }
]
```

#### POST /api/tasks
Create a new task
```json
Request Body: {
  "title": "string",
  "why": "string",
  "dependencies": ["string"],
  "estimatedWeeks": 0,
  "teamId": "uuid",
  "order": 0,
  "priority": "high|medium|low"
}

Response: {
  "id": "uuid",
  "title": "string",
  "why": "string",
  "dependencies": ["string"],
  "estimatedWeeks": 0,
  "teamId": "uuid",
  "order": 0,
  "priority": "high|medium|low",
  "createdAt": "2024-01-01T00:00:00Z",
  "updatedAt": "2024-01-01T00:00:00Z"
}
```

#### PUT /api/tasks/:id
Update a task
```json
Request Body: {
  "title": "string",
  "why": "string",
  "dependencies": ["string"],
  "estimatedWeeks": 0,
  "teamId": "uuid",
  "order": 0,
  "priority": "high|medium|low"
}

Response: {
  "id": "uuid",
  "title": "string",
  "why": "string",
  "dependencies": ["string"],
  "estimatedWeeks": 0,
  "teamId": "uuid",
  "order": 0,
  "priority": "high|medium|low",
  "createdAt": "2024-01-01T00:00:00Z",
  "updatedAt": "2024-01-01T00:00:00Z"
}
```

#### DELETE /api/tasks/:id
Delete a task

#### PATCH /api/tasks/:id/order
Update task order and optionally move to different team
```json
Request Body: {
  "order": 0,
  "teamId": "uuid" // optional
}

Response: {
  "id": "uuid",
  "title": "string",
  "why": "string",
  "dependencies": ["string"],
  "estimatedWeeks": 0,
  "teamId": "uuid",
  "order": 0,
  "priority": "high|medium|low",
  "createdAt": "2024-01-01T00:00:00Z",
  "updatedAt": "2024-01-01T00:00:00Z"
}
```

## CORS Configuration
Make sure your Azure API allows CORS for your frontend domain:
```javascript
app.use(cors({
  origin: ['http://localhost:5173', 'https://your-frontend-domain.com'],
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
```

## Environment Variables
Set `VITE_API_URL` in your frontend environment to point to your Azure API:
```
VITE_API_URL=https://your-azure-api.azurewebsites.net/api
```

## Docker Setup Example
You can use this as a starting point for your Docker setup:

### Dockerfile (for Node.js backend)
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
EXPOSE 3000
CMD ["npm", "start"]
```

### docker-compose.yml
```yaml
version: '3.8'
services:
  frontend:
    build: ./frontend
    ports:
      - "80:80"
    environment:
      - VITE_API_URL=http://backend:3000/api
    depends_on:
      - backend

  backend:
    build: ./backend
    ports:
      - "3000:3000"
    environment:
      - DATABASE_URL=postgresql://user:password@db:5432/priority_board
    depends_on:
      - db

  db:
    image: postgres:15
    environment:
      - POSTGRES_DB=priority_board
      - POSTGRES_USER=user
      - POSTGRES_PASSWORD=password
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"

volumes:
  postgres_data:
```