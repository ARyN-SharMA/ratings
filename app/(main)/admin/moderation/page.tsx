import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { ModerationQueue } from "./moderation-queue"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"

export const metadata = {
  title: "Moderation Queue - Admin",
  description: "Review and moderate student remarks",
}

export default async function ModerationPage() {
  const supabase = await createClient()

  // Check admin access
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/login?redirect=/admin/moderation")
  }

  const { data: profile } = await supabase.from("profiles").select("is_admin").eq("id", user.id).single()

  if (!profile?.is_admin) {
    redirect("/")
  }

  // Fetch pending remarks with instructor info
  const { data: pendingRemarks } = await supabase
    .from("moderation_queue")
    .select(
      `
      *,
      instructors:instructor_id (name, department),
      courses:course_id (code, title)
    `,
    )
    .eq("status", "pending")
    .order("created_at", { ascending: true })

  return (
    <div className="container mx-auto px-4 py-8">
      <Link href="/admin">
        <Button variant="ghost" className="mb-6 -ml-2 gap-2">
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </Button>
      </Link>

      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2">Moderation Queue</h1>
        <p className="text-muted-foreground">Review and approve or reject student remarks before they are published</p>
      </div>

      <ModerationQueue initialRemarks={pendingRemarks || []} />
    </div>
  )
}
