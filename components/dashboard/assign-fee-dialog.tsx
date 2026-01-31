'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import type { Fee } from '@/lib/types/database'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Loader2, AlertCircle, Users } from 'lucide-react'

interface AssignFeeDialogProps {
  fee: Fee
  students: { id: string; first_name: string; last_name: string }[]
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function AssignFeeDialog({ fee, students, open, onOpenChange }: AssignFeeDialogProps) {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [selectedStudents, setSelectedStudents] = useState<string[]>([])

  function toggleStudent(studentId: string) {
    setSelectedStudents((prev) =>
      prev.includes(studentId)
        ? prev.filter((id) => id !== studentId)
        : [...prev, studentId]
    )
  }

  function selectAll() {
    setSelectedStudents(students.map((s) => s.id))
  }

  function deselectAll() {
    setSelectedStudents([])
  }

  async function handleSubmit() {
    if (selectedStudents.length === 0) {
      setError('Please select at least one student')
      return
    }

    setIsLoading(true)
    setError(null)

    const supabase = createClient()

    const assignments = selectedStudents.map((studentId) => ({
      student_id: studentId,
      fee_id: fee.id,
      amount_paid: 0,
      payment_status: 'pending',
    }))

    const { error: insertError } = await supabase
      .from('student_fees')
      .upsert(assignments, { onConflict: 'student_id,fee_id' })

    if (insertError) {
      setError(insertError.message)
      setIsLoading(false)
      return
    }

    setIsLoading(false)
    setSelectedStudents([])
    onOpenChange(false)
    router.refresh()
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="text-foreground flex items-center gap-2">
            <Users className="w-5 h-5" />
            Assign Fee to Students
          </DialogTitle>
          <DialogDescription className="text-muted-foreground">
            Assign &quot;{fee.name}&quot; (${fee.amount.toFixed(2)}) to selected students
          </DialogDescription>
        </DialogHeader>

        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              {selectedStudents.length} of {students.length} selected
            </p>
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={selectAll}
                disabled={isLoading}
              >
                Select All
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={deselectAll}
                disabled={isLoading}
              >
                Clear
              </Button>
            </div>
          </div>

          <ScrollArea className="h-[300px] border border-border rounded-md p-4">
            <div className="space-y-3">
              {students.map((student) => (
                <div key={student.id} className="flex items-center space-x-3">
                  <Checkbox
                    id={student.id}
                    checked={selectedStudents.includes(student.id)}
                    onCheckedChange={() => toggleStudent(student.id)}
                    disabled={isLoading}
                  />
                  <Label
                    htmlFor={student.id}
                    className="text-sm font-normal text-foreground cursor-pointer"
                  >
                    {student.first_name} {student.last_name}
                  </Label>
                </div>
              ))}
              {students.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-4">
                  No active students found
                </p>
              )}
            </div>
          </ScrollArea>
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isLoading}
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={isLoading || selectedStudents.length === 0}
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Assigning...
              </>
            ) : (
              `Assign to ${selectedStudents.length} Student${selectedStudents.length !== 1 ? 's' : ''}`
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
