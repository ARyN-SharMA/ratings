"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { createClient } from "@/lib/supabase/client"
import { Check, X, Flag, MessageSquare, Loader2 } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

interface ModerationItem {
  id: string
  rating_id: string
  instructor_id: string
  course_id: string | null
  academic_year: string
  semester: number
  remark: string
  status: string
  created_at: string
  instructors: {
    name: string
    department: string
  } | null
  courses: {
    code: string
    title: string
  } | null
}

export function ModerationQueue({ initialRemarks }: { initialRemarks: ModerationItem[] }) {
  const router = useRouter()
  const supabase = createClient()

  const [remarks, setRemarks] = React.useState(initialRemarks)
  const [processingId, setProcessingId] = React.useState<string | null>(null)
  const [rejectDialog, setRejectDialog] = React.useState<{ open: boolean; id: string | null; reason: string }>({
    open: false,
    id: null,
    reason: "",
  })

  const handleAction = async (id: string, action: "approved" | "rejected" | "flagged", reason?: string) => {
    setProcessingId(id)

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()

      const { error } = await supabase
        .from("moderation_queue")
        .update({
          status: action,
          reviewed_by: user?.id,
          reviewed_at: new Date().toISOString(),
          rejection_reason: reason || null,
        })
        .eq("id", id)

      if (error) throw error

      // Remove from local state
      setRemarks((prev) => prev.filter((r) => r.id !== id))
      router.refresh()
    } catch (err) {
      console.error("Error updating moderation status:", err)
    } finally {
      setProcessingId(null)
      setRejectDialog({ open: false, id: null, reason: "" })
    }
  }

  if (remarks.length === 0) {
    return (
      <Card className="text-center py-12">
        <CardContent>
          <MessageSquare className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <p className="text-muted-foreground">No pending remarks to moderate</p>
          <p className="text-sm text-muted-foreground mt-1">All caught up!</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <>
      <div className="space-y-4">
        {remarks.map((item, index) => (
          <Card key={item.id} className="animate-in-slide-up" style={{ animationDelay: `${index * 50}ms` }}>
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <CardTitle className="text-base">{item.instructors?.name || "Unknown Instructor"}</CardTitle>
                  <CardDescription>
                    {item.courses?.code} - {item.courses?.title || "Unknown Course"}
                  </CardDescription>
                </div>
                <Badge variant="outline">
                  {item.academic_year} Sem {item.semester}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="p-4 rounded-lg bg-muted/50 border border-border mb-4">
                <p className="text-sm text-foreground">{item.remark}</p>
              </div>

              <div className="flex items-center justify-between">
                <p className="text-xs text-muted-foreground">
                  Submitted {new Date(item.created_at).toLocaleDateString()}
                </p>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    className="gap-1.5 text-rating-poor hover:text-rating-poor bg-transparent"
                    onClick={() => setRejectDialog({ open: true, id: item.id, reason: "" })}
                    disabled={processingId === item.id}
                  >
                    <X className="h-4 w-4" />
                    Reject
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="gap-1.5 bg-transparent"
                    onClick={() => handleAction(item.id, "flagged")}
                    disabled={processingId === item.id}
                  >
                    {processingId === item.id ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Flag className="h-4 w-4" />
                    )}
                    Flag
                  </Button>
                  <Button
                    size="sm"
                    className="gap-1.5 bg-rating-good hover:bg-rating-good/90 text-white"
                    onClick={() => handleAction(item.id, "approved")}
                    disabled={processingId === item.id}
                  >
                    {processingId === item.id ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Check className="h-4 w-4" />
                    )}
                    Approve
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Reject Dialog */}
      <Dialog open={rejectDialog.open} onOpenChange={(open) => setRejectDialog((prev) => ({ ...prev, open }))}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject Remark</DialogTitle>
            <DialogDescription>Optionally provide a reason for rejecting this remark.</DialogDescription>
          </DialogHeader>
          <Textarea
            placeholder="Reason for rejection (optional)..."
            value={rejectDialog.reason}
            onChange={(e) => setRejectDialog((prev) => ({ ...prev, reason: e.target.value }))}
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setRejectDialog({ open: false, id: null, reason: "" })}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => rejectDialog.id && handleAction(rejectDialog.id, "rejected", rejectDialog.reason)}
            >
              Reject
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
