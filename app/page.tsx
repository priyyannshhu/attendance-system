import Link from 'next/link'
import { Button } from '@/components/ui/button'
import {
  CreditCard,
  Wifi,
  Shield,
  Clock,
  Users,
  BarChart3,
  ArrowRight,
  Cpu,
  Zap,
  Radio,
} from 'lucide-react'

const features = [
  {
    icon: CreditCard,
    title: 'RFID Integration',
    description: 'Contactless card scanning with instant identification',
    status: 'ACTIVE',
  },
  {
    icon: Wifi,
    title: 'Real-time Sync',
    description: 'Live data transmission with zero latency tracking',
    status: 'ONLINE',
  },
  {
    icon: Shield,
    title: 'Secure Protocol',
    description: 'Enterprise-grade encryption and secure backups',
    status: 'SECURED',
  },
  {
    icon: Clock,
    title: 'Auto Reports',
    description: 'Automated daily, weekly, and monthly summaries',
    status: 'ENABLED',
  },
  {
    icon: Users,
    title: 'Class Matrix',
    description: 'Organize by grade, section, and academic year',
    status: 'READY',
  },
  {
    icon: BarChart3,
    title: 'Fee Tracking',
    description: 'Complete payment management and monitoring',
    status: 'ACTIVE',
  },
]

