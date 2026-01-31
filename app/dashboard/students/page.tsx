import { createClient } from '@/lib/supabase/server'
import { StudentList } from '@/components/dashboard/student-list'
import { CreateStudentDialog } from '@/components/dashboard/create-student-dialog'

export default async function StudentsPage() {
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

  const { data: students } = await supabase
    .from('students')
    .select(`
      *,
      class:classes(id, name, grade_level)
    `)
    .eq('school_id', school.id)
    .order('last_name')

  const { data: classes } = await supabase
    .from('classes')
    .select('id, name, grade_level')
    .eq('school_id', school.id)
    .order('name')

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Students</h1>
          <p className="text-muted-foreground">
            Manage student records and RFID card assignments
          </p>
        </div>
        <CreateStudentDialog schoolId={school.id} classes={classes || []} />
      </div>

      <StudentList 
        students={students || []} 
        schoolId={school.id} 
        classes={classes || []} 
      />
    </div>
  )
}
