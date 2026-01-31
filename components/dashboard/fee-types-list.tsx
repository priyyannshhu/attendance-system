'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import type { Fee } from '@/lib/types/database'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { CreditCard, MoreVertical, Trash2, Users } from 'lucide-react'
import { AssignFeeDialog } from './assign-fee-dialog'
import { format } from 'date-fns'

interface FeeTypesListProps {
  fees: Fee[]
  students: { id: string; first_name: string; last_name: string }[]
  schoolId: string
}

const feeTypeLabels: Record<string, string> = {
  tuition: 'Tuition',
  transport: 'Transport',
  books: 'Books',
  uniform: 'Uniform',
  activity: 'Activity',
  other: 'Other',
}

const feeTypeColors: Record<string, string> = {
  tuition: 'bg-primary/10 text-primary',
  transport: 'bg-chart-2/10 text-chart-2',
  books: 'bg-chart-3/10 text-chart-3',
  uniform: 'bg-chart-4/10 text-chart-4',
  activity: 'bg-accent/10 text-accent',
  other: 'bg-muted text-muted-foreground',
}

export function FeeTypesList({ fees, students, schoolId }: FeeTypesListProps) {
  const router = useRouter()
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [assignFee, setAssignFee] = useState<Fee | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  async function handleDelete() {
    if (!deleteId) return

    setIsDeleting(true)
    const supabase = createClient()

    await supabase.from('fees').delete().eq('id', deleteId)

    setDeleteId(null)
    setIsDeleting(false)
    router.refresh()
  }

  if (fees.length === 0) {
    return (
      <Card className="border-border">
        <CardContent className="flex flex-col items-center justify-center py-12">
          <div className="flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
            <CreditCard className="w-8 h-8 text-primary" />
          </div>
          <h3 className="text-lg font-semibold text-foreground mb-2">No fee types yet</h3>
          <p className="text-muted-foreground text-center max-w-sm">
            Create fee types like tuition, transport, or books to start tracking payments.
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {fees.map((fee) => (
          <Card key={fee.id} className="border-border">
            <CardHeader className="flex flex-row items-start justify-between pb-2">
              <div className="flex items-center gap-3">
                <div className="flex items-center justify-center w-10 h-10 rounded-md bg-primary/10">
                  <CreditCard className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-lg text-foreground">{fee.name}</CardTitle>
                  <Badge className={feeTypeColors[fee.fee_type]}>
                    {feeTypeLabels[fee.fee_type]}
                  </Badge>
                </div>
              </div>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-8 w-8">
                    <MoreVertical className="w-4 h-4" />
                    <span className="sr-only">Open menu</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => setAssignFee(fee)}>
                    <Users className="w-4 h-4 mr-2" />
                    Assign to Students
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => setDeleteId(fee.id)}
                    className="text-destructive focus:text-destructive"
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Amount</span>
                  <span className="font-semibold text-foreground">
                    ${fee.amount.toFixed(2)}
                  </span>
                </div>
                {fee.due_date && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Due Date</span>
                    <span className="text-foreground">
                      {format(new Date(fee.due_date), 'MMM d, yyyy')}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Academic Year</span>
                  <span className="text-foreground">{fee.academic_year}</span>
                </div>
              </div>
              {fee.description && (
                <p className="text-sm text-muted-foreground mt-3 pt-3 border-t border-border">
                  {fee.description}
                </p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="text-foreground">Delete Fee Type</AlertDialogTitle>
            <AlertDialogDescription className="text-muted-foreground">
              Are you sure you want to delete this fee type? All student fee assignments will also
              be deleted. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={isDeleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isDeleting ? 'Deleting...' : 'Delete'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {assignFee && (
        <AssignFeeDialog
          fee={assignFee}
          students={students}
          open={!!assignFee}
          onOpenChange={() => setAssignFee(null)}
        />
      )}
    </>
  )
}
