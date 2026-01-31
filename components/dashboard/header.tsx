'use client'

import { SidebarTrigger } from '@/components/ui/sidebar'
import { Separator } from '@/components/ui/separator'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'
import { usePathname } from 'next/navigation'
import type { School } from '@/lib/types/database'

interface DashboardHeaderProps {
  school: School
}

const pathNames: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/dashboard/classes': 'Classes',
  '/dashboard/students': 'Students',
  '/dashboard/attendance': 'Attendance',
  '/dashboard/fees': 'Fees',
  '/dashboard/devices': 'Devices',
  '/dashboard/settings': 'Settings',
}

export function DashboardHeader({ school }: DashboardHeaderProps) {
  const pathname = usePathname()
  const segments = pathname.split('/').filter(Boolean)
  
  const currentPage = pathNames[pathname] || segments[segments.length - 1]

  return (
    <header className="flex h-14 shrink-0 items-center gap-2 border-b border-border bg-background px-4">
      <SidebarTrigger className="-ml-1" />
      <Separator orientation="vertical" className="mr-2 h-4" />
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem className="hidden md:block">
            <BreadcrumbLink href="/dashboard">
              {school.name}
            </BreadcrumbLink>
          </BreadcrumbItem>
          {pathname !== '/dashboard' && (
            <>
              <BreadcrumbSeparator className="hidden md:block" />
              <BreadcrumbItem>
                <BreadcrumbPage>{currentPage}</BreadcrumbPage>
              </BreadcrumbItem>
            </>
          )}
        </BreadcrumbList>
      </Breadcrumb>
    </header>
  )
}
