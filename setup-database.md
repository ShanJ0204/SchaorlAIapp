# Database Setup Guide

## Install PostgreSQL on Windows

1. **Download PostgreSQL**:
   - Go to https://www.postgresql.org/download/windows/
   - Download the installer for Windows
   - Run the installer and follow the setup wizard

2. **During Installation**:
   - Set password for postgres user (remember this!)
   - Default port: 5432
   - Default locale: [Default locale]

3. **Add PostgreSQL to PATH**:
   - Add `C:\Program Files\PostgreSQL\16\bin` to your system PATH
   - Or use the full path when running psql commands

## Alternative: Use Docker

If you prefer Docker:
```bash
docker run --name postgres-scholarmatch -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=scholarmatch -p 5432:5432 -d postgres:16
```

## Verify Installation

Open Command Prompt and run:
```bash
psql --version
```

## Connect to Database

```bash
psql -h localhost -U postgres -d scholarmatch
```