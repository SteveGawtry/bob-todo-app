# Todo Application - REST API Documentation

## Base URL
```
http://localhost:5000
```

## API Endpoints

### 1. GET /api/todos
**Description:** Retrieve all todos

**Request:**
```http
GET /api/todos HTTP/1.1
Host: localhost:5000
```

**Response (200 OK):**
```json
[
  {
    "id": 1,
    "title": "Buy groceries",
    "description": "Milk, eggs, bread",
    "completed": false,
    "created_at": "2026-04-08T21:00:00.000000"
  },
  {
    "id": 2,
    "title": "Finish project",
    "description": "Complete the Flask todo app",
    "completed": true,
    "created_at": "2026-04-08T20:30:00.000000"
  }
]
```

**Error Response (500):**
```json
{
  "error": "Error message"
}
```

**Implementation Details:**
- Returns todos ordered by creation date (newest first)
- Returns empty array if no todos exist
- Includes proper error handling with try-catch

---

### 2. POST /api/todos
**Description:** Create a new todo

**Request:**
```http
POST /api/todos HTTP/1.1
Host: localhost:5000
Content-Type: application/json

{
  "title": "New Todo",
  "description": "Optional description",
  "completed": false
}
```

**Required Fields:**
- `title` (string, max 200 characters) - **Required**

**Optional Fields:**
- `description` (string) - Optional, defaults to empty string
- `completed` (boolean) - Optional, defaults to false

**Response (201 Created):**
```json
{
  "id": 3,
  "title": "New Todo",
  "description": "Optional description",
  "completed": false,
  "created_at": "2026-04-08T21:15:00.000000"
}
```

**Error Response (400 Bad Request):**
```json
{
  "error": "Title is required"
}
```

**Error Response (500):**
```json
{
  "error": "Error message"
}
```

**Implementation Details:**
- Validates that title is provided and not empty
- Auto-generates ID and timestamp
- Rolls back transaction on error
- Returns the created todo object

---

### 3. PUT /api/todos/<id>
**Description:** Update an existing todo

**Request:**
```http
PUT /api/todos/1 HTTP/1.1
Host: localhost:5000
Content-Type: application/json

{
  "title": "Updated Title",
  "description": "Updated description",
  "completed": true
}
```

**Optional Fields (at least one required):**
- `title` (string) - Cannot be empty if provided
- `description` (string)
- `completed` (boolean)

**Response (200 OK):**
```json
{
  "id": 1,
  "title": "Updated Title",
  "description": "Updated description",
  "completed": true,
  "created_at": "2026-04-08T21:00:00.000000"
}
```

**Error Response (404 Not Found):**
```json
{
  "error": "Todo not found"
}
```

**Error Response (400 Bad Request):**
```json
{
  "error": "Title cannot be empty"
}
```

**Error Response (500):**
```json
{
  "error": "Error message"
}
```

**Implementation Details:**
- Only updates fields that are provided in request
- Validates title is not empty if provided
- Returns 404 if todo doesn't exist
- Rolls back transaction on error
- Returns the updated todo object

---

### 4. DELETE /api/todos/<id>
**Description:** Delete a todo

**Request:**
```http
DELETE /api/todos/1 HTTP/1.1
Host: localhost:5000
```

**Response (200 OK):**
```json
{
  "message": "Todo deleted successfully"
}
```

**Error Response (404 Not Found):**
```json
{
  "error": "Todo not found"
}
```

**Error Response (500):**
```json
{
  "error": "Error message"
}
```

**Implementation Details:**
- Returns 404 if todo doesn't exist
- Permanently deletes the todo from database
- Rolls back transaction on error
- Returns success message

---

## Error Handling

### Global Error Handlers

**404 Not Found:**
```json
{
  "error": "Not found"
}
```

**500 Internal Server Error:**
```json
{
  "error": "Internal server error"
}
```

### Error Handling Features:
- ✅ Try-catch blocks on all endpoints
- ✅ Database rollback on errors
- ✅ Proper HTTP status codes
- ✅ Descriptive error messages
- ✅ Global error handlers for 404 and 500

---

## Testing with cURL

### Create a Todo
```bash
curl -X POST http://localhost:5000/api/todos \
  -H "Content-Type: application/json" \
  -d '{"title": "Test Todo", "description": "Testing the API"}'
```

### Get All Todos
```bash
curl http://localhost:5000/api/todos
```

### Get Single Todo
```bash
curl http://localhost:5000/api/todos/1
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

---

## Testing with Python

```python
import requests

BASE_URL = "http://localhost:5000/api/todos"

# Create a todo
response = requests.post(BASE_URL, json={
    "title": "Test Todo",
    "description": "Testing with Python"
})
print(response.json())

# Get all todos
response = requests.get(BASE_URL)
print(response.json())

# Update a todo
response = requests.put(f"{BASE_URL}/1", json={
    "completed": True
})
print(response.json())

# Delete a todo
response = requests.delete(f"{BASE_URL}/1")
print(response.json())
```

---

## CORS Configuration

CORS is enabled for all `/api/*` endpoints with:
```python
CORS(app, resources={r"/api/*": {"origins": "*"}})
```

This allows the frontend to make requests from any origin during development.

**Note:** For production, restrict origins to your specific domain:
```python
CORS(app, resources={r"/api/*": {"origins": "https://yourdomain.com"}})
```

---

## Database Schema

The API uses SQLAlchemy ORM with the following Todo model:

```python
class Todo(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text, nullable=True)
    completed = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
```

---

## Response Format

All responses are in JSON format with appropriate HTTP status codes:

- `200 OK` - Successful GET, PUT, DELETE
- `201 Created` - Successful POST
- `400 Bad Request` - Invalid input/validation error
- `404 Not Found` - Resource not found
- `500 Internal Server Error` - Server error

---

## Implementation Summary

✅ **GET /api/todos** - List all todos (lines 26-33)
✅ **POST /api/todos** - Create new todo (lines 46-69)
✅ **PUT /api/todos/<id>** - Update todo (lines 71-98)
✅ **DELETE /api/todos/<id>** - Delete todo (lines 100-114)
✅ **Error Handling** - Comprehensive error handling (lines 116-124)
✅ **CORS Enabled** - Cross-origin requests allowed (line 15)
✅ **JSON Responses** - All responses in JSON format
✅ **Input Validation** - Title validation and error messages
✅ **Database Transactions** - Proper commit/rollback handling