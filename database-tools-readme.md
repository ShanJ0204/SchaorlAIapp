# Scholarship Database Tools

## Overview
This document provides tools and scripts to interact with the ScholarMatchAI scholarship database.

## Prerequisites

### 1. Install PostgreSQL
- Download from: https://www.postgresql.org/download/windows/
- Default settings: port 5432, user 'postgres'
- Remember your password!

### 2. Alternative: Use Docker
```bash
docker run --name postgres-scholarmatch -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=scholarmatch -p 5432:5432 -d postgres:16
```

## Available Tools

### 1. Database Query Tool (`scripts/db-query.js`)
Query and analyze scholarship data without SQL knowledge.

**Usage:**
```bash
# Get database statistics
node scripts/db-query.js stats

# Query scholarships with filters
node scripts/db-query.js query --limit 10
node scripts/db-query.js query --source CORP --minAmount 75000
node scripts/db-query.js query --search "women" --limit 5
```

**Available Filters:**
- `--limit`: Number of results (default: 10)
- `--source`: NSP, STATE, CORP, INTL, OTHER
- `--minAmount`: Minimum scholarship amount
- `--maxAmount`: Maximum scholarship amount
- `--search`: Search in title and description
- `--activeOnly`: true/false (default: true)

### 2. Add Scholarship Tool (`scripts/add-scholarship.js`)
Add new scholarships to the database.

**Interactive Mode:**
```bash
node scripts/add-scholarship.js interactive
```

**Quick Add:**
```bash
node scripts/add-scholarship.js quick CORP "Tech Excellence Award" "Microsoft" 100000 "For CS students"
```

### 3. Matching Analysis Tool (`matching-analysis.js`)
Analyze how the scholarship matching algorithm works.

```bash
node matching-analysis.js
```

## Database Schema Summary

### Scholarships Table
- **id**: Unique identifier
- **source**: NSP, STATE, CORP, INTL, OTHER
- **provider_name**: Organization offering the scholarship
- **title**: Scholarship name
- **description**: Details about the scholarship
- **eligibility**: JSON criteria (education_level, income, GPA, etc.)
- **amount**: Scholarship amount
- **currency**: Currency code (default: INR)
- **application_start/end**: Application period
- **region**: Geographic scope
- **is_active**: Whether scholarship is currently available

### Current Data
- 500+ scholarships across different sources
- 50 sample students with academic records
- Eligibility criteria stored as flexible JSON

## Matching Algorithm Analysis

The current matching logic uses weighted scoring:

1. **Education Level Match (30%)**: Student's level matches scholarship requirements
2. **Income Eligibility (25%)**: Family income within limits
3. **GPA Requirement (20%)**: Academic performance meets minimum
4. **Field of Study (15%)**: Subject area alignment
5. **Gender Criteria (10%)**: Gender-specific scholarships
6. **Regional Match (10%)**: Geographic eligibility

## Getting Started

1. **Install PostgreSQL** (see prerequisites)
2. **Start the database service**
3. **Initialize the database:**
   ```bash
   # From packages/database directory
   npm run build
   npm run seed
   ```
4. **Test the tools:**
   ```bash
   node scripts/db-query.js stats
   ```

## Troubleshooting

### Connection Issues
- Ensure PostgreSQL is running
- Check credentials in `apps/api/.env`
- Verify database name exists

### Permission Errors
- Run PowerShell as Administrator
- Check PostgreSQL service status

### Common Errors
- "psql not recognized": Add PostgreSQL bin to PATH
- "password authentication failed": Check .env credentials
- "database does not exist": Create database first

## Next Steps

1. **Set up the database connection**
2. **Run the seed script to populate data**
3. **Use the query tool to explore scholarships**
4. **Analyze the matching algorithm**
5. **Add new scholarships as needed**

## Environment Configuration

Ensure your `apps/api/.env` file has:
```
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=your_password
DB_NAME=scholarmatch
```