import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Mail, GraduationCap } from "lucide-react"
import Link from "next/link"

export default function SignUpSuccessPage() {
  return (
    <div className="flex min-h-svh w-full items-center justify-center p-6 md:p-10">
      <div className="w-full max-w-sm">
        <div className="flex flex-col gap-6">
          <div className="flex items-center justify-center gap-2 text-primary">
            <GraduationCap className="h-8 w-8" />
            <span className="text-xl font-semibold">BITS Guide</span>
          </div>

          <Card className="animate-fade-in">
            <CardHeader className="text-center">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                <Mail className="h-6 w-6 text-primary" />
              </div>
              <CardTitle className="text-2xl">Check Your Email</CardTitle>
              <CardDescription>We&apos;ve sent a confirmation link to your BITS email</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div className="rounded-lg bg-muted p-4 text-sm text-muted-foreground">
                <p>Click the link in the email to verify your account and start rating instructors.</p>
                <p className="mt-2">The link will expire in 24 hours.</p>
              </div>

              <div className="flex flex-col gap-2">
                <Button asChild variant="outline" className="w-full bg-transparent">
                  <Link href="/auth/login">Back to Login</Link>
                </Button>
              </div>

              <p className="text-center text-xs text-muted-foreground">
                Didn&apos;t receive the email? Check your spam folder or try signing up again.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
