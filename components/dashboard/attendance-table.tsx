'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { format } from 'date-fns'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { ClipboardCheck, Wifi } from 'lucide-react'

interface AttendanceRecord {
  id: string
  check_in_time: string
  check_out_time: string | null
  status: string
  date: string
  student: {
    id: string
    first_name: string
    last_name: string
    photo_url: string | null
    student_id_number: string | null
  }
  class: {
    id: string
    name: string
  } | null
}

interface AttendanceTableProps {
  attendance: AttendanceRecord[]
  schoolId: string
}

export function AttendanceTable({ attendance: initialAttendance, schoolId }: AttendanceTableProps) {
  const [attendance, setAttendance] = useState(initialAttendance)
  const [isLive, setIsLive] = useState(false)

  useEffect(() => {
    setAttendance(initialAttendance)
  }, [initialAttendance])

  useEffect(() => {
    const supabase = createClient()
    
    const channel = supabase
      .channel('attendance-realtime')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'attendance',
          filter: `school_id=eq.${schoolId}`,
        },
        async (payload) => {
          // Fetch the full record with relations
          const { data } = await supabase
            .from('attendance')
            .select(`
              *,
              student:students(id, first_name, last_name, photo_url, student_id_number),
              class:classes(id, name)
            `)
            .eq('id', payload.new.id)
            .single()

          if (data) {
            setAttendance((prev) => [data as AttendanceRecord, ...prev])
          }
        }
      )
      .subscribe((status) => {
        setIsLive(status === 'SUBSCRIBED')
      })

    return () => {
      supabase.removeChannel(channel)
    }
  }, [schoolId])

  if (attendance.length === 0) {
    return (
      <Card className="border-border">
        <CardContent className="flex flex-col items-center justify-center py-12">
          <div className="flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
            <ClipboardCheck className="w-8 h-8 text-primary" />
          </div>
          <h3 className="text-lg font-semibold text-foreground mb-2">No attendance records</h3>
          <p className="text-muted-foreground text-center max-w-sm">
            No students have checked in for the selected date and filters. Records will appear here in real-time.
          </p>
        </CardContent>
      </Card>
    )
  }

  const statusColors: Record<string, string> = {
    present: 'bg-accent text-accent-foreground',
    late: 'bg-chart-3 text-foreground',
    absent: 'bg-destructive text-destructive-foreground',
    excused: 'bg-muted text-muted-foreground',
  }

  return (
    <Card className="border-border">
      <div className="flex items-center justify-between px-4 py-3 border-b border-border">
        <p className="text-sm text-muted-foreground">
          {attendance.length} record{attendance.length !== 1 ? 's' : ''}
        </p>
        <div className="flex items-center gap-2">
          <Wifi className={`w-4 h-4 ${isLive ? 'text-accent' : 'text-muted-foreground'}`} />
          <span className={`text-xs ${isLive ? 'text-accent' : 'text-muted-foreground'}`}>
            {isLive ? 'Live' : 'Connecting...'}
          </span>
        </div>
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Student</TableHead>
            <TableHead>ID</TableHead>
            <TableHead>Class</TableHead>
            <TableHead>Check In</TableHead>
            <TableHead>Check Out</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {attendance.map((record) => (
            <TableRow key={record.id}>
              <TableCell>
                <div className="flex items-center gap-3">
                  <Avatar className="h-9 w-9">
                    <AvatarImage src={record.student.photo_url || undefined} />
                    <AvatarFallback className="bg-primary/10 text-primary text-sm">
                      {record.student.first_name.charAt(0)}
                      {record.student.last_name.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                  <span className="font-medium text-foreground">
                    {record.student.first_name} {record.student.last_name}
                  </span>
                </div>
              </TableCell>
              <TableCell className="text-muted-foreground">
                {record.student.student_id_number || '-'}
              </TableCell>
              <TableCell>
                {record.class ? (
                  <Badge variant="secondary" className="bg-secondary text-secondary-foreground">
                    {record.class.name}
                  </Badge>
                ) : (
                  <span className="text-muted-foreground">-</span>
                )}
              </TableCell>
              <TableCell className="text-foreground">
                {format(new Date(record.check_in_time), 'h:mm a')}
              </TableCell>
              <TableCell className="text-muted-foreground">
                {record.check_out_time
                  ? format(new Date(record.check_out_time), 'h:mm a')
                  : '-'}
              </TableCell>
              <TableCell>
                <Badge className={statusColors[record.status] || ''}>
                  {record.status.charAt(0).toUpperCase() + record.status.slice(1)}
                </Badge>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Card>
  )
}
