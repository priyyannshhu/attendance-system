import { createClient } from '@/lib/supabase/server'
import { ClassList } from '@/components/dashboard/class-list'
import { CreateClassDialog } from '@/components/dashboard/create-class-dialog'

export default async function ClassesPage() {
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

  const { data: classes } = await supabase
    .from('classes')
    .select(`
      *,
      students:students(count)
    `)
    .eq('school_id', school.id)
    .order('name')

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Classes</h1>
          <p className="text-muted-foreground">
            Manage your school&apos;s classes and sections
          </p>
        </div>
        <CreateClassDialog schoolId={school.id} />
      </div>

      <ClassList classes={classes || []} schoolId={school.id} />
    </div>
  )
}
