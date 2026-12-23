import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/server'
import { ContactSchema } from '@/lib/validation'
import { checkRateLimit, getClientIp } from '@/lib/security/rate-limit'

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req)
    const rl = checkRateLimit(`contact:${ip}`, 8, 60_000)
    if (!rl.allowed) {
      return NextResponse.json(
        { error: 'Too many inquiries submitted. Please try again in a minute.' },
        { status: 429 }
      )
    }

    const body = await req.json()
    const parsed = ContactSchema.safeParse({
      name: body?.name,
      email: body?.email,
      subject: body?.subject,
      message: body?.message,
    })

    if (!parsed.success) {
      const msg = Object.values(parsed.error.flatten().fieldErrors).flat()[0] || 'Please fill in all required fields.'
      return NextResponse.json({ error: msg }, { status: 400 })
    }

    const phone = typeof body?.phone === 'string' ? body.phone.trim().slice(0, 30) : null
    const supabase = await createAdminClient()

    const { error: insertErr } = await supabase.from('contact_inquiries').insert({
      name: parsed.data.name.trim(),
      email: parsed.data.email.trim(),
      phone: phone || null,
      subject: parsed.data.subject.trim(),
      message: parsed.data.message.trim(),
    })

    if (insertErr) {
      // Fallback into admin_audit_logs if migration 005 has not been applied yet
      const { error: auditErr } = await supabase.from('admin_audit_logs').insert({
        admin_id: null,
        action: 'contact_inquiry',
        resource: 'contact_inquiries',
        resource_id: null,
        details: {
          name: parsed.data.name.trim(),
          email: parsed.data.email.trim(),
          phone: phone || null,
          subject: parsed.data.subject.trim(),
          message: parsed.data.message.trim(),
        },
      })
      if (auditErr) {
        return NextResponse.json({ error: 'Could not save your inquiry. Please try again.' }, { status: 500 })
      }
    }

    return NextResponse.json({ success: true })
  } catch (err: any) {
    console.error('[api/contact]', err?.message || err)
    return NextResponse.json({ error: 'Failed to submit inquiry.' }, { status: 500 })
  }
}
