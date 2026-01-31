import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'

// Create a Supabase client with the service role key for API access
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { rfid_uid, api_key, device_type } = body

    // Validate required fields
    if (!rfid_uid || !api_key) {
      return NextResponse.json(
        { success: false, error: 'Missing rfid_uid or api_key' },
        { status: 400 }
      )
    }

    // Verify the API key and get device info
    const { data: device, error: deviceError } = await supabase
      .from('devices')
      .select('id, school_id, device_type, is_active')
      .eq('api_key', api_key)
      .single()

    if (deviceError || !device) {
      return NextResponse.json(
        { success: false, error: 'Invalid API key' },
        { status: 401 }
      )
    }

    if (!device.is_active) {
      return NextResponse.json(
        { success: false, error: 'Device is disabled' },
        { status: 403 }
      )
    }

    // Update device last ping
    await supabase
      .from('devices')
      .update({ last_ping: new Date().toISOString() })
      .eq('id', device.id)

    // Find the student by RFID UID
    const { data: student, error: studentError } = await supabase
      .from('students')
      .select('id, first_name, last_name, class_id, is_active')
      .eq('rfid_card_uid', rfid_uid.toUpperCase())
      .eq('school_id', device.school_id)
      .single()

    if (studentError || !student) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Student not found',
          rfid_uid 
        },
        { status: 404 }
      )
    }

    if (!student.is_active) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Student is inactive',
          student_name: `${student.first_name} ${student.last_name}` 
        },
        { status: 403 }
      )
    }

    const today = new Date().toISOString().split('T')[0]
    const now = new Date().toISOString()
    const effectiveDeviceType = device_type || device.device_type

    // Check for existing attendance record today
    const { data: existingAttendance } = await supabase
      .from('attendance')
      .select('id, check_in_time, check_out_time')
      .eq('student_id', student.id)
      .eq('date', today)
      .order('check_in_time', { ascending: false })
      .limit(1)
      .single()

    // Determine if this is a check-in or check-out
    if (effectiveDeviceType === 'exit' && existingAttendance && !existingAttendance.check_out_time) {
      // Record check-out
      await supabase
        .from('attendance')
        .update({ check_out_time: now })
        .eq('id', existingAttendance.id)

      return NextResponse.json({
        success: true,
        action: 'check_out',
        student_name: `${student.first_name} ${student.last_name}`,
        check_out_time: now,
      })
    }

    // Record check-in (only if no attendance today or for entry devices)
    if (!existingAttendance || effectiveDeviceType === 'classroom') {
      // Determine status based on time (you can customize this logic)
      const hour = new Date().getHours()
      const status = hour >= 9 ? 'late' : 'present' // Late if after 9 AM

      const { data: newAttendance, error: insertError } = await supabase
        .from('attendance')
        .insert({
          student_id: student.id,
          school_id: device.school_id,
          class_id: student.class_id,
          device_id: device.id,
          check_in_time: now,
          status,
          date: today,
        })
        .select()
        .single()

      if (insertError) {
        return NextResponse.json(
          { success: false, error: 'Failed to record attendance' },
          { status: 500 }
        )
      }

      return NextResponse.json({
        success: true,
        action: 'check_in',
        student_name: `${student.first_name} ${student.last_name}`,
        status,
        check_in_time: now,
        attendance_id: newAttendance.id,
      })
    }

    // Student already checked in today
    return NextResponse.json({
      success: true,
      action: 'already_checked_in',
      student_name: `${student.first_name} ${student.last_name}`,
      check_in_time: existingAttendance.check_in_time,
    })
  } catch (error) {
    console.error('Attendance API error:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// GET endpoint for device health check and student lookup
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const apiKey = searchParams.get('api_key')
  const rfidUid = searchParams.get('rfid_uid')

  if (!apiKey) {
    return NextResponse.json(
      { success: false, error: 'Missing api_key' },
      { status: 400 }
    )
  }

  // Verify the API key
  const { data: device, error: deviceError } = await supabase
    .from('devices')
    .select('id, school_id, device_name, is_active')
    .eq('api_key', apiKey)
    .single()

  if (deviceError || !device) {
    return NextResponse.json(
      { success: false, error: 'Invalid API key' },
      { status: 401 }
    )
  }

  // Update device last ping
  await supabase
    .from('devices')
    .update({ last_ping: new Date().toISOString() })
    .eq('id', device.id)

  // If rfid_uid is provided, look up the student
  if (rfidUid) {
    const { data: student } = await supabase
      .from('students')
      .select('id, first_name, last_name, is_active')
      .eq('rfid_card_uid', rfidUid.toUpperCase())
      .eq('school_id', device.school_id)
      .single()

    return NextResponse.json({
      success: true,
      device: {
        name: device.device_name,
        is_active: device.is_active,
      },
      student: student || null,
    })
  }

  return NextResponse.json({
    success: true,
    device: {
      name: device.device_name,
      is_active: device.is_active,
    },
    message: 'Device connected successfully',
  })
}
