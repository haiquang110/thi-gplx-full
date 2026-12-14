@echo off
setlocal
pushd "%~dp0" || exit /b 1

where node.exe >nul 2>&1
if errorlevel 1 goto node_required
node -e "process.exit(Number(process.versions.node.split('.')[0]) < 22 ? 1 : 0)"
if errorlevel 1 goto node_required
where npm.cmd >nul 2>&1
if errorlevel 1 goto node_required

if not exist "node_modules\.bin\vite.cmd" goto install
if not exist "node_modules\.bin\tsc.cmd" goto install
goto build

:install
echo Installing project dependencies...
call npm.cmd ci --include=dev
if errorlevel 1 goto failed

:build
echo Building Sat Hach Viet...
call npm.cmd run build
if errorlevel 1 goto failed

echo Open the URL shown below in your browser. Press Ctrl+C to stop the server.
call npm.cmd start
if errorlevel 1 goto failed
popd
exit /b 0

:node_required
echo Node.js 22 or newer with npm is required.
goto failed

:failed
popd
echo Sat Hach Viet could not start. See the messages above.
pause
exit /b 1
