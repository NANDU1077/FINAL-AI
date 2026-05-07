@echo off
echo Starting Language Translator Fullstack Application...
echo.

cd "%~dp0"

echo [1/3] Checking dependencies...
if not exist "node_modules\" (
    echo Installing root dependencies...
    call npm install
)

if not exist "server\node_modules\" (
    echo Installing server dependencies...
    cd server
    call npm install
    cd ..
)

if not exist "client\node_modules\" (
    echo Installing client dependencies...
    cd client
    call npm install
    cd ..
)

echo.
echo [2/3] Dependencies verified.
echo.
echo [3/3] Starting both Server and Client...
echo To stop the servers, close this window or press Ctrl+C.
echo.

call npm run dev
