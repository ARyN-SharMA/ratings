-- =============================================
-- BITS Fresher's Guide - Professor Rating System
-- Database Schema v1.0
-- =============================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =============================================
-- 1. INSTRUCTORS TABLE
-- Stores all instructor information
-- =============================================
CREATE TABLE instructors (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  department TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(name)
);

-- Index for searching instructors by name
CREATE INDEX idx_instructors_name ON instructors USING gin(to_tsvector('english', name));
CREATE INDEX idx_instructors_department ON instructors(department);

-- =============================================
-- 2. COURSES TABLE
-- Stores course information
-- =============================================
CREATE TABLE courses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  code TEXT NOT NULL,
  com_cod TEXT,
  title TEXT NOT NULL,
  credits_lecture INTEGER DEFAULT 0,
  credits_practical INTEGER DEFAULT 0,
  credits_units INTEGER DEFAULT 0,
  department TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(code)
);

-- Index for searching courses
CREATE INDEX idx_courses_code ON courses(code);
CREATE INDEX idx_courses_com_cod ON courses(com_cod);
CREATE INDEX idx_courses_department ON courses(department);

-- =============================================
-- 3. COURSE_SECTIONS TABLE
-- Links courses to instructors for specific semesters
-- =============================================
CREATE TABLE course_sections (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  instructor_id UUID NOT NULL REFERENCES instructors(id) ON DELETE CASCADE,
  academic_year TEXT NOT NULL, -- e.g., '2025-26'
  semester INTEGER NOT NULL CHECK (semester IN (1, 2)),
  section_type TEXT NOT NULL CHECK (section_type IN ('lecture', 'tutorial', 'practical')),
  section_number TEXT NOT NULL, -- e.g., 'L1', 'T2', 'P3'
  room TEXT,
  days_hours TEXT, -- e.g., 'M W Hr-2'
  is_instructor_in_charge BOOLEAN DEFAULT FALSE,
  midsem_date DATE,
  compre_date DATE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(course_id, instructor_id, academic_year, semester, section_type, section_number)
);

-- Indexes for efficient queries
CREATE INDEX idx_sections_course ON course_sections(course_id);
CREATE INDEX idx_sections_instructor ON course_sections(instructor_id);
CREATE INDEX idx_sections_year_sem ON course_sections(academic_year, semester);
CREATE INDEX idx_sections_type ON course_sections(section_type);

-- =============================================
-- 4. PROFILES TABLE
-- Extended user profiles (linked to Supabase auth.users)
-- =============================================
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT,
  batch_year INTEGER, -- e.g., 2024 for 2024 batch
  branch TEXT, -- e.g., 'CSE', 'ECE'
  is_admin BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index for admin queries
CREATE INDEX idx_profiles_admin ON profiles(is_admin) WHERE is_admin = TRUE;

-- =============================================
-- 5. RATINGS TABLE
-- Stores student ratings for course sections
-- Rating scale: 1-10 for each dimension
-- =============================================
CREATE TABLE ratings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  section_id UUID NOT NULL REFERENCES course_sections(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  teaching_quality INTEGER NOT NULL CHECK (teaching_quality >= 1 AND teaching_quality <= 10),
  grading_leniency INTEGER NOT NULL CHECK (grading_leniency >= 1 AND grading_leniency <= 10),
  approachability INTEGER NOT NULL CHECK (approachability >= 1 AND approachability <= 10),
  overall_rating INTEGER NOT NULL CHECK (overall_rating >= 1 AND overall_rating <= 10),
  remarks TEXT,
  is_anonymous BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  -- One rating per user per section
  UNIQUE(section_id, user_id)
);

-- Indexes for efficient aggregation
CREATE INDEX idx_ratings_section ON ratings(section_id);
CREATE INDEX idx_ratings_user ON ratings(user_id);

-- =============================================
-- 6. HELPER VIEWS
-- Pre-computed views for common queries
-- =============================================

-- View: Instructor average ratings across all sections
CREATE OR REPLACE VIEW instructor_ratings_summary AS
SELECT 
  i.id AS instructor_id,
  i.name AS instructor_name,
  i.department,
  COUNT(DISTINCT r.id) AS total_reviews,
  ROUND(AVG(r.teaching_quality)::numeric, 1) AS avg_teaching_quality,
  ROUND(AVG(r.grading_leniency)::numeric, 1) AS avg_grading_leniency,
  ROUND(AVG(r.approachability)::numeric, 1) AS avg_approachability,
  ROUND(AVG(r.overall_rating)::numeric, 1) AS avg_overall_rating
FROM instructors i
LEFT JOIN course_sections cs ON i.id = cs.instructor_id
LEFT JOIN ratings r ON cs.id = r.section_id
GROUP BY i.id, i.name, i.department;

-- View: Section ratings with course and instructor info
CREATE OR REPLACE VIEW section_ratings_detail AS
SELECT 
  cs.id AS section_id,
  c.code AS course_code,
  c.title AS course_title,
  i.id AS instructor_id,
  i.name AS instructor_name,
  cs.academic_year,
  cs.semester,
  cs.section_type,
  cs.section_number,
  cs.room,
  cs.days_hours,
  COUNT(r.id) AS review_count,
  ROUND(AVG(r.teaching_quality)::numeric, 1) AS avg_teaching_quality,
  ROUND(AVG(r.grading_leniency)::numeric, 1) AS avg_grading_leniency,
  ROUND(AVG(r.approachability)::numeric, 1) AS avg_approachability,
  ROUND(AVG(r.overall_rating)::numeric, 1) AS avg_overall_rating
FROM course_sections cs
JOIN courses c ON cs.course_id = c.id
JOIN instructors i ON cs.instructor_id = i.id
LEFT JOIN ratings r ON cs.id = r.section_id
GROUP BY cs.id, c.code, c.title, i.id, i.name, 
         cs.academic_year, cs.semester, cs.section_type, 
         cs.section_number, cs.room, cs.days_hours;

-- =============================================
-- 7. FUNCTIONS
-- Helper functions for common operations
-- =============================================

-- Function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply updated_at trigger to all tables
CREATE TRIGGER update_instructors_updated_at
  BEFORE UPDATE ON instructors
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_courses_updated_at
  BEFORE UPDATE ON courses
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_sections_updated_at
  BEFORE UPDATE ON course_sections
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_ratings_updated_at
  BEFORE UPDATE ON ratings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to create profile on user signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, email)
  VALUES (NEW.id, NEW.email);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to auto-create profile on signup
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();
