"use client"

import { MessageSquare, ThumbsUp, ThumbsDown } from "lucide-react"
import { Badge } from "@/components/ui/badge"

interface Remark {
  id: string
  remark: string
  is_positive: boolean
  academic_year: string
  semester: number
  created_at: string
}

export function RemarksList({ remarks }: { remarks: Remark[] }) {
  if (remarks.length === 0) {
    return (
      <div className="text-center py-8">
        <MessageSquare className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
        <p className="text-muted-foreground">No remarks yet</p>
        <p className="text-sm text-muted-foreground mt-1">Be the first to share your experience</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {remarks.map((remark) => (
        <div key={remark.id} className="p-4 rounded-lg bg-muted/50 border border-border">
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0 mt-1">
              {remark.is_positive ? (
                <ThumbsUp className="h-4 w-4 text-rating-good" />
              ) : (
                <ThumbsDown className="h-4 w-4 text-rating-below" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm text-foreground">{remark.remark}</p>
              <div className="flex items-center gap-2 mt-2">
                <Badge variant="outline" className="text-xs">
                  {remark.academic_year} Sem {remark.semester}
                </Badge>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
