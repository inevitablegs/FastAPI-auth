# Start Development Servers for FastAPI + React
Write-Host "Starting FastAPI + React Development Servers..." -ForegroundColor Green
Write-Host ""

# Get the directory where this script is located
$scriptPath = Split-Path -Parent $MyInvocation.MyCommand.Path

Write-Host "Starting FastAPI Backend Server..." -ForegroundColor Yellow
Start-Process -FilePath "powershell" -ArgumentList "-NoExit", "-Command", `
    "cd '$scriptPath'; uvicorn main:app --reload --host 0.0.0.0 --port 8000" `
    -WindowStyle Normal

# Wait a moment for the backend to start
Start-Sleep -Seconds 3

Write-Host "Starting React Frontend Server..." -ForegroundColor Yellow
Start-Process -FilePath "powershell" -ArgumentList "-NoExit", "-Command", `
    "cd '$scriptPath\frontend'; npm start" `
    -WindowStyle Normal

Write-Host ""
Write-Host "Both servers are starting:" -ForegroundColor Green
Write-Host "- FastAPI Backend: http://localhost:8000" -ForegroundColor Cyan
Write-Host "- React Frontend: http://localhost:3000" -ForegroundColor Cyan
Write-Host ""
Write-Host "Press any key to exit..." -ForegroundColor Gray
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
