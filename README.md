# Todo Application

A simple todo application built with Flask backend and vanilla JavaScript frontend.

## Features

- ✅ Create new todos with title and description
- ✅ View all todos
- ✅ Mark todos as complete/incomplete
- ✅ Edit existing todos
- ✅ Delete todos
- ✅ Persistent storage with SQLite

## Technology Stack

### Backend
- Flask 3.0.0
- Flask-SQLAlchemy 3.1.1
- Flask-CORS 4.0.0
- SQLite

### Frontend
- Vanilla JavaScript (ES6+)
- HTML5
- CSS3

## Project Structure

```
todo-app/
├── app.py                 # Main Flask application
├── models.py              # Database models
├── database.py            # Database initialization
├── requirements.txt       # Python dependencies
├── .gitignore            # Git ignore file
├── static/
│   ├── css/
│   │   └── style.css     # Application styles
│   └── js/
│       └── app.js        # Frontend JavaScript
├── templates/
│   └── index.html        # Main HTML template
└── instance/
    └── todos.db          # SQLite database (auto-generated)
```

## Setup Instructions

### 1. Clone or Download the Project

```bash
cd todo-app
```

### 2. Create Virtual Environment

```bash
# Create virtual environment
python3 -m venv venv

# Activate virtual environment
# On macOS/Linux:
source venv/bin/activate

# On Windows:
venv\Scripts\activate
```

### 3. Install Dependencies

```bash
pip install -r requirements.txt
```

### 4. Run the Application

```bash
python app.py
```

The application will start on `http://localhost:5000`

### 5. Access the Application

Open your web browser and navigate to:
```
http://localhost:5000
```

## API Endpoints

| Method | Endpoint | Description | Request Body |
|--------|----------|-------------|--------------|
| GET | `/api/todos` | Get all todos | None |
| GET | `/api/todos/<id>` | Get single todo | None |
| POST | `/api/todos` | Create new todo | `{title, description?}` |
| PUT | `/api/todos/<id>` | Update todo | `{title?, description?, completed?}` |
| DELETE | `/api/todos/<id>` | Delete todo | None |

## Database Schema

### Todo Model

| Field | Type | Description |
|-------|------|-------------|
| id | Integer | Primary key (auto-increment) |
| title | String(200) | Todo title (required) |
| description | Text | Todo description (optional) |
| completed | Boolean | Completion status (default: False) |
| created_at | DateTime | Creation timestamp |

## Usage Examples

### Create a Todo
```bash
curl -X POST http://localhost:5000/api/todos \
  -H "Content-Type: application/json" \
  -d '{"title": "Buy groceries", "description": "Milk, eggs, bread"}'
```

### Get All Todos
```bash
curl http://localhost:5000/api/todos
```

### Update a Todo
```bash
curl -X PUT http://localhost:5000/api/todos/1 \
  -H "Content-Type: application/json" \
  -d '{"completed": true}'
```

### Delete a Todo
```bash
curl -X DELETE http://localhost:5000/api/todos/1
```

## Development

### Running in Debug Mode

The application runs in debug mode by default when using `python app.py`. This enables:
- Auto-reload on code changes
- Detailed error messages
- Interactive debugger

### Database Management

The database is automatically created when you first run the application. The SQLite database file is stored in `instance/todos.db`.

To reset the database, simply delete the `instance/todos.db` file and restart the application.

## Troubleshooting

### Port Already in Use

If port 5000 is already in use, you can change it in `app.py`:
```python
app.run(debug=True, host='0.0.0.0', port=5001)  # Change to any available port
```

### Import Errors

Make sure you've activated the virtual environment and installed all dependencies:
```bash
source venv/bin/activate  # or venv\Scripts\activate on Windows
pip install -r requirements.txt
```

### Database Errors

If you encounter database errors, try deleting the `instance/todos.db` file and restarting the application to create a fresh database.

## Future Enhancements

- Add user authentication
- Implement due dates
- Add categories/tags
- Enable search and filtering
- Add priority levels
- Implement drag-and-drop reordering

## License

This project is open source and available for educational purposes.