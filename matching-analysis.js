const { Client } = require('pg');
require('dotenv').config({ path: './apps/api/.env' });

const client = new Client({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5433,
  user: process.env.DB_USERNAME || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  database: process.env.DB_NAME || 'scholarmatch',
});

// Scholarship matching algorithm analysis
async function analyzeMatchingLogic() {
  try {
    await client.connect();
    console.log('✅ Connected to database');

    // Get sample student and scholarship data
    const studentQuery = `
      SELECT s.*, a.level, a.field_of_study, a.gpa, a.year_of_passing
      FROM students s
      LEFT JOIN academics a ON s.id = a.student_id
      WHERE s.profile_completed = true
      LIMIT 5
    `;

    const scholarshipQuery = `
      SELECT * FROM scholarships 
      WHERE is_active = true 
      AND eligibility IS NOT NULL
      LIMIT 10
    `;

    const students = await client.query(studentQuery);
    const scholarships = await client.query(scholarshipQuery);

    console.log('\n🎓 Scholarship Matching Analysis\n');
    console.log(`Found ${students.rows.length} students and ${scholarships.rows.length} scholarships\n`);

    // Analyze each student against scholarships
    for (const student of students.rows) {
      console.log(`\n👤 Student: ${student.full_name}`);
      console.log(`   Income: ₹${student.family_income?.toLocaleString()}`);
      console.log(`   Education: ${student.level} in ${student.field_of_study}`);
      console.log(`   GPA: ${student.gpa}`);
      console.log(`   Location: ${student.city}, ${student.state}`);

      let matches = [];

      for (const scholarship of scholarships.rows) {
        const eligibility = JSON.parse(scholarship.eligibility || '{}');
        let score = 0;
        let reasons = [];

        // Education level matching
        if (eligibility.education_level && eligibility.education_level.includes(student.level)) {
          score += 30;
          reasons.push('Education level match');
        }

        // Income criteria
        if (eligibility.max_family_income && student.family_income <= eligibility.max_family_income) {
          score += 25;
          reasons.push('Income eligible');
        }

        // GPA criteria
        if (eligibility.min_gpa && student.gpa >= eligibility.min_gpa) {
          score += 20;
          reasons.push('GPA requirement met');
        }

        // Field of study
        if (eligibility.fields_of_study && eligibility.fields_of_study.includes(student.field_of_study)) {
          score += 15;
          reasons.push('Field of study match');
        }

        // Gender criteria
        if (eligibility.gender && eligibility.gender.includes(student.gender)) {
          score += 10;
          reasons.push('Gender criteria met');
        }

        // Regional matching
        if (scholarship.region === 'All India' || scholarship.region === student.state) {
          score += 10;
          reasons.push('Regional eligibility');
        }

        if (score > 0) {
          matches.push({
            scholarship: scholarship.title,
            provider: scholarship.provider_name,
            amount: scholarship.amount,
            score,
            reasons
          });
        }
      }

      // Sort matches by score
      matches.sort((a, b) => b.score - a.score);

      console.log(`\n   📊 Top Matches (${matches.length} total):`);
      matches.slice(0, 3).forEach((match, index) => {
        console.log(`   ${index + 1}. ${match.scholarship} (${match.score}% match)`);
        console.log(`      Provider: ${match.provider}`);
        console.log(`      Amount: ₹${match.amount?.toLocaleString() || 'N/A'}`);
        console.log(`      Reasons: ${match.reasons.join(', ')}`);
      });
    }

    // Overall matching statistics
    console.log('\n📈 Matching Algorithm Analysis:');
    console.log('Current scoring weights:');
    console.log('  - Education Level: 30%');
    console.log('  - Income Eligibility: 25%');
    console.log('  - GPA Requirement: 20%');
    console.log('  - Field of Study: 15%');
    console.log('  - Gender Criteria: 10%');
    console.log('  - Regional Match: 10%');
    console.log('\nTotal possible score: 110%');

  } catch (error) {
    console.error('❌ Database error:', error.message);
  } finally {
    await client.end();
  }
}

// Run the analysis
analyzeMatchingLogic();