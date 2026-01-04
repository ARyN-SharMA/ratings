"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { RatingInput } from "@/components/rating-input"
import { createClient } from "@/lib/supabase/client"
import { Check, AlertCircle, Loader2 } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"

interface Section {
  section_id: string
  course_id: string
  course_code: string
  course_title: string
  instructor_id: string
  instructor_name: string
  section_type: string
  section_number: string
}

interface Instructor {
  id: string
  name: string
  department: string
}

export function RateForm({
  sections,
  ratedSectionIds,
  selectedInstructor,
}: {
  sections: Section[]
  ratedSectionIds: Set<string>
  selectedInstructor: Instructor | null
}) {
  const router = useRouter()
  const supabase = createClient()

  const [selectedSectionId, setSelectedSectionId] = React.useState<string>("")
  const [ratings, setRatings] = React.useState({
    teachingQuality: 0,
    gradingLeniency: 0,
    approachability: 0,
    overall: 0,
  })
  const [remarks, setRemarks] = React.useState("")
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [success, setSuccess] = React.useState(false)

  // Filter sections for selected instructor if provided
  const filteredSections = selectedInstructor
    ? sections.filter((s) => s.instructor_id === selectedInstructor.id)
    : sections

  // Group sections by instructor
  const sectionsByInstructor = filteredSections.reduce(
    (acc, section) => {
      if (!acc[section.instructor_name]) {
        acc[section.instructor_name] = []
      }
      acc[section.instructor_name].push(section)
      return acc
    },
    {} as Record<string, Section[]>,
  )

  const selectedSection = sections.find((s) => s.section_id === selectedSectionId)
  const alreadyRated = selectedSectionId ? ratedSectionIds.has(selectedSectionId) : false

  const isValid = selectedSectionId && ratings.teachingQuality > 0 && ratings.overall > 0 && !alreadyRated

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!isValid) return

    setIsSubmitting(true)
    setError(null)

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) throw new Error("Not authenticated")

      const { error: insertError } = await supabase.from("ratings").insert({
        section_id: selectedSectionId,
        user_id: user.id,
        teaching_quality: ratings.teachingQuality,
        grading_leniency: ratings.gradingLeniency,
        approachability: ratings.approachability,
        overall_rating: ratings.overall,
        remarks: remarks.trim() || null,
      })

      if (insertError) {
        if (insertError.code === "23505") {
          throw new Error("You have already rated this section")
        }
        throw insertError
      }

      setSuccess(true)
      setTimeout(() => {
        router.push(`/professors/${selectedSection?.instructor_id}`)
        router.refresh()
      }, 1500)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to submit rating")
    } finally {
      setIsSubmitting(false)
    }
  }

  if (success) {
    return (
      <Card className="border-rating-good">
        <CardContent className="py-12 text-center">
          <div className="w-16 h-16 rounded-full bg-rating-good/20 flex items-center justify-center mx-auto mb-4">
            <Check className="h-8 w-8 text-rating-good" />
          </div>
          <h2 className="text-xl font-semibold text-foreground mb-2">Rating Submitted!</h2>
          <p className="text-muted-foreground">Thank you for your contribution. Redirecting...</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Section Selection */}
      <Card>
        <CardHeader>
          <CardTitle>Select Course Section</CardTitle>
          <CardDescription>
            {selectedInstructor ? `Rating ${selectedInstructor.name}` : "Choose the course section you want to rate"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Select value={selectedSectionId} onValueChange={setSelectedSectionId}>
            <SelectTrigger className="h-12">
              <SelectValue placeholder="Select a course section..." />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(sectionsByInstructor).map(([instructorName, instructorSections]) => (
                <React.Fragment key={instructorName}>
                  <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground bg-muted">
                    {instructorName}
                  </div>
                  {instructorSections.map((section) => {
                    const isRated = ratedSectionIds.has(section.section_id)
                    return (
                      <SelectItem
                        key={section.section_id}
                        value={section.section_id}
                        disabled={isRated}
                        className="py-3"
                      >
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-sm">{section.course_code}</span>
                          <span className="text-muted-foreground">-</span>
                          <span className="text-sm truncate max-w-[200px]">{section.course_title}</span>
                          <span className="text-xs bg-muted px-1.5 py-0.5 rounded">
                            {section.section_type === "lecture" ? "L" : section.section_type === "tutorial" ? "T" : "P"}
                          </span>
                          {isRated && <span className="text-xs text-muted-foreground">(Already rated)</span>}
                        </div>
                      </SelectItem>
                    )
                  })}
                </React.Fragment>
              ))}
            </SelectContent>
          </Select>

          {alreadyRated && (
            <Alert variant="destructive" className="mt-4">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>You have already rated this section</AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* Rating Inputs */}
      <Card>
        <CardHeader>
          <CardTitle>Your Ratings</CardTitle>
          <CardDescription>Rate on a scale of 1-10</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <RatingInput
            value={ratings.teachingQuality}
            onChange={(v) => setRatings((prev) => ({ ...prev, teachingQuality: v }))}
            label="Teaching Quality *"
            disabled={!selectedSectionId || alreadyRated}
          />
          <RatingInput
            value={ratings.gradingLeniency}
            onChange={(v) => setRatings((prev) => ({ ...prev, gradingLeniency: v }))}
            label="Grading Leniency"
            disabled={!selectedSectionId || alreadyRated}
          />
          <RatingInput
            value={ratings.approachability}
            onChange={(v) => setRatings((prev) => ({ ...prev, approachability: v }))}
            label="Approachability"
            disabled={!selectedSectionId || alreadyRated}
          />
          <RatingInput
            value={ratings.overall}
            onChange={(v) => setRatings((prev) => ({ ...prev, overall: v }))}
            label="Overall Rating *"
            disabled={!selectedSectionId || alreadyRated}
          />
        </CardContent>
      </Card>

      {/* Remarks */}
      <Card>
        <CardHeader>
          <CardTitle>Additional Remarks</CardTitle>
          <CardDescription>
            Optional. Share specific feedback about your experience. All remarks are moderated before being displayed.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <Label htmlFor="remarks">Your Remarks</Label>
            <Textarea
              id="remarks"
              placeholder="E.g., 'Great at explaining complex concepts...' or 'Could improve on...' "
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              disabled={!selectedSectionId || alreadyRated}
              rows={4}
              maxLength={500}
            />
            <p className="text-xs text-muted-foreground text-right">{remarks.length}/500</p>
          </div>
        </CardContent>
      </Card>

      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <Button type="submit" size="lg" className="w-full" disabled={!isValid || isSubmitting}>
        {isSubmitting ? (
          <>
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            Submitting...
          </>
        ) : (
          "Submit Rating"
        )}
      </Button>

      <p className="text-xs text-muted-foreground text-center">
        Your rating is anonymous. We only store it to prevent duplicate submissions.
      </p>
    </form>
  )
}
