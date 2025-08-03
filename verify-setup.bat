@echo off
echo Checking PostgreSQL installation...

REM Check if psql is available
psql --version >nul 2>&1
if %errorlevel% == 0 (
    echo ✅ PostgreSQL is installed!
    psql --version
) else (
    echo ❌ PostgreSQL not found in PATH
    echo Please install PostgreSQL or add it to your PATH
)

echo.
echo Checking if PostgreSQL service is running...
sc query postgresql-x64-16 >nul 2>&1
if %errorlevel% == 0 (
    echo ✅ PostgreSQL service is running
) else (
    echo ❌ PostgreSQL service not found or not running
)

echo.
echo Testing database connection...
psql -h localhost -U postgres -d postgres -c "SELECT version();" >nul 2>&1
if %errorlevel% == 0 (
    echo ✅ Database connection successful!
) else (
    echo ❌ Cannot connect to database
    echo Make sure PostgreSQL is installed and running
)

pause