import { Suspense } from "react"
import { createClient } from "@/lib/supabase/server"
import { ProfessorSearch } from "./professor-search"
import { ProfessorList } from "./professor-list"

export const metadata = {
  title: "Search Professors - BITS Prof Ratings",
  description: "Search and find professor ratings at BITS Pilani",
}

async function ProfessorData({ search, department }: { search?: string; department?: string }) {
  const supabase = await createClient()

  let query = supabase.from("instructor_ratings_summary").select("*").order("instructor_name")

  if (search) {
    query = query.ilike("instructor_name", `%${search}%`)
  }

  if (department && department !== "all") {
    query = query.eq("department", department)
  }

  const { data: professors, error } = await query.limit(50)

  if (error) {
    console.error("Error fetching professors:", error)
    return <p className="text-muted-foreground">Error loading professors</p>
  }

  // Get unique departments for filter
  const { data: departments } = await supabase.from("instructors").select("department").order("department")

  const uniqueDepartments = [...new Set(departments?.map((d) => d.department) || [])]

  return <ProfessorList professors={professors || []} departments={uniqueDepartments} currentDepartment={department} />
}

export default async function ProfessorsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; department?: string }>
}) {
  const params = await searchParams

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2">Search Professors</h1>
        <p className="text-muted-foreground">Find professors and view their ratings history</p>
      </div>

      <ProfessorSearch defaultValue={params.q} />

      <Suspense fallback={<ProfessorListSkeleton />}>
        <ProfessorData search={params.q} department={params.department} />
      </Suspense>
    </div>
  )
}

function ProfessorListSkeleton() {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 mt-6">
      {[...Array(6)].map((_, i) => (
        <div key={i} className="h-48 rounded-xl bg-muted animate-pulse" />
      ))}
    </div>
  )
}
