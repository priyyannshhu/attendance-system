'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { CreditCard, Search, Loader2 } from 'lucide-react'
import { format } from 'date-fns'

interface StudentFee {
  id: string
  amount_paid: number
  payment_status: string
  payment_date: string | null
  student: {
    id: string
    first_name: string
    last_name: string
    photo_url: string | null
    student_id_number: string | null
  }
  fee: {
    id: string
    name: string
    amount: number
    fee_type: string
    due_date: string | null
  }
}

interface StudentFeesListProps {
  studentFees: StudentFee[]
}

const statusColors: Record<string, string> = {
  pending: 'bg-chart-3/10 text-chart-3',
  partial: 'bg-primary/10 text-primary',
  paid: 'bg-accent/10 text-accent',
  overdue: 'bg-destructive/10 text-destructive',
}

export function StudentFeesList({ studentFees }: StudentFeesListProps) {
  const router = useRouter()
  const [search, setSearch] = useState('')
  const [recordPayment, setRecordPayment] = useState<StudentFee | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [paymentAmount, setPaymentAmount] = useState('')
  const [paymentStatus, setPaymentStatus] = useState('partial')

  const filteredFees = studentFees.filter(
    (sf) =>
      sf.student.first_name.toLowerCase().includes(search.toLowerCase()) ||
      sf.student.last_name.toLowerCase().includes(search.toLowerCase()) ||
      sf.fee.name.toLowerCase().includes(search.toLowerCase())
  )

  async function handleRecordPayment() {
    if (!recordPayment) return

    setIsLoading(true)
    const supabase = createClient()

    const newAmountPaid = recordPayment.amount_paid + parseFloat(paymentAmount)
    const newStatus =
      newAmountPaid >= recordPayment.fee.amount ? 'paid' : paymentStatus

    await supabase
      .from('student_fees')
      .update({
        amount_paid: newAmountPaid,
        payment_status: newStatus,
        payment_date: new Date().toISOString(),
      })
      .eq('id', recordPayment.id)

    setIsLoading(false)
    setRecordPayment(null)
    setPaymentAmount('')
    setPaymentStatus('partial')
    router.refresh()
  }

  if (studentFees.length === 0) {
    return (
      <Card className="border-border">
        <CardContent className="flex flex-col items-center justify-center py-12">
          <div className="flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
            <CreditCard className="w-8 h-8 text-primary" />
          </div>
          <h3 className="text-lg font-semibold text-foreground mb-2">No fee assignments</h3>
          <p className="text-muted-foreground text-center max-w-sm">
            Assign fees to students from the Fee Types tab to start tracking payments.
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <>
      <div className="flex items-center gap-4 mb-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search by student or fee..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 bg-background"
          />
        </div>
      </div>

      <Card className="border-border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Student</TableHead>
              <TableHead>Fee</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Paid</TableHead>
              <TableHead>Balance</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-[100px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredFees.map((sf) => {
              const balance = sf.fee.amount - sf.amount_paid
              return (
                <TableRow key={sf.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar className="h-9 w-9">
                        <AvatarImage src={sf.student.photo_url || undefined} />
                        <AvatarFallback className="bg-primary/10 text-primary text-sm">
                          {sf.student.first_name.charAt(0)}
                          {sf.student.last_name.charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium text-foreground">
                          {sf.student.first_name} {sf.student.last_name}
                        </p>
                        {sf.student.student_id_number && (
                          <p className="text-xs text-muted-foreground">
                            {sf.student.student_id_number}
                          </p>
                        )}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-foreground">{sf.fee.name}</TableCell>
                  <TableCell className="text-foreground">${sf.fee.amount.toFixed(2)}</TableCell>
                  <TableCell className="text-accent">${sf.amount_paid.toFixed(2)}</TableCell>
                  <TableCell className={balance > 0 ? 'text-destructive' : 'text-accent'}>
                    ${balance.toFixed(2)}
                  </TableCell>
                  <TableCell>
                    <Badge className={statusColors[sf.payment_status]}>
                      {sf.payment_status.charAt(0).toUpperCase() + sf.payment_status.slice(1)}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {sf.payment_status !== 'paid' && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setRecordPayment(sf)}
                      >
                        Record Payment
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </Card>

      <Dialog open={!!recordPayment} onOpenChange={() => setRecordPayment(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-foreground">Record Payment</DialogTitle>
            <DialogDescription className="text-muted-foreground">
              {recordPayment && (
                <>
                  Record a payment for {recordPayment.student.first_name}{' '}
                  {recordPayment.student.last_name} - {recordPayment.fee.name}
                </>
              )}
            </DialogDescription>
          </DialogHeader>

          {recordPayment && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4 p-4 bg-secondary/50 rounded-lg">
                <div>
                  <p className="text-sm text-muted-foreground">Total Amount</p>
                  <p className="text-lg font-semibold text-foreground">
                    ${recordPayment.fee.amount.toFixed(2)}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Already Paid</p>
                  <p className="text-lg font-semibold text-accent">
                    ${recordPayment.amount_paid.toFixed(2)}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Balance</p>
                  <p className="text-lg font-semibold text-destructive">
                    ${(recordPayment.fee.amount - recordPayment.amount_paid).toFixed(2)}
                  </p>
                </div>
                {recordPayment.fee.due_date && (
                  <div>
                    <p className="text-sm text-muted-foreground">Due Date</p>
                    <p className="text-lg font-semibold text-foreground">
                      {format(new Date(recordPayment.fee.due_date), 'MMM d, yyyy')}
                    </p>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <Label className="text-foreground">Payment Amount</Label>
                <Input
                  type="number"
                  step="0.01"
                  min="0"
                  max={recordPayment.fee.amount - recordPayment.amount_paid}
                  value={paymentAmount}
                  onChange={(e) => setPaymentAmount(e.target.value)}
                  placeholder="Enter amount"
                  className="bg-background"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-foreground">Payment Status</Label>
                <Select value={paymentStatus} onValueChange={setPaymentStatus}>
                  <SelectTrigger className="bg-background">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="partial">Partial Payment</SelectItem>
                    <SelectItem value="paid">Fully Paid</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setRecordPayment(null)}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button
              onClick={handleRecordPayment}
              disabled={isLoading || !paymentAmount || parseFloat(paymentAmount) <= 0}
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Recording...
                </>
              ) : (
                'Record Payment'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
