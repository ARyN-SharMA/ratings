-- Helpful views for querying aggregated data

-- View: Instructor ratings summary (overall and by section type)
CREATE OR REPLACE VIEW instructor_ratings_summary AS
SELECT 
  i.id AS instructor_id,
  i.name AS instructor_name,
  i.department,
  COUNT(DISTINCT r.id) AS total_reviews,
  ROUND(AVG(r.teaching_quality)::NUMERIC, 1) AS avg_teaching_quality,
  ROUND(AVG(r.grading_leniency)::NUMERIC, 1) AS avg_grading_leniency,
  ROUND(AVG(r.approachability)::NUMERIC, 1) AS avg_approachability,
  ROUND(AVG(r.overall_rating)::NUMERIC, 1) AS avg_overall_rating
FROM instructors i
LEFT JOIN course_sections cs ON i.id = cs.instructor_id
LEFT JOIN ratings r ON cs.id = r.section_id
GROUP BY i.id, i.name, i.department;

-- View: Section ratings detail (for course section selection)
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
  ROUND(AVG(r.teaching_quality)::NUMERIC, 1) AS avg_teaching_quality,
  ROUND(AVG(r.grading_leniency)::NUMERIC, 1) AS avg_grading_leniency,
  ROUND(AVG(r.approachability)::NUMERIC, 1) AS avg_approachability,
  ROUND(AVG(r.overall_rating)::NUMERIC, 1) AS avg_overall_rating
FROM course_sections cs
JOIN courses c ON cs.course_id = c.id
JOIN instructors i ON cs.instructor_id = i.id
LEFT JOIN ratings r ON cs.id = r.section_id
GROUP BY cs.id, c.code, c.title, i.id, i.name;

-- View: Instructor history by year/semester
CREATE OR REPLACE VIEW instructor_teaching_history AS
SELECT 
  i.id AS instructor_id,
  i.name AS instructor_name,
  i.department,
  cs.academic_year,
  cs.semester,
  c.code AS course_code,
  c.title AS course_title,
  cs.section_type,
  cs.section_number,
  COUNT(r.id) AS review_count,
  ROUND(AVG(r.overall_rating)::NUMERIC, 1) AS avg_rating
FROM instructors i
JOIN course_sections cs ON i.id = cs.instructor_id
JOIN courses c ON cs.course_id = c.id
LEFT JOIN ratings r ON cs.id = r.section_id
GROUP BY i.id, i.name, i.department, cs.academic_year, cs.semester, c.code, c.title, cs.section_type, cs.section_number
ORDER BY cs.academic_year DESC, cs.semester DESC;
