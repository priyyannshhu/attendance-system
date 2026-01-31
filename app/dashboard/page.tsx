import { createClient } from '@/lib/supabase/server'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Users, BookOpen, ClipboardCheck, AlertCircle, TrendingUp, Calendar } from 'lucide-react'
import { RecentAttendance } from '@/components/dashboard/recent-attendance'
import { AttendanceChart } from '@/components/dashboard/attendance-chart'

export default async function DashboardPage() {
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

  // Get counts
  const [
    { count: studentsCount },
    { count: classesCount },
    { count: todayAttendance },
    { count: pendingFees },
  ] = await Promise.all([
    supabase
      .from('students')
      .select('*', { count: 'exact', head: true })
      .eq('school_id', school.id)
      .eq('is_active', true),
    supabase
      .from('classes')
      .select('*', { count: 'exact', head: true })
      .eq('school_id', school.id),
    supabase
      .from('attendance')
      .select('*', { count: 'exact', head: true })
      .eq('school_id', school.id)
      .eq('date', new Date().toISOString().split('T')[0]),
    supabase
      .from('student_fees')
      .select('*', { count: 'exact', head: true })
      .eq('payment_status', 'pending'),
  ])

  const stats = [
    {
      title: 'Total Students',
      value: studentsCount || 0,
      description: 'Active students enrolled',
      icon: Users,
      color: 'text-primary',
      bgColor: 'bg-primary/10',
    },
    {
      title: 'Classes',
      value: classesCount || 0,
      description: 'Active classes',
      icon: BookOpen,
      color: 'text-accent',
      bgColor: 'bg-accent/10',
    },
    {
      title: "Today's Attendance",
      value: todayAttendance || 0,
      description: 'Students checked in today',
      icon: ClipboardCheck,
      color: 'text-chart-2',
      bgColor: 'bg-chart-2/10',
    },
    {
      title: 'Pending Fees',
      value: pendingFees || 0,
      description: 'Payments awaiting',
      icon: AlertCircle,
      color: 'text-destructive',
      bgColor: 'bg-destructive/10',
    },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
        <p className="text-muted-foreground">
          Welcome back! Here&apos;s an overview of your school.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.title} className="border-border">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {stat.title}
              </CardTitle>
              <div className={`p-2 rounded-md ${stat.bgColor}`}>
                <stat.icon className={`w-4 h-4 ${stat.color}`} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">{stat.value}</div>
              <p className="text-xs text-muted-foreground mt-1">{stat.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-7">
        <Card className="lg:col-span-4 border-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-foreground">
              <TrendingUp className="w-5 h-5" />
              Attendance Trends
            </CardTitle>
            <CardDescription className="text-muted-foreground">
              Daily attendance over the past week
            </CardDescription>
          </CardHeader>
          <CardContent>
            <AttendanceChart schoolId={school.id} />
          </CardContent>
        </Card>

        <Card className="lg:col-span-3 border-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-foreground">
              <Calendar className="w-5 h-5" />
              Recent Activity
            </CardTitle>
            <CardDescription className="text-muted-foreground">
              Latest attendance records
            </CardDescription>
          </CardHeader>
          <CardContent>
            <RecentAttendance schoolId={school.id} />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
