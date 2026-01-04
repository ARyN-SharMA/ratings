import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Search, Users, Star, BarChart3, ArrowRight } from "lucide-react"

export default function HomePage() {
  const features = [
    {
      icon: Search,
      title: "Search Professors",
      description: "Find professors by name, department, or course code. See their complete teaching history.",
    },
    {
      icon: Star,
      title: "Rate Your Experience",
      description: "Share your experience with teaching quality, grading, and approachability on a 0-10 scale.",
    },
    {
      icon: BarChart3,
      title: "View Insights",
      description: "See aggregated ratings, trends over semesters, and read verified student remarks.",
    },
  ]

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <main className="flex-1">
        <div className="container mx-auto px-4 py-12">
          {/* Hero Section */}
          <section className="text-center mb-16 animate-in-fade">
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-foreground mb-4 text-balance">
              Professor Ratings for BITS Pilani
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8 text-pretty">
              Crowdsourced ratings to help you make informed decisions about your courses. Search professors, view
              ratings, and share your own experiences.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/professors">
                <Button size="lg" className="gap-2 w-full sm:w-auto">
                  <Search className="h-5 w-5" />
                  Search Professors
                </Button>
              </Link>
              <Link href="/rate">
                <Button size="lg" variant="outline" className="gap-2 w-full sm:w-auto bg-transparent">
                  <Star className="h-5 w-5" />
                  Rate a Professor
                </Button>
              </Link>
            </div>
          </section>

          {/* Features */}
          <section className="grid gap-6 md:grid-cols-3 mb-16">
            {features.map((feature, index) => (
              <Card
                key={feature.title}
                className={`animate-in-slide-up stagger-${index + 1} hover:shadow-lg transition-shadow`}
              >
                <CardHeader>
                  <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                    <feature.icon className="h-6 w-6 text-primary" />
                  </div>
                  <CardTitle>{feature.title}</CardTitle>
                  <CardDescription>{feature.description}</CardDescription>
                </CardHeader>
              </Card>
            ))}
          </section>

          {/* Stats Section */}
          <section className="text-center mb-16">
            <Card className="bg-muted/50">
              <CardContent className="py-8">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                  <div>
                    <p className="text-3xl font-bold text-foreground">60+</p>
                    <p className="text-sm text-muted-foreground">Professors</p>
                  </div>
                  <div>
                    <p className="text-3xl font-bold text-foreground">50+</p>
                    <p className="text-sm text-muted-foreground">Courses</p>
                  </div>
                  <div>
                    <p className="text-3xl font-bold text-foreground">2025-26</p>
                    <p className="text-sm text-muted-foreground">Current Semester</p>
                  </div>
                  <div>
                    <p className="text-3xl font-bold text-foreground">
                      <Users className="h-8 w-8 mx-auto" />
                    </p>
                    <p className="text-sm text-muted-foreground">BITS Students Only</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>

          {/* CTA */}
          <section className="text-center">
            <Card className="bg-primary text-primary-foreground">
              <CardContent className="py-12">
                <h2 className="text-2xl font-bold mb-4">Ready to contribute?</h2>
                <p className="mb-6 opacity-90">Sign in with your BITS email to start rating professors.</p>
                <Link href="/auth/login">
                  <Button variant="secondary" size="lg" className="gap-2">
                    Get Started
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  )
}
