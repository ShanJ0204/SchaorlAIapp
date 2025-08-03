-- ScholarMatchAI Database Schema
-- PostgreSQL 16 compatible

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create ENUM types
CREATE TYPE education_level AS ENUM ('10', '12', 'UG', 'PG', 'PhD');
CREATE TYPE scholarship_source AS ENUM ('NSP', 'STATE', 'CORP', 'INTL', 'OTHER');
CREATE TYPE application_status AS ENUM ('DRAFT', 'SUBMITTED', 'UNDER_REVIEW', 'ACCEPTED', 'REJECTED');
CREATE TYPE notification_channel AS ENUM ('PUSH', 'EMAIL', 'SMS', 'WHATSAPP');

-- Students table
CREATE TABLE students (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(254) UNIQUE NOT NULL,
    phone CHAR(10),
    password_hash TEXT,
    full_name VARCHAR(120),
    date_of_birth DATE,
    gender VARCHAR(20),
    family_income INTEGER,
    city VARCHAR(120),
    state VARCHAR(120),
    country VARCHAR(120) DEFAULT 'India',
    profile_completed BOOLEAN DEFAULT FALSE,
    email_verified BOOLEAN DEFAULT FALSE,
    phone_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Academic records
CREATE TABLE academics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    level education_level NOT NULL,
    board_university VARCHAR(120),
    field_of_study VARCHAR(120),
    gpa NUMERIC(3,2),
    standardized_scores JSONB,
    year_of_passing SMALLINT,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Extracurricular activities
CREATE TABLE extracurriculars (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    category VARCHAR(120),
    description TEXT,
    awards JSONB,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Scholarships
CREATE TABLE scholarships (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    source scholarship_source NOT NULL,
    provider_name VARCHAR(255),
    title VARCHAR(255) NOT NULL,
    description TEXT,
    eligibility JSONB,
    amount NUMERIC,
    currency CHAR(3) DEFAULT 'INR',
    application_start DATE,
    application_end DATE,
    url TEXT,
    region VARCHAR(120),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Applications
CREATE TABLE applications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    scholarship_id UUID NOT NULL REFERENCES scholarships(id) ON DELETE CASCADE,
    status application_status DEFAULT 'DRAFT',
    essay TEXT,
    documents JSONB,
    submitted_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(student_id, scholarship_id)
);

-- Documents storage metadata
CREATE TABLE documents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    filename VARCHAR(255) NOT NULL,
    original_name VARCHAR(255),
    mime_type VARCHAR(100),
    size_bytes INTEGER,
    s3_key TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Notifications
CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    message TEXT,
    channel notification_channel NOT NULL,
    sent_at TIMESTAMP,
    read_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Multi-tenant organizations
CREATE TABLE tenant_orgs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    domain VARCHAR(100) UNIQUE,
    settings JSONB,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT NOW()
);

-- User roles and permissions
CREATE TABLE roles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(50) UNIQUE NOT NULL,
    permissions JSONB,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE user_roles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    role_id UUID NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
    tenant_org_id UUID REFERENCES tenant_orgs(id),
    created_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(student_id, role_id, tenant_org_id)
);

-- Feature flags
CREATE TABLE feature_flags (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) UNIQUE NOT NULL,
    description TEXT,
    is_enabled BOOLEAN DEFAULT FALSE,
    conditions JSONB,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Payment records
CREATE TABLE payments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    amount NUMERIC NOT NULL,
    currency CHAR(3) DEFAULT 'INR',
    provider VARCHAR(50), -- 'razorpay' or 'stripe'
    provider_payment_id VARCHAR(255),
    status VARCHAR(50),
    metadata JSONB,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_students_email ON students(email);
CREATE INDEX idx_students_phone ON students(phone);
CREATE INDEX idx_academics_student_id ON academics(student_id);
CREATE INDEX idx_extracurriculars_student_id ON extracurriculars(student_id);
CREATE INDEX idx_scholarships_source ON scholarships(source);
CREATE INDEX idx_scholarships_active ON scholarships(is_active);
CREATE INDEX idx_scholarships_deadline ON scholarships(application_end);
CREATE INDEX idx_applications_student_id ON applications(student_id);
CREATE INDEX idx_applications_scholarship_id ON applications(scholarship_id);
CREATE INDEX idx_applications_status ON applications(status);
CREATE INDEX idx_notifications_student_id ON notifications(student_id);
CREATE INDEX idx_notifications_sent ON notifications(sent_at);

-- GIN indexes for JSONB fields
CREATE INDEX idx_scholarships_eligibility_gin ON scholarships USING GIN(eligibility);
CREATE INDEX idx_academics_scores_gin ON academics USING GIN(standardized_scores);

-- Full-text search indexes
CREATE INDEX idx_scholarships_search ON scholarships USING GIN(to_tsvector('english', title || ' ' || description));

-- Insert default roles
INSERT INTO roles (name, permissions) VALUES 
('student', '["read:profile", "write:profile", "read:scholarships", "write:applications"]'),
('admin', '["read:all", "write:all", "delete:all"]'),
('moderator', '["read:scholarships", "write:scholarships", "read:applications"]');

-- Insert default feature flags
INSERT INTO feature_flags (name, description, is_enabled) VALUES 
('mentor_match', 'Enable mentor matching feature', false),
('ai_essay_assistant', 'Enable AI essay writing assistant', true),
('whatsapp_notifications', 'Enable WhatsApp notifications', false);