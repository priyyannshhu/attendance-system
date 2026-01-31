-- School Attendance Management System Database Schema
-- Run this script to create all necessary tables

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- SCHOOLS TABLE
-- Stores school registration information
-- ============================================================
CREATE TABLE IF NOT EXISTS public.schools (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  address TEXT,
  phone TEXT,
  email TEXT,
  logo_url TEXT,
  owner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  api_key TEXT UNIQUE DEFAULT encode(gen_random_bytes(32), 'hex'),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- CLASSES TABLE
-- Stores class/section information for each school
-- ============================================================
CREATE TABLE IF NOT EXISTS public.classes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  school_id UUID NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  grade TEXT,
  section TEXT,
  academic_year TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(school_id, name, academic_year)
);

-- ============================================================
-- STUDENTS TABLE
-- Stores student information with RFID card mapping
-- ============================================================
CREATE TABLE IF NOT EXISTS public.students (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  school_id UUID NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  class_id UUID REFERENCES public.classes(id) ON DELETE SET NULL,
  card_uid TEXT NOT NULL,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  roll_number TEXT,
  date_of_birth DATE,
  gender TEXT CHECK (gender IN ('male', 'female', 'other')),
  parent_name TEXT,
  parent_phone TEXT,
  parent_email TEXT,
  address TEXT,
  photo_url TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(school_id, card_uid)
);

-- ============================================================
-- ATTENDANCE TABLE
-- Stores daily attendance records
-- ============================================================
CREATE TABLE IF NOT EXISTS public.attendance (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  school_id UUID NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  class_id UUID REFERENCES public.classes(id) ON DELETE SET NULL,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  check_in_time TIMESTAMPTZ,
  check_out_time TIMESTAMPTZ,
  status TEXT DEFAULT 'present' CHECK (status IN ('present', 'absent', 'late', 'half_day', 'excused')),
  marked_by TEXT DEFAULT 'rfid',  -- 'rfid', 'manual', 'system'
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(student_id, date)
);

-- ============================================================
-- FEES TABLE
-- Stores fee structure for schools
-- ============================================================
CREATE TABLE IF NOT EXISTS public.fees (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  school_id UUID NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  amount DECIMAL(10, 2) NOT NULL,
  fee_type TEXT DEFAULT 'monthly' CHECK (fee_type IN ('monthly', 'quarterly', 'yearly', 'one_time')),
  due_day INTEGER DEFAULT 10,  -- Day of month when fee is due
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- STUDENT FEES TABLE
-- Tracks fee payments for each student
-- ============================================================
CREATE TABLE IF NOT EXISTS public.student_fees (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  fee_id UUID NOT NULL REFERENCES public.fees(id) ON DELETE CASCADE,
  amount DECIMAL(10, 2) NOT NULL,
  due_date DATE NOT NULL,
  paid_date DATE,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'overdue', 'partial', 'waived')),
  payment_method TEXT,
  transaction_id TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- DEVICES TABLE
-- Stores registered ESP32 devices for each school
-- ============================================================
CREATE TABLE IF NOT EXISTS public.devices (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  school_id UUID NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  device_key TEXT UNIQUE DEFAULT encode(gen_random_bytes(16), 'hex'),
  location TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  last_seen TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- INDEXES for better query performance
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_students_school_id ON public.students(school_id);
CREATE INDEX IF NOT EXISTS idx_students_class_id ON public.students(class_id);
CREATE INDEX IF NOT EXISTS idx_students_card_uid ON public.students(card_uid);
CREATE INDEX IF NOT EXISTS idx_attendance_school_id ON public.attendance(school_id);
CREATE INDEX IF NOT EXISTS idx_attendance_student_id ON public.attendance(student_id);
CREATE INDEX IF NOT EXISTS idx_attendance_date ON public.attendance(date);
CREATE INDEX IF NOT EXISTS idx_attendance_student_date ON public.attendance(student_id, date);
CREATE INDEX IF NOT EXISTS idx_classes_school_id ON public.classes(school_id);
CREATE INDEX IF NOT EXISTS idx_student_fees_student_id ON public.student_fees(student_id);
CREATE INDEX IF NOT EXISTS idx_student_fees_status ON public.student_fees(status);

-- ============================================================
-- ROW LEVEL SECURITY POLICIES
-- ============================================================

-- Enable RLS on all tables
ALTER TABLE public.schools ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fees ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_fees ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.devices ENABLE ROW LEVEL SECURITY;

-- Schools policies
CREATE POLICY "Users can view their own schools" ON public.schools
  FOR SELECT USING (auth.uid() = owner_id);

CREATE POLICY "Users can create schools" ON public.schools
  FOR INSERT WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "Users can update their own schools" ON public.schools
  FOR UPDATE USING (auth.uid() = owner_id);

CREATE POLICY "Users can delete their own schools" ON public.schools
  FOR DELETE USING (auth.uid() = owner_id);

-- Classes policies
CREATE POLICY "Users can view classes of their schools" ON public.classes
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.schools WHERE id = classes.school_id AND owner_id = auth.uid())
  );

CREATE POLICY "Users can create classes for their schools" ON public.classes
  FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM public.schools WHERE id = school_id AND owner_id = auth.uid())
  );

CREATE POLICY "Users can update classes of their schools" ON public.classes
  FOR UPDATE USING (
    EXISTS (SELECT 1 FROM public.schools WHERE id = classes.school_id AND owner_id = auth.uid())
  );

CREATE POLICY "Users can delete classes of their schools" ON public.classes
  FOR DELETE USING (
    EXISTS (SELECT 1 FROM public.schools WHERE id = classes.school_id AND owner_id = auth.uid())
  );

