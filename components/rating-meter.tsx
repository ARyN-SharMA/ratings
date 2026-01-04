"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

interface RatingMeterProps {
  value: number // 0-10 scale
  label?: string
  showValue?: boolean
  size?: "sm" | "md" | "lg"
  animated?: boolean
  className?: string
}

function getRatingColor(value: number): string {
  if (value >= 8) return "bg-rating-excellent"
  if (value >= 6) return "bg-rating-good"
  if (value >= 5) return "bg-rating-average"
  if (value >= 3) return "bg-rating-below"
  return "bg-rating-poor"
}

function getRatingLabel(value: number): string {
  if (value >= 8) return "Excellent"
  if (value >= 6) return "Good"
  if (value >= 5) return "Average"
  if (value >= 3) return "Below Avg"
  return "Poor"
}

export function RatingMeter({
  value,
  label,
  showValue = true,
  size = "md",
  animated = true,
  className,
}: RatingMeterProps) {
  const [displayValue, setDisplayValue] = React.useState(animated ? 0 : value)
  const percentage = (value / 10) * 100

  React.useEffect(() => {
    if (!animated) {
      setDisplayValue(value)
      return
    }

    const duration = 800
    const steps = 20
    const increment = value / steps
    const stepDuration = duration / steps
    let current = 0

    const timer = setInterval(() => {
      current += increment
      if (current >= value) {
        setDisplayValue(value)
        clearInterval(timer)
      } else {
        setDisplayValue(current)
      }
    }, stepDuration)

    return () => clearInterval(timer)
  }, [value, animated])

  const sizeClasses = {
    sm: "h-1.5",
    md: "h-2.5",
    lg: "h-3.5",
  }

  const textSizes = {
    sm: "text-xs",
    md: "text-sm",
    lg: "text-base",
  }

  return (
    <div className={cn("w-full", className)}>
      {(label || showValue) && (
        <div className="flex items-center justify-between mb-1.5">
          {label && <span className={cn("font-medium text-foreground", textSizes[size])}>{label}</span>}
          {showValue && (
            <div className="flex items-center gap-1.5">
              <span
                className={cn(
                  "font-mono font-semibold tabular-nums text-foreground",
                  textSizes[size],
                  animated && "animate-number-pop",
                )}
              >
                {displayValue.toFixed(1)}
              </span>
              <span className={cn("text-muted-foreground", size === "sm" ? "text-[10px]" : "text-xs")}>/10</span>
            </div>
          )}
        </div>
      )}
      <div className={cn("relative w-full overflow-hidden rounded-full bg-muted", sizeClasses[size])}>
        {/* Tick marks for academic look */}
        <div className="absolute inset-0 flex justify-between px-px">
          {[...Array(10)].map((_, i) => (
            <div key={i} className="w-px h-full bg-background/30" />
          ))}
        </div>

        {/* Fill bar */}
        <div
          className={cn(
            "h-full rounded-full transition-all duration-700 ease-out",
            getRatingColor(value),
            animated && "animate-meter-fill",
          )}
          style={{
            width: `${percentage}%`,
            animationFillMode: "forwards",
          }}
        />
      </div>
    </div>
  )
}

// Compact inline rating display
interface RatingBadgeProps {
  value: number
  size?: "sm" | "md"
  className?: string
}

export function RatingBadge({ value, size = "md", className }: RatingBadgeProps) {
  const sizeClasses = {
    sm: "text-xs px-1.5 py-0.5 gap-1",
    md: "text-sm px-2 py-1 gap-1.5",
  }

  return (
    <div
      className={cn(
        "inline-flex items-center rounded-md font-medium",
        "bg-muted border border-border",
        sizeClasses[size],
        className,
      )}
    >
      <div className={cn("w-2 h-2 rounded-full", getRatingColor(value))} />
      <span className="font-mono tabular-nums">{value.toFixed(1)}</span>
    </div>
  )
}

// Card for displaying all rating dimensions
interface RatingCardProps {
  ratings: {
    teachingQuality: number
    gradingLeniency: number
    approachability: number
    overall: number
  }
  totalReviews?: number
  className?: string
}

export function RatingCard({ ratings, totalReviews, className }: RatingCardProps) {
  return (
    <div className={cn("space-y-4 p-4 rounded-xl bg-card border border-border", className)}>
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-foreground">Rating Breakdown</h3>
        {totalReviews !== undefined && (
          <span className="text-sm text-muted-foreground">
            {totalReviews} {totalReviews === 1 ? "review" : "reviews"}
          </span>
        )}
      </div>

      <div className="space-y-3">
        <RatingMeter value={ratings.teachingQuality} label="Teaching Quality" size="md" />
        <RatingMeter value={ratings.gradingLeniency} label="Grading Leniency" size="md" />
        <RatingMeter value={ratings.approachability} label="Approachability" size="md" />
      </div>

      <div className="pt-3 border-t border-border">
        <div className="flex items-center justify-between">
          <span className="font-semibold text-foreground">Overall</span>
          <div className="flex items-center gap-2">
            <span className="text-2xl font-bold font-mono tabular-nums text-foreground">
              {ratings.overall.toFixed(1)}
            </span>
            <span className="text-sm text-muted-foreground">/10</span>
          </div>
        </div>
        <div className="mt-2">
          <RatingMeter value={ratings.overall} showValue={false} size="lg" />
        </div>
      </div>
    </div>
  )
}
