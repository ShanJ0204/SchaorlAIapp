import { Client } from 'pg';
import { v4 as uuidv4 } from 'uuid';

const client = new Client({
  connectionString: process.env.DATABASE_URL || 'postgresql://postgres:Shantanu02@localhost:5433/scholarmatch',
});

async function seedDatabase() {
  try {
    await client.connect();
    console.log('🌱 Starting database seeding...');

    // Clear existing data
    await client.query('TRUNCATE TABLE applications, extracurriculars, academics, scholarships, students CASCADE');

    // Seed students
    const students = [];
    for (let i = 1; i <= 50; i++) {
      const studentId = uuidv4();
      const student = {
        id: studentId,
        email: `student${i}@example.com`,
        fullName: `Student ${i}`,
        dateOfBirth: new Date(2000 + Math.floor(Math.random() * 5), Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1),
        gender: Math.random() > 0.5 ? 'Male' : 'Female',
        familyIncome: Math.floor(Math.random() * 500000) + 100000,
        city: ['Mumbai', 'Delhi', 'Bangalore', 'Chennai', 'Kolkata', 'Hyderabad'][Math.floor(Math.random() * 6)],
        state: ['Maharashtra', 'Delhi', 'Karnataka', 'Tamil Nadu', 'West Bengal', 'Telangana'][Math.floor(Math.random() * 6)],
        profileCompleted: true,
        emailVerified: true,
      };
      students.push(student);

      await client.query(`
        INSERT INTO students (id, email, full_name, date_of_birth, gender, family_income, city, state, profile_completed, email_verified)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      `, [student.id, student.email, student.fullName, student.dateOfBirth, student.gender, student.familyIncome, student.city, student.state, student.profileCompleted, student.emailVerified]);

      // Add academic records
      const levels = ['10', '12', 'UG', 'PG'];
      const level = levels[Math.floor(Math.random() * levels.length)];
      await client.query(`
        INSERT INTO academics (id, student_id, level, board_university, field_of_study, gpa, year_of_passing)
        VALUES ($1, $2, $3, $4, $5, $6, $7)
      `, [
        uuidv4(),
        student.id,
        level,
        'Sample University',
        ['Computer Science', 'Engineering', 'Medicine', 'Commerce', 'Arts'][Math.floor(Math.random() * 5)],
        Math.random() * 4 + 6, // GPA between 6-10
        2020 + Math.floor(Math.random() * 4)
      ]);

      // Add extracurricular activities
      if (Math.random() > 0.3) {
        await client.query(`
          INSERT INTO extracurriculars (id, student_id, category, description)
          VALUES ($1, $2, $3, $4)
        `, [
          uuidv4(),
          student.id,
          ['Sports', 'Music', 'Drama', 'Debate', 'Volunteer Work'][Math.floor(Math.random() * 5)],
          'Sample extracurricular activity description'
        ]);
      }
    }

    // Seed scholarships
    const scholarshipData = [
      {
        source: 'NSP',
        providerName: 'Government of India',
        title: 'National Merit Scholarship',
        description: 'Merit-based scholarship for undergraduate students',
        eligibility: JSON.stringify({
          education_level: ['UG'],
          min_gpa: 8.0,
          max_family_income: 200000,
          regions: ['All India']
        }),
        amount: 50000,
        applicationStart: new Date('2024-01-01'),
        applicationEnd: new Date('2024-12-31'),
        region: 'All India'
      },
      {
        source: 'STATE',
        providerName: 'Government of Maharashtra',
        title: 'Maharashtra State Scholarship',
        description: 'State scholarship for students from Maharashtra',
        eligibility: JSON.stringify({
          education_level: ['UG', 'PG'],
          max_family_income: 150000,
          regions: ['Maharashtra']
        }),
        amount: 30000,
        applicationStart: new Date('2024-02-01'),
        applicationEnd: new Date('2024-11-30'),
        region: 'Maharashtra'
      },
      {
        source: 'CORP',
        providerName: 'Tata Trusts',
        title: 'Tata Scholarship for Excellence',
        description: 'Corporate scholarship for meritorious students',
        eligibility: JSON.stringify({
          education_level: ['UG', 'PG'],
          min_gpa: 8.5,
          fields_of_study: ['Engineering', 'Computer Science']
        }),
        amount: 100000,
        applicationStart: new Date('2024-03-01'),
        applicationEnd: new Date('2024-10-31'),
        region: 'All India'
      },
      {
        source: 'INTL',
        providerName: 'Commonwealth Scholarship Commission',
        title: 'Commonwealth Scholarship',
        description: 'International scholarship for postgraduate studies',
        eligibility: JSON.stringify({
          education_level: ['PG', 'PhD'],
          min_gpa: 9.0
        }),
        amount: 500000,
        applicationStart: new Date('2024-01-15'),
        applicationEnd: new Date('2024-09-15'),
        region: 'International'
      },
      {
        source: 'CORP',
        providerName: 'Infosys Foundation',
        title: 'Infosys Women in Technology Scholarship',
        description: 'Scholarship for women pursuing technology education',
        eligibility: JSON.stringify({
          education_level: ['UG', 'PG'],
          gender: ['Female'],
          fields_of_study: ['Computer Science', 'Engineering']
        }),
        amount: 75000,
        applicationStart: new Date('2024-04-01'),
        applicationEnd: new Date('2024-08-31'),
        region: 'All India'
      }
    ];

    // Add more scholarships with variations
    for (let i = 0; i < 500; i++) {
      const baseScholarship = scholarshipData[i % scholarshipData.length];
      const scholarship = {
        ...baseScholarship,
        id: uuidv4(),
        title: `${baseScholarship.title} ${i + 1}`,
        amount: baseScholarship.amount + Math.floor(Math.random() * 50000),
      };

      await client.query(`
        INSERT INTO scholarships (id, source, provider_name, title, description, eligibility, amount, currency, application_start, application_end, region)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
      `, [
        scholarship.id,
        scholarship.source,
        scholarship.providerName,
        scholarship.title,
        scholarship.description,
        scholarship.eligibility,
        scholarship.amount,
        'INR',
        scholarship.applicationStart,
        scholarship.applicationEnd,
        scholarship.region
      ]);
    }

    console.log('✅ Database seeding completed successfully!');
    console.log(`   - Created ${students.length} students`);
    console.log(`   - Created 500 scholarships`);
    console.log(`   - Created academic and extracurricular records`);

  } catch (error) {
    console.error('❌ Error seeding database:', error);
  } finally {
    await client.end();
  }
}

// Run seeding if called directly
if (require.main === module) {
  seedDatabase();
}

export { seedDatabase };