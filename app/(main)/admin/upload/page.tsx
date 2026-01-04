import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { ArrowLeft, FileText, Info } from "lucide-react"

export const metadata = {
  title: "Upload Timetable - Admin",
  description: "Upload new semester timetable data",
}

export default async function UploadPage() {
  const supabase = await createClient()

  // Check admin access
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/login?redirect=/admin/upload")
  }

  const { data: profile } = await supabase.from("profiles").select("is_admin").eq("id", user.id).single()

  if (!profile?.is_admin) {
    redirect("/")
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      <Link href="/admin">
        <Button variant="ghost" className="mb-6 -ml-2 gap-2">
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </Button>
      </Link>

      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2">Upload Timetable</h1>
        <p className="text-muted-foreground">Upload new semester timetable data to update courses and sections</p>
      </div>

      {/* Info Card */}
      <Card className="mb-6 border-primary/20">
        <CardContent className="py-4">
          <div className="flex items-start gap-3">
            <Info className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-medium text-foreground">How to update timetable data</p>
              <p className="text-sm text-muted-foreground mt-1">
                For now, timetable updates are done through SQL scripts. Contact the developer to process a new
                timetable PDF for the upcoming semester.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Steps */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Update Process
          </CardTitle>
          <CardDescription>Follow these steps for each new semester</CardDescription>
        </CardHeader>
        <CardContent>
          <ol className="space-y-4">
            <li className="flex gap-4">
              <span className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-medium">
                1
              </span>
              <div>
                <p className="font-medium text-foreground">Archive Previous Semester</p>
                <p className="text-sm text-muted-foreground">
                  Use the Year-End Archive page to aggregate ratings and clear individual records
                </p>
              </div>
            </li>
            <li className="flex gap-4">
              <span className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-medium">
                2
              </span>
              <div>
                <p className="font-medium text-foreground">Obtain New Timetable PDF</p>
                <p className="text-sm text-muted-foreground">
                  Download the official timetable PDF from the BITS academic portal
                </p>
              </div>
            </li>
            <li className="flex gap-4">
              <span className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-medium">
                3
              </span>
              <div>
                <p className="font-medium text-foreground">Process and Import</p>
                <p className="text-sm text-muted-foreground">
                  The timetable data will be parsed and imported into the database, creating new course sections while
                  preserving historical instructor ratings
                </p>
              </div>
            </li>
            <li className="flex gap-4">
              <span className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-medium">
                4
              </span>
              <div>
                <p className="font-medium text-foreground">Verify Data</p>
                <p className="text-sm text-muted-foreground">
                  Check that courses, instructors, and sections are correctly imported
                </p>
              </div>
            </li>
          </ol>

          <div className="mt-6 pt-6 border-t border-border">
            <p className="text-sm text-muted-foreground">
              Need help? Contact the development team to process a new timetable upload.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
