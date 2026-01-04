"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { createClient } from "@/lib/supabase/client"
import { Archive, Loader2, Check } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Alert, AlertDescription } from "@/components/ui/alert"

export function ArchiveActions({
  currentRatings,
  approvedRemarks,
}: {
  currentRatings: number
  approvedRemarks: number
}) {
  const router = useRouter()
  const supabase = createClient()

  const [confirmOpen, setConfirmOpen] = React.useState(false)
  const [isArchiving, setIsArchiving] = React.useState(false)
  const [result, setResult] = React.useState<{
    success: boolean
    archived: number
    deleted: number
    remarks: number
  } | null>(null)
  const [error, setError] = React.useState<string | null>(null)

  const handleArchive = async () => {
    setIsArchiving(true)
    setError(null)

    try {
      // Call the archive function
      const { data, error: rpcError } = await supabase.rpc("archive_semester_ratings", {
        target_academic_year: "2025-26",
        target_semester: 2,
      })

      if (rpcError) throw rpcError

      setResult({
        success: true,
        archived: data?.[0]?.archived_count || 0,
        deleted: data?.[0]?.deleted_ratings || 0,
        remarks: data?.[0]?.preserved_remarks || 0,
      })

      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to archive ratings")
    } finally {
      setIsArchiving(false)
      setConfirmOpen(false)
    }
  }

  if (result?.success) {
    return (
      <Card className="border-rating-good">
        <CardContent className="py-8 text-center">
          <div className="w-16 h-16 rounded-full bg-rating-good/20 flex items-center justify-center mx-auto mb-4">
            <Check className="h-8 w-8 text-rating-good" />
          </div>
          <h2 className="text-xl font-semibold text-foreground mb-2">Archive Complete!</h2>
          <div className="text-sm text-muted-foreground space-y-1">
            <p>{result.archived} instructor rating summaries created</p>
            <p>{result.deleted} individual ratings archived</p>
            <p>{result.remarks} remarks preserved</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Archive Current Semester</CardTitle>
          <CardDescription>
            This will aggregate all individual ratings into averages, preserve approved remarks, and clear the ratings
            table for the new semester.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {error && (
            <Alert variant="destructive" className="mb-4">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="p-4 rounded-lg bg-muted/50 border border-border mb-4">
            <h4 className="font-medium text-foreground mb-2">What will happen:</h4>
            <ul className="text-sm text-muted-foreground space-y-1">
              <li>• {currentRatings} individual ratings will be aggregated into averages</li>
              <li>• {approvedRemarks} approved remarks will be preserved</li>
              <li>• Individual rating records will be deleted (averages are kept)</li>
              <li>• Pending moderation items will be cleared</li>
            </ul>
          </div>

          <Button
            onClick={() => setConfirmOpen(true)}
            className="w-full gap-2"
            variant="destructive"
            disabled={currentRatings === 0}
          >
            <Archive className="h-4 w-4" />
            Archive 2025-26 Semester 2
          </Button>
        </CardContent>
      </Card>

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Archive</DialogTitle>
            <DialogDescription>
              This action cannot be undone. Individual rating records will be permanently deleted after aggregation.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmOpen(false)} disabled={isArchiving}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleArchive} disabled={isArchiving}>
              {isArchiving ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Archiving...
                </>
              ) : (
                "Confirm Archive"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
