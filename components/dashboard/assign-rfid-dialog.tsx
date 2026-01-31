'use client'

import React from "react"

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import type { Student } from '@/lib/types/database'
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
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Loader2, CreditCard, AlertCircle } from 'lucide-react'

interface AssignRfidDialogProps {
  student: Student
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function AssignRfidDialog({ student, open, onOpenChange }: AssignRfidDialogProps) {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    const formData = new FormData(e.currentTarget)
    const rfidUid = (formData.get('rfid_uid') as string).toUpperCase().trim()
    const supabase = createClient()

    // Check if RFID is already assigned to another student
    const { data: existingStudent } = await supabase
      .from('students')
      .select('id, first_name, last_name')
      .eq('rfid_card_uid', rfidUid)
      .neq('id', student.id)
      .single()

    if (existingStudent) {
      setError(
        `This RFID card is already assigned to ${existingStudent.first_name} ${existingStudent.last_name}`
      )
      setIsLoading(false)
      return
    }

    await supabase
      .from('students')
      .update({ rfid_card_uid: rfidUid })
      .eq('id', student.id)

    setIsLoading(false)
    onOpenChange(false)
    router.refresh()
  }

  async function handleRemoveRfid() {
    setIsLoading(true)
    const supabase = createClient()

    await supabase
      .from('students')
      .update({ rfid_card_uid: null })
      .eq('id', student.id)

    setIsLoading(false)
    onOpenChange(false)
    router.refresh()
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="text-foreground flex items-center gap-2">
            <CreditCard className="w-5 h-5" />
            {student.rfid_card_uid ? 'Change RFID Card' : 'Assign RFID Card'}
          </DialogTitle>
          <DialogDescription className="text-muted-foreground">
            {student.rfid_card_uid
              ? `Current card: ${student.rfid_card_uid}`
              : `Assign an RFID card to ${student.first_name} ${student.last_name}`}
          </DialogDescription>
        </DialogHeader>

        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="rfid_uid" className="text-foreground">RFID Card UID</Label>
            <Input
              id="rfid_uid"
              name="rfid_uid"
              placeholder="e.g., A1B2C3D4"
              defaultValue={student.rfid_card_uid || ''}
              required
              disabled={isLoading}
              className="bg-background font-mono uppercase"
            />
            <p className="text-xs text-muted-foreground">
              Scan the RFID card with your reader to get the UID, or enter it manually
            </p>
          </div>

          <DialogFooter className="flex-col sm:flex-row gap-2">
            {student.rfid_card_uid && (
              <Button
                type="button"
                variant="outline"
                onClick={handleRemoveRfid}
                disabled={isLoading}
                className="w-full sm:w-auto text-destructive hover:text-destructive bg-transparent"
              >
                Remove Card
              </Button>
            )}
            <div className="flex gap-2 w-full sm:w-auto">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isLoading}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isLoading} className="flex-1">
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Saving...
                  </>
                ) : (
                  'Save'
                )}
              </Button>
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
