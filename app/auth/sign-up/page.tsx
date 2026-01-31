'use client'

import { useState } from 'react'
import Link from 'next/link'
import { signUp, signInWithGoogle } from '../actions'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { AlertCircle, Cpu, Loader2, Zap, Radio, Building } from 'lucide-react'
import { Alert, AlertDescription } from '@/components/ui/alert'

export default function SignUpPage() {
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [isGoogleLoading, setIsGoogleLoading] = useState(false)

  async function handleSubmit(formData: FormData) {
    setIsLoading(true)
    setError(null)

    try {
      const result = await signUp(formData)

      if (result?.error) {
        setError(result.error)
        setIsLoading(false)
      }
    } catch {
      setError('An unexpected error occurred')
      setIsLoading(false)
    }
  }

  async function handleGoogleSignIn() {
    setIsGoogleLoading(true)
    setError(null)

    try {
      const result = await signInWithGoogle()

      if (result?.error) {
        setError(result.error)
        setIsGoogleLoading(false)
      }
    } catch {
      setError('Google sign-in may not work in preview mode. Please use email/password or deploy to test Google OAuth.')
      setIsGoogleLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4 relative overflow-hidden">
      {/* Background Effects */}
      <div className="fixed inset-0 grid-pattern opacity-20" />
      <div className="fixed inset-0 scanline opacity-30" />
      <div className="fixed top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-primary/10 blur-[100px] rounded-full" />
      <div className="fixed bottom-0 right-0 w-[300px] h-[300px] bg-accent/10 blur-[80px] rounded-full" />

      <div className="relative z-10 w-full max-w-md">
        {/* Logo */}
        <div className="flex items-center justify-center gap-3 mb-8">
          <div className="relative">
            <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-primary/20 border border-primary/30 glow-primary">
              <Cpu className="w-6 h-6 text-primary" />
            </div>
            <div className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-primary animate-pulse" />
          </div>
          <div className="flex flex-col">
            <span className="text-2xl font-bold text-foreground">AttendEase</span>
            <span className="text-[10px] font-mono text-muted-foreground tracking-widest">ROBONINJA SYSTEMS</span>
          </div>
        </div>

        {/* Registration Card */}
        <div className="rounded-2xl glass p-8">
          {/* Header */}
          <div className="text-center mb-6">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-accent/10 border border-accent/20 mb-4">
              <Building className="w-3 h-3 text-accent" />
              <span className="text-[10px] font-mono text-accent">NEW INSTITUTION</span>
            </div>
            <h1 className="text-2xl font-bold text-foreground mb-1">Initialize System</h1>
            <p className="text-sm text-muted-foreground">
              Register your institution to begin tracking
            </p>
          </div>

          {error && (
            <Alert variant="destructive" className="mb-6 glass border-destructive/30">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <Button
            type="button"
            variant="outline"
            className="w-full h-11 mb-6 bg-transparent border-border/50 hover:bg-card/80 hover:border-border"
            onClick={handleGoogleSignIn}
            disabled={isGoogleLoading || isLoading}
          >
            {isGoogleLoading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24">
                <path
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  fill="#4285F4"
                />
                <path
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  fill="#34A853"
                />
                <path
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  fill="#FBBC05"
                />
                <path
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  fill="#EA4335"
                />
              </svg>
            )}
            Continue with Google
          </Button>

          <div className="relative mb-6">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-border/50" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-card/60 px-3 text-muted-foreground font-mono text-[10px]">OR MANUAL SETUP</span>
            </div>
          </div>

          <form action={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="schoolName" className="text-foreground text-sm flex items-center gap-2">
                <Radio className="w-3 h-3 text-primary" />
                Institution Name
              </Label>
              <Input
                id="schoolName"
                name="schoolName"
                type="text"
                placeholder="Springfield Academy"
                required
                disabled={isLoading || isGoogleLoading}
                className="h-11 bg-secondary/50 border-border/50 focus:border-primary/50 focus:ring-primary/20"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email" className="text-foreground text-sm flex items-center gap-2">
                <Radio className="w-3 h-3 text-primary" />
                Admin Email
              </Label>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="admin@school.edu"
                required
                disabled={isLoading || isGoogleLoading}
                className="h-11 bg-secondary/50 border-border/50 focus:border-primary/50 focus:ring-primary/20"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password" className="text-foreground text-sm flex items-center gap-2">
                <Radio className="w-3 h-3 text-primary" />
                Access Code
              </Label>
              <Input
                id="password"
                name="password"
                type="password"
                placeholder="Create secure access code"
                required
                minLength={6}
                disabled={isLoading || isGoogleLoading}
                className="h-11 bg-secondary/50 border-border/50 focus:border-primary/50 focus:ring-primary/20"
              />
            </div>
            <Button type="submit" className="w-full h-11 glow-primary" disabled={isLoading || isGoogleLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Initializing...
                </>
              ) : (
                <>
                  Initialize System
                  <Zap className="w-4 h-4 ml-2" />
                </>
              )}
            </Button>
          </form>

          <p className="text-center text-sm text-muted-foreground mt-6">
            Already registered?{' '}
            <Link href="/auth/login" className="text-primary hover:underline font-medium">
              Access dashboard
            </Link>
          </p>
        </div>

        {/* Footer */}
        <p className="text-center text-xs text-muted-foreground font-mono mt-6">
          ROBONINJA ATTENDANCE SYSTEM v2.0
        </p>
      </div>
    </div>
  )
}
