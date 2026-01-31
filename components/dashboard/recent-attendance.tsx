'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { formatDistanceToNow } from 'date-fns'

interface AttendanceRecord {
  id: string
  check_in_time: string
  status: string
  student: {
    first_name: string
    last_name: string
    photo_url: string | null
  }
}

interface RecentAttendanceProps {
  schoolId: string
}

export function RecentAttendance({ schoolId }: RecentAttendanceProps) {
  const [records, setRecords] = useState<AttendanceRecord[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    async function fetchData() {
      const supabase = createClient()
      
      const { data } = await supabase
        .from('attendance')
        .select(`
          id,
          check_in_time,
          status,
          student:students(first_name, last_name, photo_url)
        `)
        .eq('school_id', schoolId)
        .order('check_in_time', { ascending: false })
        .limit(5)

      if (data) {
        setRecords(data as unknown as AttendanceRecord[])
      }
      setIsLoading(false)
    }

    fetchData()

    // Set up real-time subscription
    const supabase = createClient()
    const channel = supabase
      .channel('attendance-changes')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'attendance',
          filter: `school_id=eq.${schoolId}`,
        },
        () => {
          fetchData()
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [schoolId])

  if (isLoading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex items-center gap-3 animate-pulse">
            <div className="w-10 h-10 rounded-full bg-muted" />
            <div className="flex-1 space-y-2">
              <div className="h-4 bg-muted rounded w-24" />
              <div className="h-3 bg-muted rounded w-16" />
            </div>
          </div>
        ))}
      </div>
    )
  }

  if (records.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        No recent attendance records
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {records.map((record) => (
        <div key={record.id} className="flex items-center gap-3">
          <Avatar>
            <AvatarImage src={record.student.photo_url || undefined} />
            <AvatarFallback className="bg-primary/10 text-primary">
              {record.student.first_name.charAt(0)}
              {record.student.last_name.charAt(0)}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-foreground truncate">
              {record.student.first_name} {record.student.last_name}
            </p>
            <p className="text-xs text-muted-foreground">
              {formatDistanceToNow(new Date(record.check_in_time), { addSuffix: true })}
            </p>
          </div>
          <Badge
            variant={record.status === 'present' ? 'default' : 'secondary'}
            className={
              record.status === 'present'
                ? 'bg-accent text-accent-foreground'
                : record.status === 'late'
                ? 'bg-chart-3 text-foreground'
                : ''
            }
          >
            {record.status}
          </Badge>
        </div>
      ))}
    </div>
  )
}
