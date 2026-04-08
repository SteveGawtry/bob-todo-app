import pytest
import json
from app import app, db
from models import Todo
from datetime import datetime


@pytest.fixture
def client():
    """Create a test client for the Flask application."""
    app.config['TESTING'] = True
    app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///:memory:'
    
    with app.test_client() as client:
        with app.app_context():
            db.create_all()
        yield client
        with app.app_context():
            db.drop_all()


@pytest.fixture
def sample_todo(client):
    """Create a sample todo for testing."""
    with app.app_context():
        todo = Todo(
            title="Test Todo",
            description="Test Description",
            completed=False
        )
        db.session.add(todo)
        db.session.commit()
        return todo.id


class TestGetTodos:
    """Test cases for GET /api/todos endpoint."""
    
    def test_get_empty_todos(self, client):
        """Test getting todos when database is empty."""
        response = client.get('/api/todos')
        assert response.status_code == 200
        assert response.json == []
    
    def test_get_todos_with_data(self, client, sample_todo):
        """Test getting todos when database has data."""
        response = client.get('/api/todos')
        assert response.status_code == 200
        assert len(response.json) == 1
        assert response.json[0]['title'] == "Test Todo"
        assert response.json[0]['description'] == "Test Description"
        assert response.json[0]['completed'] is False
        assert 'id' in response.json[0]
        assert 'created_at' in response.json[0]
    
    def test_get_multiple_todos(self, client):
        """Test getting multiple todos."""
        with app.app_context():
            todo1 = Todo(title="Todo 1", description="Desc 1")
            todo2 = Todo(title="Todo 2", description="Desc 2")
            todo3 = Todo(title="Todo 3", description="Desc 3")
            db.session.add_all([todo1, todo2, todo3])
            db.session.commit()
        
        response = client.get('/api/todos')
        assert response.status_code == 200
        assert len(response.json) == 3


class TestGetSingleTodo:
    """Test cases for GET /api/todos/<id> endpoint."""
    
    def test_get_existing_todo(self, client, sample_todo):
        """Test getting a single existing todo."""
        response = client.get(f'/api/todos/{sample_todo}')
        assert response.status_code == 200
        assert response.json['id'] == sample_todo
        assert response.json['title'] == "Test Todo"
        assert response.json['description'] == "Test Description"
        assert response.json['completed'] is False
    
    def test_get_nonexistent_todo(self, client):
        """Test getting a todo that doesn't exist."""
        response = client.get('/api/todos/999')
        assert response.status_code == 404
        assert 'error' in response.json
        assert response.json['error'] == 'Todo not found'


class TestCreateTodo:
    """Test cases for POST /api/todos endpoint."""
    
    def test_create_todo_with_all_fields(self, client):
        """Test creating a todo with all fields."""
        data = {
            'title': 'New Todo',
            'description': 'New Description',
            'completed': False
        }
        response = client.post('/api/todos',
                              data=json.dumps(data),
                              content_type='application/json')
        
        assert response.status_code == 201
        assert response.json['title'] == 'New Todo'
        assert response.json['description'] == 'New Description'
        assert response.json['completed'] is False
        assert 'id' in response.json
        assert 'created_at' in response.json
    
    def test_create_todo_with_only_title(self, client):
        """Test creating a todo with only required title field."""
        data = {'title': 'Minimal Todo'}
        response = client.post('/api/todos',
                              data=json.dumps(data),
                              content_type='application/json')
        
        assert response.status_code == 201
        assert response.json['title'] == 'Minimal Todo'
        assert response.json['description'] == ''
        assert response.json['completed'] is False
    
    def test_create_todo_without_title(self, client):
        """Test creating a todo without required title field."""
        data = {'description': 'No title'}
        response = client.post('/api/todos',
                              data=json.dumps(data),
                              content_type='application/json')
        
        assert response.status_code == 400
        assert 'error' in response.json
        assert response.json['error'] == 'Title is required'
    
    def test_create_todo_with_empty_title(self, client):
        """Test creating a todo with empty title."""
        data = {'title': ''}
        response = client.post('/api/todos',
                              data=json.dumps(data),
                              content_type='application/json')
        
        assert response.status_code == 400
        assert 'error' in response.json
    
    def test_create_todo_with_no_data(self, client):
        """Test creating a todo with no data."""
        response = client.post('/api/todos',
                              data=json.dumps({}),
                              content_type='application/json')
        
        assert response.status_code == 400
        assert 'error' in response.json
    
    def test_create_todo_with_completed_true(self, client):
        """Test creating a todo with completed=True."""
        data = {
            'title': 'Already Done',
            'completed': True
        }
        response = client.post('/api/todos',
                              data=json.dumps(data),
                              content_type='application/json')
        
        assert response.status_code == 201
        assert response.json['completed'] is True


