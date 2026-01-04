"use client"

import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { RatingMeter, RatingBadge } from "@/components/rating-meter"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Users } from "lucide-react"

interface Professor {
  instructor_id: string
  instructor_name: string
  department: string | null
  total_ratings: number
  avg_teaching_quality: number | null
  avg_grading_leniency: number | null
  avg_approachability: number | null
  avg_overall_rating: number | null
  composite_rating: number | null
}

export function ProfessorList({
  professors,
  departments,
  currentDepartment,
}: {
  professors: Professor[]
  departments: string[]
  currentDepartment?: string
}) {
  const router = useRouter()
  const searchParams = useSearchParams()

  const handleDepartmentChange = (value: string) => {
    const params = new URLSearchParams(searchParams.toString())
    if (value && value !== "all") {
      params.set("department", value)
    } else {
      params.delete("department")
    }
    router.push(`/professors?${params.toString()}`)
  }

  return (
    <div className="mt-6">
      <div className="flex items-center justify-between mb-6">
        <p className="text-sm text-muted-foreground">
          {professors.length} professor{professors.length !== 1 ? "s" : ""} found
        </p>
        <Select value={currentDepartment || "all"} onValueChange={handleDepartmentChange}>
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder="All Departments" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Departments</SelectItem>
            {departments.map((dept) => (
              <SelectItem key={dept} value={dept}>
                {dept}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {professors.length === 0 ? (
        <Card className="text-center py-12">
          <CardContent>
            <Users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">No professors found</p>
            <p className="text-sm text-muted-foreground mt-1">Try a different search term or filter</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {professors.map((prof, index) => (
            <Link key={prof.instructor_id} href={`/professors/${prof.instructor_id}`}>
              <Card
                className={`h-full group cursor-pointer transition-all duration-300 hover:shadow-lg hover:-translate-y-1 animate-in-slide-up`}
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <CardTitle className="text-lg group-hover:text-primary transition-colors truncate">
                        {prof.instructor_name}
                      </CardTitle>
                      <CardDescription className="truncate">{prof.department || "Unknown Department"}</CardDescription>
                    </div>
                    {prof.composite_rating ? (
                      <RatingBadge value={prof.composite_rating} />
                    ) : (
                      <span className="text-xs text-muted-foreground px-2 py-1 bg-muted rounded-md">No ratings</span>
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  {prof.total_ratings > 0 ? (
                    <>
                      <div className="space-y-2 mb-4">
                        <RatingMeter
                          value={prof.avg_teaching_quality || 0}
                          label="Teaching"
                          size="sm"
                          animated={false}
                        />
                        <RatingMeter
                          value={prof.avg_grading_leniency || 0}
                          label="Grading"
                          size="sm"
                          animated={false}
                        />
                        <RatingMeter
                          value={prof.avg_approachability || 0}
                          label="Approachability"
                          size="sm"
                          animated={false}
                        />
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {prof.total_ratings} rating{prof.total_ratings !== 1 ? "s" : ""}
                      </p>
                    </>
                  ) : (
                    <p className="text-sm text-muted-foreground py-4">Be the first to rate this professor</p>
                  )}
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
