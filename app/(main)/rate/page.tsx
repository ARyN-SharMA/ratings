import { Suspense } from "react"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { RateForm } from "./rate-form"

export const metadata = {
  title: "Rate a Professor - BITS Prof Ratings",
  description: "Share your experience with your professors",
}

async function RatePageContent({ instructorId }: { instructorId?: string }) {
  const supabase = await createClient()

  // Check if user is authenticated
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/login?redirect=/rate")
  }

  // Fetch all course sections with instructor info for the current semester
  const { data: sections } = await supabase
    .from("course_sections_with_ratings")
    .select("*")
    .eq("academic_year", "2025-26")
    .eq("semester", 2)
    .order("course_code")

  // Fetch user's existing ratings to prevent duplicates
  const { data: userRatings } = await supabase.from("ratings").select("section_id").eq("user_id", user.id)

  const ratedSectionIds = new Set(userRatings?.map((r) => r.section_id) || [])

  // Get selected instructor if provided
  let selectedInstructor = null
  if (instructorId) {
    const { data: instructor } = await supabase.from("instructors").select("*").eq("id", instructorId).single()

    selectedInstructor = instructor
  }

  return (
    <RateForm sections={sections || []} ratedSectionIds={ratedSectionIds} selectedInstructor={selectedInstructor} />
  )
}

export default async function RatePage({
  searchParams,
}: {
  searchParams: Promise<{ instructor?: string }>
}) {
  const params = await searchParams

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2">Rate a Professor</h1>
        <p className="text-muted-foreground">
          Share your experience to help fellow students. All ratings are anonymous and moderated.
        </p>
      </div>

      <Suspense fallback={<RateFormSkeleton />}>
        <RatePageContent instructorId={params.instructor} />
      </Suspense>
    </div>
  )
}

function RateFormSkeleton() {
  return (
    <div className="space-y-6">
      <div className="h-12 bg-muted rounded-lg animate-pulse" />
      <div className="h-48 bg-muted rounded-lg animate-pulse" />
      <div className="h-12 bg-muted rounded-lg animate-pulse" />
    </div>
  )
}
