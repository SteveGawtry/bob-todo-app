#!/bin/bash

# Test script for Flask Todo API
# This script tests all API endpoints with curl commands

echo "=========================================="
echo "Flask Todo API - Manual Testing Script"
echo "=========================================="
echo ""

BASE_URL="http://localhost:5000/api/todos"

# Test 1: POST - Create a new todo
echo "Test 1: POST /api/todos - Create a new todo"
echo "Command: curl -X POST $BASE_URL -H 'Content-Type: application/json' -d '{\"title\": \"Buy groceries\", \"description\": \"Milk, eggs, bread\"}'"
RESPONSE=$(curl -s -X POST $BASE_URL \
  -H "Content-Type: application/json" \
  -d '{"title": "Buy groceries", "description": "Milk, eggs, bread"}')
echo "Response: $RESPONSE"
TODO_ID=$(echo $RESPONSE | grep -o '"id":[0-9]*' | grep -o '[0-9]*')
echo "Created Todo ID: $TODO_ID"
echo ""

# Test 2: POST - Create another todo
echo "Test 2: POST /api/todos - Create another todo"
echo "Command: curl -X POST $BASE_URL -H 'Content-Type: application/json' -d '{\"title\": \"Finish project\", \"description\": \"Complete Flask app\"}'"
RESPONSE2=$(curl -s -X POST $BASE_URL \
  -H "Content-Type: application/json" \
  -d '{"title": "Finish project", "description": "Complete Flask app"}')
echo "Response: $RESPONSE2"
TODO_ID2=$(echo $RESPONSE2 | grep -o '"id":[0-9]*' | grep -o '[0-9]*')
echo "Created Todo ID: $TODO_ID2"
echo ""

# Test 3: GET - Get all todos
echo "Test 3: GET /api/todos - Get all todos"
echo "Command: curl -X GET $BASE_URL"
RESPONSE3=$(curl -s -X GET $BASE_URL)
echo "Response: $RESPONSE3"
echo ""

# Test 4: GET - Get single todo
echo "Test 4: GET /api/todos/$TODO_ID - Get single todo"
echo "Command: curl -X GET $BASE_URL/$TODO_ID"
RESPONSE4=$(curl -s -X GET $BASE_URL/$TODO_ID)
echo "Response: $RESPONSE4"
echo ""

# Test 5: PUT - Update todo
echo "Test 5: PUT /api/todos/$TODO_ID - Update todo (mark as completed)"
echo "Command: curl -X PUT $BASE_URL/$TODO_ID -H 'Content-Type: application/json' -d '{\"completed\": true}'"
RESPONSE5=$(curl -s -X PUT $BASE_URL/$TODO_ID \
  -H "Content-Type: application/json" \
  -d '{"completed": true}')
echo "Response: $RESPONSE5"
echo ""

# Test 6: DELETE - Delete todo
echo "Test 6: DELETE /api/todos/$TODO_ID2 - Delete todo"
echo "Command: curl -X DELETE $BASE_URL/$TODO_ID2"
RESPONSE6=$(curl -s -X DELETE $BASE_URL/$TODO_ID2)
echo "Response: $RESPONSE6"
echo ""

# Test 7: GET - Verify deletion
echo "Test 7: GET /api/todos - Verify deletion (should show only 1 todo)"
echo "Command: curl -X GET $BASE_URL"
RESPONSE7=$(curl -s -X GET $BASE_URL)
echo "Response: $RESPONSE7"
echo ""

echo "=========================================="
echo "All API endpoint tests completed!"
echo "=========================================="

# Made with Bob