-- Students policies
CREATE POLICY "Users can view students of their schools" ON public.students
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.schools WHERE id = students.school_id AND owner_id = auth.uid())
  );

CREATE POLICY "Users can create students for their schools" ON public.students
  FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM public.schools WHERE id = school_id AND owner_id = auth.uid())
  );

CREATE POLICY "Users can update students of their schools" ON public.students
  FOR UPDATE USING (
    EXISTS (SELECT 1 FROM public.schools WHERE id = students.school_id AND owner_id = auth.uid())
  );

CREATE POLICY "Users can delete students of their schools" ON public.students
  FOR DELETE USING (
    EXISTS (SELECT 1 FROM public.schools WHERE id = students.school_id AND owner_id = auth.uid())
  );

-- Attendance policies
CREATE POLICY "Users can view attendance of their schools" ON public.attendance
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.schools WHERE id = attendance.school_id AND owner_id = auth.uid())
  );

CREATE POLICY "Users can create attendance for their schools" ON public.attendance
  FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM public.schools WHERE id = school_id AND owner_id = auth.uid())
  );

CREATE POLICY "Users can update attendance of their schools" ON public.attendance
  FOR UPDATE USING (
    EXISTS (SELECT 1 FROM public.schools WHERE id = attendance.school_id AND owner_id = auth.uid())
  );

CREATE POLICY "Users can delete attendance of their schools" ON public.attendance
  FOR DELETE USING (
    EXISTS (SELECT 1 FROM public.schools WHERE id = attendance.school_id AND owner_id = auth.uid())
  );

-- Fees policies
CREATE POLICY "Users can view fees of their schools" ON public.fees
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.schools WHERE id = fees.school_id AND owner_id = auth.uid())
  );

CREATE POLICY "Users can create fees for their schools" ON public.fees
  FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM public.schools WHERE id = school_id AND owner_id = auth.uid())
  );

CREATE POLICY "Users can update fees of their schools" ON public.fees
  FOR UPDATE USING (
    EXISTS (SELECT 1 FROM public.schools WHERE id = fees.school_id AND owner_id = auth.uid())
  );

CREATE POLICY "Users can delete fees of their schools" ON public.fees
  FOR DELETE USING (
    EXISTS (SELECT 1 FROM public.schools WHERE id = fees.school_id AND owner_id = auth.uid())
  );

-- Student Fees policies
CREATE POLICY "Users can view student fees of their schools" ON public.student_fees
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.students s 
      JOIN public.schools sc ON s.school_id = sc.id 
      WHERE s.id = student_fees.student_id AND sc.owner_id = auth.uid()
    )
  );

CREATE POLICY "Users can create student fees for their schools" ON public.student_fees
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.students s 
      JOIN public.schools sc ON s.school_id = sc.id 
      WHERE s.id = student_id AND sc.owner_id = auth.uid()
    )
  );

CREATE POLICY "Users can update student fees of their schools" ON public.student_fees
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM public.students s 
      JOIN public.schools sc ON s.school_id = sc.id 
      WHERE s.id = student_fees.student_id AND sc.owner_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete student fees of their schools" ON public.student_fees
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM public.students s 
      JOIN public.schools sc ON s.school_id = sc.id 
      WHERE s.id = student_fees.student_id AND sc.owner_id = auth.uid()
    )
  );

-- Devices policies
CREATE POLICY "Users can view devices of their schools" ON public.devices
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.schools WHERE id = devices.school_id AND owner_id = auth.uid())
  );

CREATE POLICY "Users can create devices for their schools" ON public.devices
  FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM public.schools WHERE id = school_id AND owner_id = auth.uid())
  );

CREATE POLICY "Users can update devices of their schools" ON public.devices
  FOR UPDATE USING (
    EXISTS (SELECT 1 FROM public.schools WHERE id = devices.school_id AND owner_id = auth.uid())
  );

CREATE POLICY "Users can delete devices of their schools" ON public.devices
  FOR DELETE USING (
    EXISTS (SELECT 1 FROM public.schools WHERE id = devices.school_id AND owner_id = auth.uid())
  );

-- ============================================================
-- SERVICE ROLE POLICIES FOR API ACCESS
-- These allow the service role to bypass RLS for ESP32 API calls
-- ============================================================

-- Allow service role to insert attendance (for ESP32 devices)
CREATE POLICY "Service role can insert attendance" ON public.attendance
  FOR INSERT TO service_role WITH CHECK (true);

CREATE POLICY "Service role can select attendance" ON public.attendance
  FOR SELECT TO service_role USING (true);

CREATE POLICY "Service role can select students" ON public.students
  FOR SELECT TO service_role USING (true);

CREATE POLICY "Service role can select schools" ON public.schools
  FOR SELECT TO service_role USING (true);

CREATE POLICY "Service role can update devices" ON public.devices
  FOR UPDATE TO service_role USING (true);

-- ============================================================
-- FUNCTIONS
-- ============================================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers for updated_at
CREATE TRIGGER update_schools_updated_at BEFORE UPDATE ON public.schools
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_classes_updated_at BEFORE UPDATE ON public.classes
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_students_updated_at BEFORE UPDATE ON public.students
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_attendance_updated_at BEFORE UPDATE ON public.attendance
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_fees_updated_at BEFORE UPDATE ON public.fees
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_student_fees_updated_at BEFORE UPDATE ON public.student_fees
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_devices_updated_at BEFORE UPDATE ON public.devices
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
