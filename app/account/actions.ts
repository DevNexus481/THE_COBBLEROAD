'use server'

import { revalidatePath } from 'next/cache'
import { requireAuth } from '@/lib/auth'
import { createClient } from '@/lib/supabase/server'

export async function updateProfileAction(input: {
  fullName: string
  phone: string
}) {
  const user = await requireAuth()
  const supabase = await createClient()

  const fullName = input.fullName.trim()
  if (fullName.length < 2) {
    return { error: 'Full name must be at least 2 characters.' }
  }

  const { error } = await supabase
    .from('profiles')
    .update({
      full_name: fullName,
      phone: input.phone.trim() || null,
    })
    .eq('id', user.id)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/account')
  return { success: true }
}

export async function addAddressAction(input: {
  fullName: string
  phone: string
  line1: string
  line2: string
  city: string
  state: string
  postalCode: string
  country: string
  isDefault: boolean
}) {
  const user = await requireAuth()
  const supabase = await createClient()

  if (!input.fullName.trim() || !input.line1.trim() || !input.city.trim() || !input.state.trim() || !input.postalCode.trim()) {
    return { error: 'Please complete all required address fields.' }
  }

  if (input.isDefault) {
    await supabase
      .from('addresses')
      .update({ is_default: false })
      .eq('user_id', user.id)
  }

  const { data, error } = await supabase
    .from('addresses')
    .insert({
      user_id: user.id,
      full_name: input.fullName.trim(),
      phone: input.phone.trim() || null,
      line1: input.line1.trim(),
      line2: input.line2.trim() || null,
      city: input.city.trim(),
      state: input.state.trim(),
      postal_code: input.postalCode.trim(),
      country: (input.country.trim() || 'IN').toUpperCase().slice(0, 2),
      is_default: input.isDefault,
    })
    .select('*')
    .single()

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/account')
  return { success: true, address: data }
}

export async function deleteAddressAction(addressId: string) {
  const user = await requireAuth()
  const supabase = await createClient()

  const { error } = await supabase
    .from('addresses')
    .delete()
    .eq('id', addressId)
    .eq('user_id', user.id)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/account')
  return { success: true }
}

export async function setDefaultAddressAction(addressId: string) {
  const user = await requireAuth()
  const supabase = await createClient()

  await supabase.from('addresses').update({ is_default: false }).eq('user_id', user.id)

  const { error } = await supabase
    .from('addresses')
    .update({ is_default: true })
    .eq('id', addressId)
    .eq('user_id', user.id)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/account')
  return { success: true }
}
