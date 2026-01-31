import { createClient } from '@/lib/supabase/server'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { FeeTypesList } from '@/components/dashboard/fee-types-list'
import { StudentFeesList } from '@/components/dashboard/student-fees-list'
import { CreateFeeDialog } from '@/components/dashboard/create-fee-dialog'

export default async function FeesPage() {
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

  const { data: fees } = await supabase
    .from('fees')
    .select('*')
    .eq('school_id', school.id)
    .order('created_at', { ascending: false })

  const { data: studentFees } = await supabase
    .from('student_fees')
    .select(`
      *,
      student:students(id, first_name, last_name, photo_url, student_id_number),
      fee:fees(id, name, amount, fee_type, due_date)
    `)
    .order('created_at', { ascending: false })
    .limit(100)

  const { data: students } = await supabase
    .from('students')
    .select('id, first_name, last_name')
    .eq('school_id', school.id)
    .eq('is_active', true)
    .order('last_name')

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Fee Management</h1>
          <p className="text-muted-foreground">
            Manage fee types and track student payments
          </p>
        </div>
        <CreateFeeDialog schoolId={school.id} />
      </div>

      <Tabs defaultValue="types" className="space-y-4">
        <TabsList>
          <TabsTrigger value="types">Fee Types</TabsTrigger>
          <TabsTrigger value="payments">Student Payments</TabsTrigger>
        </TabsList>

        <TabsContent value="types">
          <FeeTypesList
            fees={fees || []}
            students={students || []}
            schoolId={school.id}
          />
        </TabsContent>

        <TabsContent value="payments">
          <StudentFeesList studentFees={studentFees || []} />
        </TabsContent>
      </Tabs>
    </div>
  )
}
