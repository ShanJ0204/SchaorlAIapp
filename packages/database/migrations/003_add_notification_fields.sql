-- Migration: Add notification fields to students table
-- Date: 2025-01-08

-- Add phone number and push token fields for notifications
ALTER TABLE students 
ADD COLUMN IF NOT EXISTS phone_number VARCHAR(15),
ADD COLUMN IF NOT EXISTS push_token TEXT;

-- Create index for faster notification queries
CREATE INDEX IF NOT EXISTS idx_students_phone_number ON students(phone_number);
CREATE INDEX IF NOT EXISTS idx_students_push_token ON students(push_token);

-- Update existing phone column to be consistent
UPDATE students SET phone_number = phone WHERE phone IS NOT NULL AND phone_number IS NULL;

-- Add notification preferences table
CREATE TABLE IF NOT EXISTS notification_preferences (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    email_enabled BOOLEAN DEFAULT true,
    sms_enabled BOOLEAN DEFAULT false,
    push_enabled BOOLEAN DEFAULT true,
    deadline_reminders BOOLEAN DEFAULT true,
    new_matches BOOLEAN DEFAULT true,
    application_updates BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(student_id)
);

-- Create index for notification preferences
CREATE INDEX IF NOT EXISTS idx_notification_preferences_student_id ON notification_preferences(student_id);

-- Insert default preferences for existing students
INSERT INTO notification_preferences (student_id)
SELECT id FROM students 
WHERE id NOT IN (SELECT student_id FROM notification_preferences);

-- Add trigger to create default preferences for new students
CREATE OR REPLACE FUNCTION create_default_notification_preferences()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO notification_preferences (student_id)
    VALUES (NEW.id);
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_create_notification_preferences ON students;
CREATE TRIGGER trigger_create_notification_preferences
    AFTER INSERT ON students
    FOR EACH ROW
    EXECUTE FUNCTION create_default_notification_preferences();