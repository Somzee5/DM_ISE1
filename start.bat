@echo off
echo Starting Data Mining Tool...
echo.

echo Starting Django Backend...
cd backend
start "Django Backend" cmd /k "python manage.py runserver"

echo.
echo Starting React Frontend...
cd ..
start "React Frontend" cmd /k "npm start"

echo.
echo Both servers are starting...
echo Backend will be available at: http://localhost:8000
echo Frontend will be available at: http://localhost:3000
echo.
echo Press any key to close this window...
pause > nul
