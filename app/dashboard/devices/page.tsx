import { createClient } from '@/lib/supabase/server'
import { DeviceList } from '@/components/dashboard/device-list'
import { CreateDeviceDialog } from '@/components/dashboard/create-device-dialog'

export default async function DevicesPage() {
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

  const { data: devices } = await supabase
    .from('devices')
    .select('*')
    .eq('school_id', school.id)
    .order('created_at', { ascending: false })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Devices</h1>
          <p className="text-muted-foreground">
            Manage RFID scanner devices and API keys
          </p>
        </div>
        <CreateDeviceDialog schoolId={school.id} />
      </div>

      <DeviceList devices={devices || []} schoolId={school.id} />
    </div>
  )
}
