import { redirect } from "next/navigation"
import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { MessageSquare, Archive, Upload } from "lucide-react"

export const metadata = {
  title: "Admin Dashboard - BITS Prof Ratings",
  description: "Moderation and administration tools",
}

export default async function AdminPage() {
  const supabase = await createClient()

  // Check if user is authenticated and is admin
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/login?redirect=/admin")
  }

  const { data: profile } = await supabase.from("profiles").select("is_admin").eq("id", user.id).single()

  if (!profile?.is_admin) {
    redirect("/")
  }

  // Get stats
  const { count: pendingCount } = await supabase
    .from("moderation_queue")
    .select("*", { count: "exact", head: true })
    .eq("status", "pending")

  const { count: totalRatings } = await supabase.from("ratings").select("*", { count: "exact", head: true })

  const { count: totalInstructors } = await supabase.from("instructors").select("*", { count: "exact", head: true })

  const { count: totalCourses } = await supabase.from("courses").select("*", { count: "exact", head: true })

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2">Admin Dashboard</h1>
        <p className="text-muted-foreground">Manage ratings, moderate remarks, and upload timetables</p>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4 mb-8">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Pending Moderation</CardDescription>
            <CardTitle className="text-3xl">{pendingCount || 0}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Ratings</CardDescription>
            <CardTitle className="text-3xl">{totalRatings || 0}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Instructors</CardDescription>
            <CardTitle className="text-3xl">{totalInstructors || 0}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Courses</CardDescription>
            <CardTitle className="text-3xl">{totalCourses || 0}</CardTitle>
          </CardHeader>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Link href="/admin/moderation">
          <Card className="h-full hover:shadow-lg transition-shadow cursor-pointer group">
            <CardHeader>
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                <MessageSquare className="h-6 w-6 text-primary" />
              </div>
              <CardTitle>Moderation Queue</CardTitle>
              <CardDescription>Review and approve student remarks. {pendingCount || 0} pending items.</CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant="outline" className="w-full gap-2 bg-transparent">
                Review Remarks
              </Button>
            </CardContent>
          </Card>
        </Link>

        <Link href="/admin/archive">
          <Card className="h-full hover:shadow-lg transition-shadow cursor-pointer group">
            <CardHeader>
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                <Archive className="h-6 w-6 text-primary" />
              </div>
              <CardTitle>Year-End Archive</CardTitle>
              <CardDescription>Archive ratings for the current semester and prepare for the next one.</CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant="outline" className="w-full gap-2 bg-transparent">
                Manage Archives
              </Button>
            </CardContent>
          </Card>
        </Link>

        <Link href="/admin/upload">
          <Card className="h-full hover:shadow-lg transition-shadow cursor-pointer group">
            <CardHeader>
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                <Upload className="h-6 w-6 text-primary" />
              </div>
              <CardTitle>Upload Timetable</CardTitle>
              <CardDescription>Upload new semester timetable data to update courses and sections.</CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant="outline" className="w-full gap-2 bg-transparent">
                Upload Data
              </Button>
            </CardContent>
          </Card>
        </Link>
      </div>
    </div>
  )
}