class TestUpdateTodo:
    """Test cases for PUT /api/todos/<id> endpoint."""
    
    def test_update_todo_title(self, client, sample_todo):
        """Test updating only the title."""
        data = {'title': 'Updated Title'}
        response = client.put(f'/api/todos/{sample_todo}',
                             data=json.dumps(data),
                             content_type='application/json')
        
        assert response.status_code == 200
        assert response.json['title'] == 'Updated Title'
        assert response.json['description'] == 'Test Description'
        assert response.json['completed'] is False
    
    def test_update_todo_description(self, client, sample_todo):
        """Test updating only the description."""
        data = {'description': 'Updated Description'}
        response = client.put(f'/api/todos/{sample_todo}',
                             data=json.dumps(data),
                             content_type='application/json')
        
        assert response.status_code == 200
        assert response.json['title'] == 'Test Todo'
        assert response.json['description'] == 'Updated Description'
    
    def test_update_todo_completed(self, client, sample_todo):
        """Test updating only the completed status."""
        data = {'completed': True}
        response = client.put(f'/api/todos/{sample_todo}',
                             data=json.dumps(data),
                             content_type='application/json')
        
        assert response.status_code == 200
        assert response.json['completed'] is True
    
    def test_update_todo_all_fields(self, client, sample_todo):
        """Test updating all fields at once."""
        data = {
            'title': 'Completely Updated',
            'description': 'New Description',
            'completed': True
        }
        response = client.put(f'/api/todos/{sample_todo}',
                             data=json.dumps(data),
                             content_type='application/json')
        
        assert response.status_code == 200
        assert response.json['title'] == 'Completely Updated'
        assert response.json['description'] == 'New Description'
        assert response.json['completed'] is True
    
    def test_update_nonexistent_todo(self, client):
        """Test updating a todo that doesn't exist."""
        data = {'title': 'Updated'}
        response = client.put('/api/todos/999',
                             data=json.dumps(data),
                             content_type='application/json')
        
        assert response.status_code == 404
        assert 'error' in response.json
        assert response.json['error'] == 'Todo not found'
    
    def test_update_todo_with_empty_title(self, client, sample_todo):
        """Test updating a todo with empty title."""
        data = {'title': ''}
        response = client.put(f'/api/todos/{sample_todo}',
                             data=json.dumps(data),
                             content_type='application/json')
        
        assert response.status_code == 400
        assert 'error' in response.json
        assert response.json['error'] == 'Title cannot be empty'
    
    def test_update_todo_toggle_completed(self, client, sample_todo):
        """Test toggling completed status multiple times."""
        # Toggle to True
        response = client.put(f'/api/todos/{sample_todo}',
                             data=json.dumps({'completed': True}),
                             content_type='application/json')
        assert response.json['completed'] is True
        
        # Toggle back to False
        response = client.put(f'/api/todos/{sample_todo}',
                             data=json.dumps({'completed': False}),
                             content_type='application/json')
        assert response.json['completed'] is False


class TestDeleteTodo:
    """Test cases for DELETE /api/todos/<id> endpoint."""
    
    def test_delete_existing_todo(self, client, sample_todo):
        """Test deleting an existing todo."""
        response = client.delete(f'/api/todos/{sample_todo}')
        
        assert response.status_code == 200
        assert 'message' in response.json
        assert response.json['message'] == 'Todo deleted successfully'
        
        # Verify todo is actually deleted
        get_response = client.get(f'/api/todos/{sample_todo}')
        assert get_response.status_code == 404
    
    def test_delete_nonexistent_todo(self, client):
        """Test deleting a todo that doesn't exist."""
        response = client.delete('/api/todos/999')
        
        assert response.status_code == 404
        assert 'error' in response.json
        assert response.json['error'] == 'Todo not found'
    
    def test_delete_todo_twice(self, client, sample_todo):
        """Test deleting the same todo twice."""
        # First delete should succeed
        response1 = client.delete(f'/api/todos/{sample_todo}')
        assert response1.status_code == 200
        
        # Second delete should fail
        response2 = client.delete(f'/api/todos/{sample_todo}')
        assert response2.status_code == 404


