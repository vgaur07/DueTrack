# DueTrack – Task & Deadline Management System

## Project Overview

DueTrack is a MERN stack web application designed to help users organize tasks, manage deadlines, and track their progress from a single dashboard.

It provides a simple interface to create, update, delete, search, and filter tasks while keeping track of priorities, categories, statuses, and overdue deadlines.

## Features

- **Task Management:** Create, edit, and delete tasks.
- **Task Details:** Add a title, description, due date, category, priority, and status.
- **Dashboard:** View total, pending, completed, and overdue task counts.
- **Search:** Find tasks using their titles.
- **Filters:** Filter tasks by status, priority, and category.
- **Overdue Detection:** Automatically identify tasks that have passed their due date and are not completed.
- **Database Storage:** Store task information in MongoDB.
- **User Interface:** Custom date picker and dropdown menus.

## Technology Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend user interface |
| Node.js | Backend runtime |
| Express.js | REST API development |
| MongoDB Atlas | Cloud database |
| Mongoose | MongoDB object modelling |
| CSS | Styling and layout |
| Vite | Frontend development server |

## Project Structure

```text
DueTrack/
├── backend/
│   ├── models/
│   │   └── Task.js
│   ├── routes/
│   │   └── taskRoutes.js
│   ├── .env
│   ├── .gitignore
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── main.jsx
│   └── package.json
│
└── README.md
```

## Installation and Setup

### Prerequisites

- Node.js and npm
- MongoDB Atlas account
- Git

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd DueTrack
```

### 2. Set up the backend

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
```

Start the backend:

```bash
npm run dev
```

The backend runs at:

`http://localhost:5000`

### 3. Set up the frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL displayed by Vite, usually:

`http://localhost:5173`

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/tasks` | Retrieve all tasks |
| POST | `/api/tasks` | Create a new task |
| PUT | `/api/tasks/:id` | Update an existing task |
| DELETE | `/api/tasks/:id` | Delete a task |

## Task Fields

Each task contains:

- Title
- Description
- Due date
- Category: Work, Personal, Projects, Other
- Priority: Low, Medium, High
- Status: Pending, In Progress, Completed

## Testing

The backend API endpoints were tested using Thunder Client.

The application was manually tested for:

- Creating and retrieving tasks
- Editing and updating tasks
- Deleting tasks
- Searching for tasks
- Applying individual and combined filters
- Clearing filters
- Displaying overdue tasks
- Saving and displaying task descriptions

## AI-Assisted Development Experience – Code0

Code0, the VS Code AI coding assistant, was used during development to assist with parts of the application.

Some activities included:

1. **Backend setup:** Assistance with the initial Express server structure and MongoDB connection.
2. **Database and API development:** Assistance with the task model and CRUD API implementation.
3. **Frontend development:** Assistance with the React dashboard and task management interface.
4. **Debugging and improvements:** Assistance with resolving implementation issues and improving the user interface.

Generated code and changes were reviewed and tested during development. API functionality was independently checked using Thunder Client, and frontend features were tested through the browser.

## Future Improvements

- User authentication and individual accounts.
- Task reminders and notifications.
- Calendar-based task viewing.
- Improved dashboard analytics.

## Conclusion

DueTrack provides a straightforward solution for managing everyday tasks and deadlines. The project demonstrates the integration of React, Express, Node.js, and MongoDB to build a full-stack web application.

## Application Screenshots

### Dashboard
![DueTrack Dashboard](screenshots/dashboard.png)

### Task Creation Form
![Task Form](screenshots/task-form.png)

### Search and Filters
![Search and Filters](screenshots/search-filters.png)

## AI-Assisted Development Experience – Code0

Code0, an AI coding assistant integrated into VS Code, was used during the development of DueTrack.

### Activities performed with Code0

1. **Backend Setup:** Assisted with setting up the Express server and MongoDB connection. The server startup and database connection were independently verified.

2. **REST API Development:** Assisted with implementing CRUD operations for task management. GET, POST, PUT and DELETE endpoints were tested using Thunder Client.

3. **Frontend Development:** Assisted with developing the React dashboard and task management interface. The application was checked in the browser.

4. **UI Improvements:** Assisted with improving the task form, dropdowns, date picker and dashboard styling. Changes were manually verified.

5. **Debugging and Feature Improvements:** Assisted with troubleshooting MongoDB connection issues and implementing search, filters, overdue detection and task descriptions. These features were tested in the application.

### Learning Outcome

The development process helped me understand how AI coding assistants can support full-stack development. I learned the importance of reviewing generated code, testing APIs, debugging errors and independently verifying application functionality.
