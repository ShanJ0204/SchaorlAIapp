const { Client } = require('pg');
const { v4: uuidv4 } = require('uuid');
require('dotenv').config({ path: './apps/api/.env' });

const client = new Client({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5433,
  user: process.env.DB_USERNAME || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  database: process.env.DB_NAME || 'scholarmatch',
});

async function addScholarship(scholarshipData) {
  try {
    await client.connect();
    console.log('✅ Connected to database');

    const {
      source,
      providerName,
      title,
      description,
      eligibility = {},
      amount,
      currency = 'INR',
      applicationStart,
      applicationEnd,
      url,
      region,
      isActive = true
    } = scholarshipData;

    // Validate required fields
    if (!source || !title) {
      throw new Error('Source and title are required fields');
    }

    // Validate source enum
    const validSources = ['NSP', 'STATE', 'CORP', 'INTL', 'OTHER'];
    if (!validSources.includes(source)) {
      throw new Error(`Source must be one of: ${validSources.join(', ')}`);
    }

    const query = `
      INSERT INTO scholarships (
        id, source, provider_name, title, description, eligibility, 
        amount, currency, application_start, application_end, 
        url, region, is_active
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
      RETURNING *
    `;

    const values = [
      uuidv4(),
      source,
      providerName,
      title,
      description,
      JSON.stringify(eligibility),
      amount,
      currency,
      applicationStart ? new Date(applicationStart) : null,
      applicationEnd ? new Date(applicationEnd) : null,
      url,
      region,
      isActive
    ];

    const result = await client.query(query, values);
    const newScholarship = result.rows[0];

    console.log('✅ Scholarship added successfully!');
    console.log(`ID: ${newScholarship.id}`);
    console.log(`Title: ${newScholarship.title}`);
    console.log(`Provider: ${newScholarship.provider_name}`);
    console.log(`Amount: ${newScholarship.currency} ${newScholarship.amount?.toLocaleString() || 'N/A'}`);

    return newScholarship;

  } catch (error) {
    console.error('❌ Error adding scholarship:', error.message);
    return null;
  } finally {
    await client.end();
  }
}

// Predefined scholarship templates
const templates = {
  nsp: {
    source: 'NSP',
    providerName: 'Government of India',
    currency: 'INR',
    region: 'All India',
    eligibility: {
      education_level: ['UG', 'PG'],
      max_family_income: 200000
    }
  },
  state: {
    source: 'STATE',
    currency: 'INR',
    eligibility: {
      education_level: ['UG', 'PG'],
      max_family_income: 150000
    }
  },
  corporate: {
    source: 'CORP',
    currency: 'INR',
    region: 'All India',
    eligibility: {
      education_level: ['UG', 'PG'],
      min_gpa: 7.5
    }
  },
  international: {
    source: 'INTL',
    currency: 'USD',
    region: 'International',
    eligibility: {
      education_level: ['PG', 'PhD'],
      min_gpa: 8.5
    }
  }
};

// Interactive scholarship creation
async function createScholarshipInteractive() {
  const readline = require('readline');
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });

  const question = (prompt) => new Promise(resolve => rl.question(prompt, resolve));

  try {
    console.log('🎓 Interactive Scholarship Creator\n');
    
    const template = await question('Choose template (nsp/state/corporate/international) or "custom": ');
    let scholarshipData = templates[template] || {};

    scholarshipData.title = await question('Title: ');
    scholarshipData.providerName = scholarshipData.providerName || await question('Provider Name: ');
    scholarshipData.description = await question('Description: ');
    
    const amountStr = await question('Amount (number): ');
    scholarshipData.amount = amountStr ? parseFloat(amountStr) : null;
    
    scholarshipData.applicationStart = await question('Application Start Date (YYYY-MM-DD, optional): ') || null;
    scholarshipData.applicationEnd = await question('Application End Date (YYYY-MM-DD, optional): ') || null;
    scholarshipData.url = await question('URL (optional): ') || null;
    scholarshipData.region = scholarshipData.region || await question('Region: ') || null;

    console.log('\n📋 Review your scholarship:');
    console.log(JSON.stringify(scholarshipData, null, 2));
    
    const confirm = await question('\nAdd this scholarship? (y/n): ');
    
    if (confirm.toLowerCase() === 'y') {
      await addScholarship(scholarshipData);
    } else {
      console.log('❌ Cancelled');
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    rl.close();
  }
}

// Command line interface
const args = process.argv.slice(2);
const command = args[0];

if (command === 'interactive') {
  createScholarshipInteractive();
} else if (command === 'quick') {
  // Quick add from command line arguments
  const scholarshipData = {
    source: args[1],
    title: args[2],
    providerName: args[3],
    amount: args[4] ? parseFloat(args[4]) : null,
    description: args[5] || null
  };
  addScholarship(scholarshipData);
} else {
  console.log(`
Usage:
  node scripts/add-scholarship.js interactive
  node scripts/add-scholarship.js quick [source] [title] [provider] [amount] [description]

Examples:
  node scripts/add-scholarship.js interactive
  node scripts/add-scholarship.js quick CORP "Tech Excellence Award" "Microsoft" 100000 "For computer science students"
  `);
}