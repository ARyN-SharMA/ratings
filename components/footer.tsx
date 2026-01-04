import { GraduationCap } from "lucide-react"

export function Footer() {
  return (
    <footer className="border-t border-border bg-muted/30">
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <GraduationCap className="h-4 w-4" />
            <span>BITS Prof Ratings</span>
          </div>
          <p className="text-sm text-muted-foreground text-center">
            Made with care for BITS Pilani students. Not affiliated with the institute.
          </p>
        </div>
      </div>
    </footer>
  )
}
