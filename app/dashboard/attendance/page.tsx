import { createClient } from '@/lib/supabase/server'
import { AttendanceTable } from '@/components/dashboard/attendance-table'
import { AttendanceFilters } from '@/components/dashboard/attendance-filters'

interface AttendancePageProps {
  searchParams: Promise<{ date?: string; class_id?: string; status?: string }>
}

export default async function AttendancePage({ searchParams }: AttendancePageProps) {
  const params = await searchParams
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { data: school } = await supabase
    .from('schools')
    .select('id')
    .eq('owner_id', user?.id)
    .single()

  if (!school) {
    return null
  }

  const selectedDate = params.date || new Date().toISOString().split('T')[0]

  let query = supabase
    .from('attendance')
    .select(`
      *,
      student:students(id, first_name, last_name, photo_url, student_id_number),
      class:classes(id, name)
    `)
    .eq('school_id', school.id)
    .eq('date', selectedDate)
    .order('check_in_time', { ascending: false })

  if (params.class_id) {
    query = query.eq('class_id', params.class_id)
  }

  if (params.status) {
    query = query.eq('status', params.status)
  }

  const { data: attendance } = await query

  const { data: classes } = await supabase
    .from('classes')
    .select('id, name')
    .eq('school_id', school.id)
    .order('name')

  // Get total students count for the date
  const { count: totalStudents } = await supabase
    .from('students')
    .select('*', { count: 'exact', head: true })
    .eq('school_id', school.id)
    .eq('is_active', true)

  const presentCount = attendance?.filter((a) => a.status === 'present').length || 0
  const lateCount = attendance?.filter((a) => a.status === 'late').length || 0
  const absentCount = (totalStudents || 0) - (attendance?.length || 0)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Attendance</h1>
        <p className="text-muted-foreground">
          Track and manage daily attendance records
        </p>
      </div>

      <AttendanceFilters
        classes={classes || []}
        selectedDate={selectedDate}
        selectedClass={params.class_id}
        selectedStatus={params.status}
        stats={{
          present: presentCount,
          late: lateCount,
          absent: absentCount,
          total: totalStudents || 0,
        }}
      />

      <AttendanceTable attendance={attendance || []} schoolId={school.id} />
    </div>
  )
}
