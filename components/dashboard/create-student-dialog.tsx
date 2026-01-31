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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Plus, Loader2 } from 'lucide-react'

interface CreateStudentDialogProps {
  schoolId: string
  classes: { id: string; name: string; grade_level: string | null }[]
}

export function CreateStudentDialog({ schoolId, classes }: CreateStudentDialogProps) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [selectedClass, setSelectedClass] = useState<string>('')

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setIsLoading(true)

    const formData = new FormData(e.currentTarget)
    const supabase = createClient()

    await supabase.from('students').insert({
      school_id: schoolId,
      first_name: formData.get('first_name') as string,
      last_name: formData.get('last_name') as string,
      student_id_number: formData.get('student_id_number') as string || null,
      class_id: selectedClass || null,
      parent_name: formData.get('parent_name') as string || null,
      parent_phone: formData.get('parent_phone') as string || null,
      parent_email: formData.get('parent_email') as string || null,
      gender: formData.get('gender') as string || null,
      date_of_birth: formData.get('date_of_birth') as string || null,
    })

    setIsLoading(false)
    setOpen(false)
    setSelectedClass('')
    router.refresh()
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="w-4 h-4 mr-2" />
          Add Student
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-foreground">Add New Student</DialogTitle>
          <DialogDescription className="text-muted-foreground">
            Enter student information. RFID card can be assigned later.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="first_name" className="text-foreground">First Name *</Label>
              <Input
                id="first_name"
                name="first_name"
                placeholder="John"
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
                placeholder="Doe"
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
                placeholder="STU-001"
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
              <Select name="gender" disabled={isLoading}>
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
                  placeholder="Jane Doe"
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
                    placeholder="+1 (555) 000-0000"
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
                    placeholder="parent@email.com"
                    disabled={isLoading}
                    className="bg-background"
                  />
                </div>
              </div>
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
                  Adding...
                </>
              ) : (
                'Add Student'
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
