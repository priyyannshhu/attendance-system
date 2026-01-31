'use client'

import React from "react"

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import type { Class } from '@/lib/types/database'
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
} from '@/components/ui/dialog'
import { Loader2 } from 'lucide-react'

interface EditClassDialogProps {
  classData: Class
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function EditClassDialog({ classData, open, onOpenChange }: EditClassDialogProps) {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setIsLoading(true)

    const formData = new FormData(e.currentTarget)
    const supabase = createClient()

    await supabase
      .from('classes')
      .update({
        name: formData.get('name') as string,
        grade_level: formData.get('grade_level') as string || null,
        section: formData.get('section') as string || null,
      })
      .eq('id', classData.id)

    setIsLoading(false)
    onOpenChange(false)
    router.refresh()
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="text-foreground">Edit Class</DialogTitle>
          <DialogDescription className="text-muted-foreground">
            Update class information
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name" className="text-foreground">Class Name *</Label>
            <Input
              id="name"
              name="name"
              defaultValue={classData.name}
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
                defaultValue={classData.grade_level || ''}
                disabled={isLoading}
                className="bg-background"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="section" className="text-foreground">Section</Label>
              <Input
                id="section"
                name="section"
                defaultValue={classData.section || ''}
                disabled={isLoading}
                className="bg-background"
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isLoading}>
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                'Save Changes'
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
