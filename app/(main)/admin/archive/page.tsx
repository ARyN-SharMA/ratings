import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { ArrowLeft, Archive, AlertTriangle } from "lucide-react"
import { ArchiveActions } from "./archive-actions"

export const metadata = {
  title: "Year-End Archive - Admin",
  description: "Archive ratings and prepare for new semester",
}

export default async function ArchivePage() {
  const supabase = await createClient()

  // Check admin access
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/login?redirect=/admin/archive")
  }

  const { data: profile } = await supabase.from("profiles").select("is_admin").eq("id", user.id).single()

  if (!profile?.is_admin) {
    redirect("/")
  }

  // Get current ratings count
  const { count: currentRatings } = await supabase.from("ratings").select("*", { count: "exact", head: true })

  // Get pending moderation count
  const { count: pendingModeration } = await supabase
    .from("moderation_queue")
    .select("*", { count: "exact", head: true })
    .eq("status", "pending")

  // Get approved remarks count
  const { count: approvedRemarks } = await supabase
    .from("moderation_queue")
    .select("*", { count: "exact", head: true })
    .eq("status", "approved")

  // Get archived records
  const { data: archivedData } = await supabase
    .from("archived_ratings")
    .select("academic_year, semester")
    .order("academic_year", { ascending: false })
    .limit(10)

  const archivedSemesters = [...new Set(archivedData?.map((d) => `${d.academic_year} Sem ${d.semester}`) || [])]

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      <Link href="/admin">
        <Button variant="ghost" className="mb-6 -ml-2 gap-2">
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </Button>
      </Link>

      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2">Year-End Archive</h1>
        <p className="text-muted-foreground">
          Archive the current semester ratings and prepare the system for a new semester
        </p>
      </div>

      {/* Current Status */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Archive className="h-5 w-5" />
            Current Semester Status
          </CardTitle>
          <CardDescription>2025-26 Semester 2</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="text-center p-4 rounded-lg bg-muted/50">
              <p className="text-2xl font-bold text-foreground">{currentRatings || 0}</p>
              <p className="text-sm text-muted-foreground">Individual Ratings</p>
            </div>
            <div className="text-center p-4 rounded-lg bg-muted/50">
              <p className="text-2xl font-bold text-foreground">{pendingModeration || 0}</p>
              <p className="text-sm text-muted-foreground">Pending Moderation</p>
            </div>
            <div className="text-center p-4 rounded-lg bg-muted/50">
              <p className="text-2xl font-bold text-foreground">{approvedRemarks || 0}</p>
              <p className="text-sm text-muted-foreground">Approved Remarks</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Warning */}
      {(pendingModeration || 0) > 0 && (
        <Card className="mb-6 border-rating-below">
          <CardContent className="py-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-rating-below flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-foreground">Pending Moderation Items</p>
                <p className="text-sm text-muted-foreground">
                  You have {pendingModeration} remarks waiting for moderation. Consider reviewing them before archiving.
                </p>
                <Link href="/admin/moderation">
                  <Button variant="outline" size="sm" className="mt-2 bg-transparent">
                    Review Now
                  </Button>
                </Link>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Archive Action */}
      <ArchiveActions currentRatings={currentRatings || 0} approvedRemarks={approvedRemarks || 0} />

      {/* Previous Archives */}
      {archivedSemesters.length > 0 && (
        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="text-base">Previous Archives</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {archivedSemesters.map((sem) => (
                <span key={sem} className="px-3 py-1 rounded-full bg-muted text-sm text-muted-foreground">
                  {sem}
                </span>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
