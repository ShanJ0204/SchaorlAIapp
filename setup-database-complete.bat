@echo off
echo Setting up ScholarMatch Database...

echo.
echo Step 1: Adding PostgreSQL to PATH...
set PATH=%PATH%;C:\Program Files\PostgreSQL\17\bin

echo.
echo Step 2: Initializing database schema...
psql -h localhost -p 5433 -U postgres -d scholarmatch -f packages/database/init.sql

echo.
echo Step 3: Building database package...
cd packages\database
call npm run build

echo.
echo Step 4: Seeding database with sample data...
call npm run seed

echo.
echo Step 5: Testing database connection...
cd ..\..
node scripts\db-query.js stats

echo.
echo ✅ Database setup complete!
echo You can now use:
echo   node scripts\db-query.js stats
echo   node scripts\db-query.js query --limit 5
echo   node matching-analysis.js

pause