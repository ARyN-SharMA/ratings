import { notFound } from "next/navigation"
import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { RatingCard } from "@/components/rating-meter"
import { ArrowLeft, Star, BookOpen, Calendar } from "lucide-react"
import { RemarksList } from "./remarks-list"

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  const { data: instructor } = await supabase.from("instructors").select("name, department").eq("id", id).single()

  if (!instructor) {
    return { title: "Professor Not Found" }
  }

  return {
    title: `${instructor.name} - BITS Prof Ratings`,
    description: `View ratings and reviews for ${instructor.name} from ${instructor.department}`,
  }
}

export default async function ProfessorProfilePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()

  // Fetch instructor details
  const { data: instructor, error: instructorError } = await supabase
    .from("instructors")
    .select("*")
    .eq("id", id)
    .single()

  if (instructorError || !instructor) {
    notFound()
  }

  // Fetch rating summary
  const { data: ratingSummary } = await supabase
    .from("instructor_ratings_summary")
    .select("*")
    .eq("instructor_id", id)
    .single()

  // Fetch teaching history
  const { data: teachingHistory } = await supabase
    .from("instructor_teaching_history")
    .select("*")
    .eq("instructor_id", id)
    .order("academic_year", { ascending: false })

  // Fetch approved remarks
  const { data: remarks } = await supabase
    .from("approved_remarks")
    .select("*")
    .eq("instructor_id", id)
    .order("created_at", { ascending: false })
    .limit(10)

  // Group teaching history by academic year
  const historyByYear = teachingHistory?.reduce(
    (acc, item) => {
      const key = `${item.academic_year} Sem ${item.semester}`
      if (!acc[key]) acc[key] = []
      acc[key].push(item)
      return acc
    },
    {} as Record<string, typeof teachingHistory>,
  )

  const hasRatings = ratingSummary && ratingSummary.total_ratings > 0

  return (
    <div className="container mx-auto px-4 py-8">
      <Link href="/professors">
        <Button variant="ghost" className="mb-6 -ml-2 gap-2">
          <ArrowLeft className="h-4 w-4" />
          Back to Search
        </Button>
      </Link>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Main Info */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                <div>
                  <CardTitle className="text-2xl">{instructor.name}</CardTitle>
                  <CardDescription className="text-base mt-1">{instructor.department}</CardDescription>
                </div>
                <Link href={`/rate?instructor=${id}`}>
                  <Button className="gap-2">
                    <Star className="h-4 w-4" />
                    Rate Professor
                  </Button>
                </Link>
              </div>
            </CardHeader>
          </Card>

          {/* Teaching History */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="h-5 w-5" />
                Teaching History
              </CardTitle>
            </CardHeader>
            <CardContent>
              {historyByYear && Object.keys(historyByYear).length > 0 ? (
                <div className="space-y-6">
                  {Object.entries(historyByYear).map(([year, courses]) => (
                    <div key={year}>
                      <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                        <Calendar className="h-4 w-4" />
                        {year}
                      </h3>
                      <div className="grid gap-2 sm:grid-cols-2">
                        {courses?.map((course) => (
                          <div
                            key={course.section_id}
                            className="flex items-center justify-between p-3 rounded-lg bg-muted/50 border border-border"
                          >
                            <div>
                              <p className="font-medium text-sm">{course.course_code}</p>
                              <p className="text-xs text-muted-foreground truncate max-w-[180px]">
                                {course.course_title}
                              </p>
                            </div>
                            <div className="flex items-center gap-2">
                              <Badge variant="outline" className="text-xs">
                                {course.section_type === "lecture"
                                  ? "L"
                                  : course.section_type === "tutorial"
                                    ? "T"
                                    : "P"}
                                {course.section_number?.replace(/[LTP]/i, "")}
                              </Badge>
                              {course.is_instructor_in_charge && <Badge className="text-xs">IC</Badge>}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground text-center py-8">
                  No teaching history available for the current semester
                </p>
              )}
            </CardContent>
          </Card>

          {/* Remarks */}
          <Card>
            <CardHeader>
              <CardTitle>Student Remarks</CardTitle>
              <CardDescription>Approved remarks from verified students</CardDescription>
            </CardHeader>
            <CardContent>
              <RemarksList remarks={remarks || []} />
            </CardContent>
          </Card>
        </div>

        {/* Sidebar - Ratings */}
        <div className="space-y-6">
          {hasRatings ? (
            <RatingCard
              ratings={{
                teachingQuality: ratingSummary.avg_teaching_quality || 0,
                gradingLeniency: ratingSummary.avg_grading_leniency || 0,
                approachability: ratingSummary.avg_approachability || 0,
                overall: ratingSummary.avg_overall_rating || 0,
              }}
              totalReviews={ratingSummary.total_ratings}
            />
          ) : (
            <Card>
              <CardContent className="py-8 text-center">
                <Star className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground mb-4">No ratings yet</p>
                <Link href={`/rate?instructor=${id}`}>
                  <Button>Be the first to rate</Button>
                </Link>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Rating Guide</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground space-y-2">
              <p>
                <strong>Teaching:</strong> Clarity, engagement, preparation
              </p>
              <p>
                <strong>Grading:</strong> Fairness and leniency in evaluation
              </p>
              <p>
                <strong>Approachability:</strong> Availability and helpfulness
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
