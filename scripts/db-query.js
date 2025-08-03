const { Client } = require('pg');
require('dotenv').config({ path: './apps/api/.env' });

const client = new Client({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5433,
  user: process.env.DB_USERNAME || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  database: process.env.DB_NAME || 'scholarmatch',
});

async function queryScholarships(options = {}) {
  try {
    await client.connect();
    console.log('✅ Connected to database');

    const {
      limit = 10,
      source = null,
      minAmount = null,
      maxAmount = null,
      search = null,
      activeOnly = true
    } = options;

    let query = `
      SELECT 
        id,
        source,
        provider_name,
        title,
        description,
        amount,
        currency,
        application_start,
        application_end,
        region,
        is_active,
        created_at
      FROM scholarships
      WHERE 1=1
    `;

    const params = [];
    let paramCount = 0;

    if (activeOnly) {
      query += ` AND is_active = true`;
      query += ` AND (application_end IS NULL OR application_end >= CURRENT_DATE)`;
    }

    if (source) {
      paramCount++;
      query += ` AND source = $${paramCount}`;
      params.push(source);
    }

    if (minAmount) {
      paramCount++;
      query += ` AND amount >= $${paramCount}`;
      params.push(minAmount);
    }

    if (maxAmount) {
      paramCount++;
      query += ` AND amount <= $${paramCount}`;
      params.push(maxAmount);
    }

    if (search) {
      paramCount++;
      query += ` AND (title ILIKE $${paramCount} OR description ILIKE $${paramCount})`;
      params.push(`%${search}%`);
    }

    query += ` ORDER BY created_at DESC`;
    
    if (limit) {
      paramCount++;
      query += ` LIMIT $${paramCount}`;
      params.push(limit);
    }

    const result = await client.query(query, params);
    
    console.log(`\n📊 Found ${result.rows.length} scholarships:\n`);
    
    result.rows.forEach((scholarship, index) => {
      console.log(`${index + 1}. ${scholarship.title}`);
      console.log(`   Provider: ${scholarship.provider_name}`);
      console.log(`   Source: ${scholarship.source}`);
      console.log(`   Amount: ${scholarship.currency} ${scholarship.amount?.toLocaleString() || 'N/A'}`);
      console.log(`   Region: ${scholarship.region || 'N/A'}`);
      console.log(`   Deadline: ${scholarship.application_end ? new Date(scholarship.application_end).toLocaleDateString() : 'No deadline'}`);
      console.log(`   Active: ${scholarship.is_active ? '✅' : '❌'}`);
      console.log('');
    });

    return result.rows;

  } catch (error) {
    console.error('❌ Database error:', error.message);
    return [];
  } finally {
    await client.end();
  }
}

async function getScholarshipStats() {
  try {
    await client.connect();
    console.log('✅ Connected to database');

    const queries = [
      { name: 'Total Scholarships', query: 'SELECT COUNT(*) as count FROM scholarships' },
      { name: 'Active Scholarships', query: 'SELECT COUNT(*) as count FROM scholarships WHERE is_active = true' },
      { name: 'By Source', query: 'SELECT source, COUNT(*) as count FROM scholarships GROUP BY source ORDER BY count DESC' },
      { name: 'Average Amount', query: 'SELECT AVG(amount) as avg_amount FROM scholarships WHERE amount IS NOT NULL' },
      { name: 'Upcoming Deadlines (7 days)', query: `SELECT COUNT(*) as count FROM scholarships WHERE application_end BETWEEN CURRENT_DATE AND CURRENT_DATE + INTERVAL '7 days' AND is_active = true` }
    ];

    console.log('\n📈 Scholarship Database Statistics:\n');

    for (const { name, query } of queries) {
      const result = await client.query(query);
      
      if (name === 'By Source') {
        console.log(`${name}:`);
        result.rows.forEach(row => {
          console.log(`  ${row.source}: ${row.count}`);
        });
      } else if (name === 'Average Amount') {
        const avgAmount = parseFloat(result.rows[0].avg_amount);
        console.log(`${name}: ₹${avgAmount.toLocaleString()}`);
      } else {
        console.log(`${name}: ${result.rows[0].count}`);
      }
    }

  } catch (error) {
    console.error('❌ Database error:', error.message);
  } finally {
    await client.end();
  }
}

// Command line interface
const args = process.argv.slice(2);
const command = args[0];

switch (command) {
  case 'stats':
    getScholarshipStats();
    break;
  case 'query':
    const options = {};
    for (let i = 1; i < args.length; i += 2) {
      const key = args[i].replace('--', '');
      const value = args[i + 1];
      
      if (key === 'limit' || key === 'minAmount' || key === 'maxAmount') {
        options[key] = parseInt(value);
      } else if (key === 'activeOnly') {
        options[key] = value === 'true';
      } else {
        options[key] = value;
      }
    }
    queryScholarships(options);
    break;
  default:
    console.log(`
Usage:
  node scripts/db-query.js stats
  node scripts/db-query.js query [options]

Query Options:
  --limit 20
  --source NSP
  --minAmount 50000
  --maxAmount 200000
  --search "merit"
  --activeOnly true

Examples:
  node scripts/db-query.js stats
  node scripts/db-query.js query --limit 5
  node scripts/db-query.js query --source CORP --minAmount 75000
  node scripts/db-query.js query --search "women" --limit 3
    `);
}