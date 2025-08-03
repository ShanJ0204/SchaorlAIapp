@echo off
echo Starting PostgreSQL with Docker...

REM Stop and remove existing container if it exists
docker stop postgres-scholarmatch 2>nul
docker rm postgres-scholarmatch 2>nul

REM Start new PostgreSQL container
docker run --name postgres-scholarmatch ^
  -e POSTGRES_PASSWORD=postgres ^
  -e POSTGRES_DB=scholarmatch ^
  -p 5432:5432 ^
  -d postgres:16

echo PostgreSQL container started!
echo Connection details:
echo   Host: localhost
echo   Port: 5432
echo   Database: scholarmatch
echo   Username: postgres
echo   Password: postgres

pause