const stats = [
  { label: 'SCAN TIME', value: '<0.5s' },
  { label: 'UPTIME', value: '99.9%' },
  { label: 'ACCURACY', value: '100%' },
]

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Background Grid Pattern */}
      <div className="fixed inset-0 grid-pattern opacity-30" />
      <div className="fixed inset-0 scanline opacity-50" />
      
      {/* Ambient Glow */}
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[800px] h-[600px] bg-primary/10 blur-[120px] rounded-full" />
      <div className="fixed bottom-0 right-0 w-[400px] h-[400px] bg-accent/10 blur-[100px] rounded-full" />

      {/* Header */}
      <header className="relative z-10 border-b border-border/50">
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <div className="relative">
              <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-primary/20 border border-primary/30 glow-primary">
                <Cpu className="w-5 h-5 text-primary" />
              </div>
              <div className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-primary animate-pulse" />
            </div>
            <div className="flex flex-col">
              <span className="text-lg font-semibold tracking-tight text-foreground">AttendEase</span>
              <span className="text-[10px] font-mono text-muted-foreground tracking-widest">ROBONINJA SYSTEMS</span>
            </div>
          </Link>
          <div className="flex items-center gap-3">
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full glass-subtle">
              <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
              <span className="text-xs font-mono text-muted-foreground">SYSTEM ONLINE</span>
            </div>
            <Button variant="ghost" className="text-muted-foreground hover:text-foreground" asChild>
              <Link href="/auth/login">Sign in</Link>
            </Button>
            <Button className="glow-primary" asChild>
              <Link href="/auth/sign-up">
                Initialize
                <Zap className="w-4 h-4 ml-1.5" />
              </Link>
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative z-10 py-24 md:py-40">
        <div className="container mx-auto px-6">
          <div className="max-w-4xl mx-auto text-center">
            {/* Status Badge */}
            <div className="inline-flex items-center gap-3 px-4 py-2 rounded-full glass mb-8">
              <Radio className="w-4 h-4 text-primary animate-pulse" />
              <span className="text-sm font-mono text-foreground">RFID ATTENDANCE PROTOCOL v2.0</span>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-primary/20 text-primary border border-primary/30">ACTIVE</span>
            </div>

            {/* Main Headline */}
            <h1 className="text-5xl md:text-7xl font-bold text-foreground mb-6 tracking-tight text-glow">
              Smart Attendance
              <br />
              <span className="text-primary">Automation</span>
            </h1>

            <p className="text-lg md:text-xl text-muted-foreground mb-10 max-w-2xl mx-auto font-light leading-relaxed">
              Next-generation RFID tracking system. Real-time monitoring, 
              instant synchronization, comprehensive analytics for modern educational institutions.
            </p>

            {/* Stats Row */}
            <div className="flex items-center justify-center gap-8 md:gap-16 mb-12">
              {stats.map((stat) => (
                <div key={stat.label} className="text-center">
                  <div className="text-2xl md:text-3xl font-bold font-mono text-primary">{stat.value}</div>
                  <div className="text-[10px] font-mono text-muted-foreground tracking-widest mt-1">{stat.label}</div>
                </div>
              ))}
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button size="lg" className="h-12 px-8 glow-primary text-base" asChild>
                <Link href="/auth/sign-up">
                  Start Free Trial
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" className="h-12 px-8 text-base bg-transparent border-border/50 hover:bg-card/50" asChild>
                <Link href="/auth/login">Access Dashboard</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="relative z-10 py-24 border-t border-border/50">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full glass-subtle mb-6">
              <span className="text-xs font-mono text-muted-foreground">SYSTEM CAPABILITIES</span>
            </div>
            <h2 className="text-3xl md:text-5xl font-bold text-foreground mb-4 tracking-tight">
              Feature Matrix
            </h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Complete attendance management infrastructure with advanced automation
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 max-w-6xl mx-auto">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="group relative p-6 rounded-2xl glass hover:bg-card/80 transition-all duration-300"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-primary/10 border border-primary/20 group-hover:glow-primary transition-all duration-300">
                    <feature.icon className="w-6 h-6 text-primary" />
                  </div>
                  <span className="px-2 py-1 rounded text-[10px] font-mono bg-primary/10 text-primary border border-primary/20">
                    {feature.status}
                  </span>
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2">{feature.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="relative z-10 py-24 border-t border-border/50">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full glass-subtle mb-6">
              <span className="text-xs font-mono text-muted-foreground">INITIALIZATION SEQUENCE</span>
            </div>
            <h2 className="text-3xl md:text-5xl font-bold text-foreground mb-4 tracking-tight">
              Setup Protocol
            </h2>
          </div>

          <div className="grid gap-8 md:grid-cols-3 max-w-5xl mx-auto">
            {[
              {
                step: '01',
                title: 'Register Institution',
                description: 'Initialize your school profile with class structures and student data',
              },
              {
                step: '02',
                title: 'Deploy Hardware',
                description: 'Connect ESP32 scanners and assign RFID cards to students',
              },
              {
                step: '03',
                title: 'Begin Tracking',
                description: 'Automated attendance capture with real-time synchronization',
              },
            ].map((item) => (
              <div key={item.step} className="relative p-6 rounded-2xl glass text-center">
                <div className="text-5xl font-bold font-mono text-primary/30 mb-4">{item.step}</div>
                <h3 className="text-lg font-semibold text-foreground mb-2">{item.title}</h3>
                <p className="text-sm text-muted-foreground">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative z-10 py-24 border-t border-border/50">
        <div className="container mx-auto px-6">
          <div className="max-w-4xl mx-auto rounded-3xl glass p-12 md:p-16 text-center relative overflow-hidden">
            <div className="absolute inset-0 bg-primary/5" />
            <div className="relative z-10">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/20 border border-primary/30 mb-6">
                <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                <span className="text-xs font-mono text-primary">READY TO DEPLOY</span>
              </div>
              <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
                Initialize Your System
              </h2>
              <p className="text-muted-foreground mb-8 max-w-xl mx-auto">
                Join the network of institutions leveraging automated attendance infrastructure
              </p>
              <Button size="lg" className="h-12 px-8 glow-primary" asChild>
                <Link href="/auth/sign-up">
                  Get Started Free
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-border/50 py-8">
        <div className="container mx-auto px-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-primary/20 border border-primary/30">
                <Cpu className="w-4 h-4 text-primary" />
              </div>
              <span className="font-semibold text-foreground">AttendEase</span>
            </div>
            <p className="text-sm text-muted-foreground font-mono">
              Made by Priyanshu and team RoboNinja Academy
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
