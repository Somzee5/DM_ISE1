#!/bin/bash

echo "Starting Data Mining Tool..."
echo

echo "Starting Django Backend..."
cd backend
gnome-terminal --title="Django Backend" -- bash -c "python manage.py runserver; exec bash" &

echo
echo "Starting React Frontend..."
cd ..
gnome-terminal --title="React Frontend" -- bash -c "npm start; exec bash" &

echo
echo "Both servers are starting..."
echo "Backend will be available at: http://localhost:8000"
echo "Frontend will be available at: http://localhost:3000"
echo
echo "Press Ctrl+C to stop all servers..."
wait
