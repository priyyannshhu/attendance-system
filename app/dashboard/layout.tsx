import React from "react"
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { DashboardSidebar } from '@/components/dashboard/sidebar'
import { DashboardHeader } from '@/components/dashboard/header'
import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/auth/login')
  }

  const { data: school } = await supabase
    .from('schools')
    .select('*')
    .eq('owner_id', user.id)
    .single()

  if (!school) {
    redirect('/onboarding')
  }

  return (
    <SidebarProvider>
      <DashboardSidebar school={school} user={user} />
      <SidebarInset>
        <DashboardHeader school={school} />
        <main className="flex-1 p-6">
          {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}
