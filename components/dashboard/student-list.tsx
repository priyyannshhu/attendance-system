'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import type { Student, Class } from '@/lib/types/database'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Users, MoreVertical, Pencil, Trash2, CreditCard, Search } from 'lucide-react'
import { EditStudentDialog } from './edit-student-dialog'
import { AssignRfidDialog } from './assign-rfid-dialog'

interface StudentWithClass extends Student {
  class?: { id: string; name: string; grade_level: string | null }
}

interface StudentListProps {
  students: StudentWithClass[]
  schoolId: string
  classes: { id: string; name: string; grade_level: string | null }[]
}

export function StudentList({ students, schoolId, classes }: StudentListProps) {
  const router = useRouter()
  const [search, setSearch] = useState('')
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [editStudent, setEditStudent] = useState<StudentWithClass | null>(null)
  const [rfidStudent, setRfidStudent] = useState<StudentWithClass | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  const filteredStudents = students.filter(
    (student) =>
      student.first_name.toLowerCase().includes(search.toLowerCase()) ||
      student.last_name.toLowerCase().includes(search.toLowerCase()) ||
      student.student_id_number?.toLowerCase().includes(search.toLowerCase()) ||
      student.rfid_card_uid?.toLowerCase().includes(search.toLowerCase())
  )

  async function handleDelete() {
    if (!deleteId) return

    setIsDeleting(true)
    const supabase = createClient()

    await supabase.from('students').delete().eq('id', deleteId)

    setDeleteId(null)
    setIsDeleting(false)
    router.refresh()
  }

  if (students.length === 0) {
    return (
      <Card className="border-border">
        <CardContent className="flex flex-col items-center justify-center py-12">
          <div className="flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
            <Users className="w-8 h-8 text-primary" />
          </div>
          <h3 className="text-lg font-semibold text-foreground mb-2">No students yet</h3>
          <p className="text-muted-foreground text-center max-w-sm">
            Start by adding students to your school. You can assign them to classes and RFID cards later.
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <>
      <div className="flex items-center gap-4 mb-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search students..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 bg-background"
          />
        </div>
        <p className="text-sm text-muted-foreground">
          {filteredStudents.length} of {students.length} students
        </p>
      </div>

      <Card className="border-border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Student</TableHead>
              <TableHead>ID Number</TableHead>
              <TableHead>Class</TableHead>
              <TableHead>RFID Card</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-[50px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredStudents.map((student) => (
              <TableRow key={student.id}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Avatar className="h-9 w-9">
                      <AvatarImage src={student.photo_url || undefined} />
                      <AvatarFallback className="bg-primary/10 text-primary text-sm">
                        {student.first_name.charAt(0)}
                        {student.last_name.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium text-foreground">
                        {student.first_name} {student.last_name}
                      </p>
                      {student.parent_phone && (
                        <p className="text-xs text-muted-foreground">{student.parent_phone}</p>
                      )}
                    </div>
                  </div>
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {student.student_id_number || '-'}
                </TableCell>
                <TableCell>
                  {student.class ? (
                    <Badge variant="secondary" className="bg-secondary text-secondary-foreground">
                      {student.class.name}
                    </Badge>
                  ) : (
                    <span className="text-muted-foreground">Unassigned</span>
                  )}
                </TableCell>
                <TableCell>
                  {student.rfid_card_uid ? (
                    <Badge className="bg-accent text-accent-foreground font-mono text-xs">
                      {student.rfid_card_uid}
                    </Badge>
                  ) : (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 text-xs"
                      onClick={() => setRfidStudent(student)}
                    >
                      <CreditCard className="w-3 h-3 mr-1" />
                      Assign
                    </Button>
                  )}
                </TableCell>
                <TableCell>
                  <Badge
                    variant={student.is_active ? 'default' : 'secondary'}
                    className={
                      student.is_active
                        ? 'bg-accent text-accent-foreground'
                        : 'bg-muted text-muted-foreground'
                    }
                  >
                    {student.is_active ? 'Active' : 'Inactive'}
                  </Badge>
                </TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreVertical className="w-4 h-4" />
                        <span className="sr-only">Open menu</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => setEditStudent(student)}>
                        <Pencil className="w-4 h-4 mr-2" />
                        Edit
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => setRfidStudent(student)}>
                        <CreditCard className="w-4 h-4 mr-2" />
                        {student.rfid_card_uid ? 'Change RFID' : 'Assign RFID'}
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => setDeleteId(student.id)}
                        className="text-destructive focus:text-destructive"
                      >
                        <Trash2 className="w-4 h-4 mr-2" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="text-foreground">Delete Student</AlertDialogTitle>
            <AlertDialogDescription className="text-muted-foreground">
              Are you sure you want to delete this student? All attendance records and fee assignments
              will also be deleted. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={isDeleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isDeleting ? 'Deleting...' : 'Delete'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {editStudent && (
        <EditStudentDialog
          student={editStudent}
          classes={classes}
          open={!!editStudent}
          onOpenChange={() => setEditStudent(null)}
        />
      )}

      {rfidStudent && (
        <AssignRfidDialog
          student={rfidStudent}
          open={!!rfidStudent}
          onOpenChange={() => setRfidStudent(null)}
        />
      )}
    </>
  )
}
