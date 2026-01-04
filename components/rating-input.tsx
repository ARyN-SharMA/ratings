"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

interface RatingInputProps {
  value: number
  onChange: (value: number) => void
  label?: string
  disabled?: boolean
  className?: string
}

export function RatingInput({ value, onChange, label, disabled = false, className }: RatingInputProps) {
  const [hoverValue, setHoverValue] = React.useState<number | null>(null)
  const displayValue = hoverValue ?? value

  const getSegmentColor = (index: number, currentValue: number): string => {
    if (index >= currentValue) return "bg-muted"
    if (currentValue >= 8) return "bg-rating-excellent"
    if (currentValue >= 6) return "bg-rating-good"
    if (currentValue >= 5) return "bg-rating-average"
    if (currentValue >= 3) return "bg-rating-below"
    return "bg-rating-poor"
  }

  const getLabel = (val: number): string => {
    if (val >= 9) return "Outstanding"
    if (val >= 8) return "Excellent"
    if (val >= 7) return "Very Good"
    if (val >= 6) return "Good"
    if (val >= 5) return "Average"
    if (val >= 4) return "Below Average"
    if (val >= 3) return "Poor"
    if (val >= 2) return "Very Poor"
    if (val >= 1) return "Terrible"
    return "Select rating"
  }

  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex items-center justify-between">
        {label && <label className="text-sm font-medium text-foreground">{label}</label>}
        <div className="flex items-center gap-2">
          <span className="text-lg font-mono font-semibold tabular-nums text-foreground">{displayValue || "-"}</span>
          <span className="text-xs text-muted-foreground">/10</span>
          <span
            className={cn(
              "text-xs px-2 py-0.5 rounded-full transition-colors duration-200",
              displayValue >= 6
                ? "bg-rating-good/20 text-rating-good"
                : displayValue >= 4
                  ? "bg-rating-average/20 text-rating-average"
                  : displayValue > 0
                    ? "bg-rating-poor/20 text-rating-poor"
                    : "bg-muted text-muted-foreground",
            )}
          >
            {getLabel(displayValue)}
          </span>
        </div>
      </div>

      <div className="flex gap-1 h-10" onMouseLeave={() => setHoverValue(null)}>
        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
          <button
            key={num}
            type="button"
            disabled={disabled}
            onClick={() => onChange(num)}
            onMouseEnter={() => setHoverValue(num)}
            className={cn(
              "flex-1 rounded-md transition-all duration-150",
              "hover:scale-y-110 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
              "disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-y-100",
              getSegmentColor(num, displayValue),
              num <= displayValue && "shadow-sm",
            )}
            aria-label={`Rate ${num} out of 10`}
          />
        ))}
      </div>

      {/* Scale labels */}
      <div className="flex justify-between text-[10px] text-muted-foreground px-1">
        <span>Poor</span>
        <span>Average</span>
        <span>Excellent</span>
      </div>
    </div>
  )
}
