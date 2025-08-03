const { Client } = require('pg');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

async function testConnection(password) {
  const client = new Client({
    host: 'localhost',
    port: 5433,
    user: 'postgres',
    password: password,
    database: 'scholarmatch',
  });

  try {
    await client.connect();
    console.log('✅ Connection successful!');
    
    // Test a simple query
    const result = await client.query('SELECT version()');
    console.log('✅ Database query successful!');
    console.log('PostgreSQL version:', result.rows[0].version);
    
    await client.end();
    return true;
  } catch (error) {
    console.log('❌ Connection failed:', error.message);
    await client.end().catch(() => {});
    return false;
  }
}

async function main() {
  console.log('🔐 Database Connection Tester\n');
  
  // Try default password first
  console.log('Testing with default password "postgres"...');
  if (await testConnection('postgres')) {
    console.log('\n✅ Default password works! No changes needed.');
    process.exit(0);
  }
  
  // Ask for the correct password
  rl.question('\nPlease enter your PostgreSQL password: ', async (password) => {
    console.log(`\nTesting with password "${password}"...`);
    
    if (await testConnection(password)) {
      console.log('\n✅ Password works!');
      console.log(`\nTo fix the issue, update your apps/api/.env file:`);
      console.log(`Change: DB_PASSWORD=postgres`);
      console.log(`To:     DB_PASSWORD=${password}`);
      console.log('\nThen run the seed script again.');
    } else {
      console.log('\n❌ Password still doesn\'t work. Please check your PostgreSQL installation.');
    }
    
    rl.close();
  });
}

main();