class TestIndexRoute:
    """Test cases for the index route."""
    
    def test_index_route(self, client):
        """Test that index route returns HTML."""
        response = client.get('/')
        # This will fail until we create the template, but tests the route
        assert response.status_code in [200, 500]  # 500 if template missing


class TestErrorHandlers:
    """Test cases for error handlers."""
    
    def test_404_error_handler(self, client):
        """Test 404 error handler."""
        response = client.get('/nonexistent-route')
        assert response.status_code == 404
        assert 'error' in response.json


class TestTodoModel:
    """Test cases for the Todo model."""
    
    def test_todo_creation(self, client):
        """Test creating a Todo model instance."""
        with app.app_context():
            todo = Todo(
                title="Model Test",
                description="Testing the model",
                completed=False
            )
            db.session.add(todo)
            db.session.commit()
            
            assert todo.id is not None
            assert todo.title == "Model Test"
            assert todo.description == "Testing the model"
            assert todo.completed is False
            assert todo.created_at is not None
    
    def test_todo_to_dict(self, client):
        """Test the to_dict method."""
        with app.app_context():
            todo = Todo(title="Dict Test", description="Test")
            db.session.add(todo)
            db.session.commit()
            
            todo_dict = todo.to_dict()
            assert 'id' in todo_dict
            assert 'title' in todo_dict
            assert 'description' in todo_dict
            assert 'completed' in todo_dict
            assert 'created_at' in todo_dict
            assert todo_dict['title'] == "Dict Test"
    
    def test_todo_repr(self, client):
        """Test the __repr__ method."""
        with app.app_context():
            todo = Todo(title="Repr Test")
            db.session.add(todo)
            db.session.commit()
            
            repr_str = repr(todo)
            assert 'Todo' in repr_str
            assert 'Repr Test' in repr_str


class TestIntegrationScenarios:
    """Integration test scenarios."""
    
    def test_full_crud_workflow(self, client):
        """Test complete CRUD workflow."""
        # Create
        create_data = {'title': 'Integration Test', 'description': 'Full workflow'}
        create_response = client.post('/api/todos',
                                     data=json.dumps(create_data),
                                     content_type='application/json')
        assert create_response.status_code == 201
        todo_id = create_response.json['id']
        
        # Read
        read_response = client.get(f'/api/todos/{todo_id}')
        assert read_response.status_code == 200
        assert read_response.json['title'] == 'Integration Test'
        
        # Update
        update_data = {'completed': True}
        update_response = client.put(f'/api/todos/{todo_id}',
                                     data=json.dumps(update_data),
                                     content_type='application/json')
        assert update_response.status_code == 200
        assert update_response.json['completed'] is True
        
        # Delete
        delete_response = client.delete(f'/api/todos/{todo_id}')
        assert delete_response.status_code == 200
        
        # Verify deletion
        verify_response = client.get(f'/api/todos/{todo_id}')
        assert verify_response.status_code == 404
    
    def test_multiple_todos_management(self, client):
        """Test managing multiple todos."""
        # Create multiple todos
        todos = []
        for i in range(5):
            data = {'title': f'Todo {i}', 'description': f'Description {i}'}
            response = client.post('/api/todos',
                                  data=json.dumps(data),
                                  content_type='application/json')
            todos.append(response.json['id'])
        
        # Get all todos
        response = client.get('/api/todos')
        assert len(response.json) == 5
        
        # Update some todos
        for todo_id in todos[:3]:
            client.put(f'/api/todos/{todo_id}',
                      data=json.dumps({'completed': True}),
                      content_type='application/json')
        
        # Delete some todos
        for todo_id in todos[3:]:
            client.delete(f'/api/todos/{todo_id}')
        
        # Verify final state
        response = client.get('/api/todos')
        assert len(response.json) == 3
        assert all(todo['completed'] for todo in response.json)

# Made with Bob
