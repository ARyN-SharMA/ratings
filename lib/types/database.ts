// TypeScript types for the database schema

export interface Instructor {
  id: string
  name: string
  department: string | null
  created_at: string
  updated_at: string
}

export interface Course {
  id: string
  code: string
  com_cod: string | null
  title: string
  credits_lecture: number
  credits_practical: number
  credits_units: number
  department: string | null
  created_at: string
  updated_at: string
}

export interface CourseSection {
  id: string
  course_id: string
  instructor_id: string
  academic_year: string
  semester: 1 | 2
  section_type: "lecture" | "tutorial" | "practical"
  section_number: string
  room: string | null
  days_hours: string | null
  is_instructor_in_charge: boolean
  midsem_date: string | null
  compre_date: string | null
  created_at: string
  updated_at: string
}

export interface Profile {
  id: string
  email: string | null
  batch_year: number | null
  branch: string | null
  is_admin: boolean
  created_at: string
  updated_at: string
}

export interface Rating {
  id: string
  section_id: string
  user_id: string
  teaching_quality: number
  grading_leniency: number
  approachability: number
  overall_rating: number
  remarks: string | null
  is_anonymous: boolean
  created_at: string
  updated_at: string
}

// View types
export interface InstructorRatingsSummary {
  instructor_id: string
  instructor_name: string
  department: string | null
  total_reviews: number
  avg_teaching_quality: number | null
  avg_grading_leniency: number | null
  avg_approachability: number | null
  avg_overall_rating: number | null
}

export interface SectionRatingsDetail {
  section_id: string
  course_code: string
  course_title: string
  instructor_id: string
  instructor_name: string
  academic_year: string
  semester: number
  section_type: string
  section_number: string
  room: string | null
  days_hours: string | null
  review_count: number
  avg_teaching_quality: number | null
  avg_grading_leniency: number | null
  avg_approachability: number | null
  avg_overall_rating: number | null
}

// Joined types for common queries
export interface CourseSectionWithDetails extends CourseSection {
  course: Course
  instructor: Instructor
  ratings_summary?: {
    count: number
    avg_overall: number | null
  }
}

export interface InstructorWithHistory extends Instructor {
  sections: (CourseSection & {
    course: Course
    ratings_count: number
    avg_overall: number | null
  })[]
}
