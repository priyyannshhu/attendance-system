'use client'

import React from "react"

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import type { Student } from '@/lib/types/database'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Loader2 } from 'lucide-react'

interface EditStudentDialogProps {
  student: Student
  classes: { id: string; name: string; grade_level: string | null }[]
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function EditStudentDialog({ student, classes, open, onOpenChange }: EditStudentDialogProps) {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [selectedClass, setSelectedClass] = useState<string>(student.class_id || '')
  const [isActive, setIsActive] = useState(student.is_active)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setIsLoading(true)

    const formData = new FormData(e.currentTarget)
    const supabase = createClient()

    await supabase
      .from('students')
      .update({
        first_name: formData.get('first_name') as string,
        last_name: formData.get('last_name') as string,
        student_id_number: formData.get('student_id_number') as string || null,
        class_id: selectedClass || null,
        parent_name: formData.get('parent_name') as string || null,
        parent_phone: formData.get('parent_phone') as string || null,
        parent_email: formData.get('parent_email') as string || null,
        gender: formData.get('gender') as string || null,
        date_of_birth: formData.get('date_of_birth') as string || null,
        is_active: isActive,
      })
      .eq('id', student.id)

    setIsLoading(false)
    onOpenChange(false)
    router.refresh()
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-foreground">Edit Student</DialogTitle>
          <DialogDescription className="text-muted-foreground">
            Update student information
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="first_name" className="text-foreground">First Name *</Label>
              <Input
                id="first_name"
                name="first_name"
                defaultValue={student.first_name}
                required
                disabled={isLoading}
                className="bg-background"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="last_name" className="text-foreground">Last Name *</Label>
              <Input
                id="last_name"
                name="last_name"
                defaultValue={student.last_name}
                required
                disabled={isLoading}
                className="bg-background"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="student_id_number" className="text-foreground">Student ID</Label>
              <Input
                id="student_id_number"
                name="student_id_number"
                defaultValue={student.student_id_number || ''}
                disabled={isLoading}
                className="bg-background"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="class_id" className="text-foreground">Class</Label>
              <Select value={selectedClass} onValueChange={setSelectedClass} disabled={isLoading}>
                <SelectTrigger className="bg-background">
                  <SelectValue placeholder="Select class" />
                </SelectTrigger>
                <SelectContent>
                  {classes.map((cls) => (
                    <SelectItem key={cls.id} value={cls.id}>
                      {cls.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="gender" className="text-foreground">Gender</Label>
              <Select name="gender" defaultValue={student.gender || ''} disabled={isLoading}>
                <SelectTrigger className="bg-background">
                  <SelectValue placeholder="Select gender" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="male">Male</SelectItem>
                  <SelectItem value="female">Female</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="date_of_birth" className="text-foreground">Date of Birth</Label>
              <Input
                id="date_of_birth"
                name="date_of_birth"
                type="date"
                defaultValue={student.date_of_birth || ''}
                disabled={isLoading}
                className="bg-background"
              />
            </div>
          </div>

          <div className="border-t border-border pt-4">
            <p className="text-sm font-medium text-foreground mb-3">Parent/Guardian Information</p>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="parent_name" className="text-foreground">Parent Name</Label>
                <Input
                  id="parent_name"
                  name="parent_name"
                  defaultValue={student.parent_name || ''}
                  disabled={isLoading}
                  className="bg-background"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="parent_phone" className="text-foreground">Phone</Label>
                  <Input
                    id="parent_phone"
                    name="parent_phone"
                    type="tel"
                    defaultValue={student.parent_phone || ''}
                    disabled={isLoading}
                    className="bg-background"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="parent_email" className="text-foreground">Email</Label>
                  <Input
                    id="parent_email"
                    name="parent_email"
                    type="email"
                    defaultValue={student.parent_email || ''}
                    disabled={isLoading}
                    className="bg-background"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-border pt-4">
            <div className="space-y-0.5">
              <Label className="text-foreground">Active Status</Label>
              <p className="text-xs text-muted-foreground">
                Inactive students won&apos;t be able to check in
              </p>
            </div>
            <Switch checked={isActive} onCheckedChange={setIsActive} disabled={isLoading} />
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
