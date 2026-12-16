@echo off
cd /d "%~dp0"
node -e "fetch('http://localhost:4173/',{signal:AbortSignal.timeout(2000)}).then(r=>r.text()).then(t=>process.exit(t.includes('Nosso jardim')?0:1)).catch(()=>process.exit(1))"
if not errorlevel 1 (
  start "" "http://localhost:4173/"
  exit /b
)
if not exist dist\index.html (
  call npm.cmd run build
  if errorlevel 1 goto erro
)
echo Mantenha esta janela aberta enquanto visita o jardim.
call npm.cmd run preview -- --port 4173 --strictPort --open
if not errorlevel 1 exit /b
:erro
echo Nao foi possivel abrir o jardim.
pause
