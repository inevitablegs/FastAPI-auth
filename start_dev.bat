@echo off
echo Starting FastAPI + React Development Servers...
echo.

echo Starting FastAPI Backend Server...
start "FastAPI Backend" cmd /k "cd /d %~dp0 && uvicorn main:app --reload --host 0.0.0.0 --port 8000"

echo Waiting for backend to start...
timeout /t 3 /nobreak > nul

echo Starting React Frontend Server...
start "React Frontend" cmd /k "cd /d %~dp0frontend && npm start"

echo.
echo Both servers are starting:
echo - FastAPI Backend: http://localhost:8000
echo - React Frontend: http://localhost:3000
echo.
echo Press any key to exit...
pause > nul
