'use client'

import React from "react"

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Plus, Loader2 } from 'lucide-react'

interface CreateClassDialogProps {
  schoolId: string
}

export function CreateClassDialog({ schoolId }: CreateClassDialogProps) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setIsLoading(true)

    const formData = new FormData(e.currentTarget)
    const supabase = createClient()

    const currentYear = new Date().getFullYear()
    const academicYear = `${currentYear}-${currentYear + 1}`

    await supabase.from('classes').insert({
      school_id: schoolId,
      name: formData.get('name') as string,
      grade_level: formData.get('grade_level') as string || null,
      section: formData.get('section') as string || null,
      academic_year: academicYear,
    })

    setIsLoading(false)
    setOpen(false)
    router.refresh()
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="w-4 h-4 mr-2" />
          Add Class
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="text-foreground">Create New Class</DialogTitle>
          <DialogDescription className="text-muted-foreground">
            Add a new class to organize your students
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name" className="text-foreground">Class Name *</Label>
            <Input
              id="name"
              name="name"
              placeholder="e.g., Class 5A, Grade 10 Science"
              required
              disabled={isLoading}
              className="bg-background"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="grade_level" className="text-foreground">Grade Level</Label>
              <Input
                id="grade_level"
                name="grade_level"
                placeholder="e.g., Grade 5, Class 10"
                disabled={isLoading}
                className="bg-background"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="section" className="text-foreground">Section</Label>
              <Input
                id="section"
                name="section"
                placeholder="e.g., A, B, Science"
                disabled={isLoading}
                className="bg-background"
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)} disabled={isLoading}>
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Creating...
                </>
              ) : (
                'Create Class'
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
