export interface School {
  id: string
  name: string
  address: string | null
  phone: string | null
  email: string | null
  logo_url: string | null
  owner_id: string
  created_at: string
  updated_at: string
}

export interface Class {
  id: string
  school_id: string
  name: string
  grade_level: string | null
  section: string | null
  academic_year: string
  created_at: string
  updated_at: string
}

export interface Student {
  id: string
  school_id: string
  class_id: string | null
  first_name: string
  last_name: string
  rfid_card_uid: string | null
  student_id_number: string | null
  date_of_birth: string | null
  gender: 'male' | 'female' | 'other' | null
  parent_name: string | null
  parent_phone: string | null
  parent_email: string | null
  address: string | null
  photo_url: string | null
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface Attendance {
  id: string
  student_id: string
  school_id: string
  class_id: string | null
  device_id: string | null
  check_in_time: string
  check_out_time: string | null
  status: 'present' | 'late' | 'absent' | 'excused'
  notes: string | null
  date: string
  created_at: string
}

export interface Fee {
  id: string
  school_id: string
  name: string
  description: string | null
  amount: number
  due_date: string | null
  academic_year: string
  fee_type: 'tuition' | 'transport' | 'books' | 'uniform' | 'activity' | 'other'
  created_at: string
  updated_at: string
}

export interface StudentFee {
  id: string
  student_id: string
  fee_id: string
  amount_paid: number
  payment_date: string | null
  payment_status: 'pending' | 'partial' | 'paid' | 'overdue'
  notes: string | null
  created_at: string
  updated_at: string
}

export interface Device {
  id: string
  school_id: string
  device_name: string
  device_type: 'entry' | 'exit' | 'classroom'
  location: string | null
  api_key: string
  is_active: boolean
  last_ping: string | null
  created_at: string
  updated_at: string
}

// Extended types with relations
export interface StudentWithClass extends Student {
  class?: Class
}

export interface AttendanceWithStudent extends Attendance {
  student?: Student
  class?: Class
}

export interface StudentFeeWithDetails extends StudentFee {
  student?: Student
  fee?: Fee
}
