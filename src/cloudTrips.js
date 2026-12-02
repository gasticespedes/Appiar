import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabasePublicKey = import.meta.env.VITE_SUPABASE_ANON_KEY
const supabase = supabaseUrl && supabasePublicKey
  ? createClient(supabaseUrl, supabasePublicKey)
  : null

export const cloudSyncConfigured = Boolean(supabase)

function getClient() {
  if (!supabase) {
    throw new Error('Falta configurar Supabase en el archivo .env.local.')
  }
  return supabase
}

function normalizeAccessCode(code) {
  const normalized = code.toUpperCase().replace(/[^A-Z0-9]/g, '')
  if (normalized.length !== 16) {
    throw new Error('El código debe tener 16 caracteres.')
  }
  return normalized
}

function formatAccessCode(code) {
  return code.match(/.{4}/g).join('-')
}

async function hashAccessCode(code) {
  const normalized = normalizeAccessCode(code)
  const bytes = new TextEncoder().encode(normalized)
  const digest = await globalThis.crypto.subtle.digest('SHA-256', bytes)
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('')
}

function createRandomAccessCode() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  const randomBytes = globalThis.crypto.getRandomValues(new Uint8Array(16))
  const code = Array.from(randomBytes, (byte) => alphabet[byte % alphabet.length]).join('')
  return formatAccessCode(code)
}

export async function createSharedTrip(trip) {
  const client = getClient()
  const accessCode = createRandomAccessCode()
  const codeHash = await hashAccessCode(accessCode)
  const { data, error } = await client.rpc('appiar_create_trip', {
    p_code_hash: codeHash,
    p_trip_data: trip,
  })

  if (error) throw new Error(error.message)
  if (data !== true) throw new Error('No pudimos crear el viaje. Probá de nuevo.')
  return accessCode
}

export async function loadSharedTrip(accessCode) {
  const client = getClient()
  const codeHash = await hashAccessCode(accessCode)
  const { data, error } = await client.rpc('appiar_load_trip', {
    p_code_hash: codeHash,
  })

  if (error) throw new Error(error.message)
  if (!data || typeof data !== 'object') {
    throw new Error('No encontramos un viaje con ese código.')
  }
  return data
}

export async function saveSharedTrip(accessCode, trip) {
  const client = getClient()
  const codeHash = await hashAccessCode(accessCode)
  const { data, error } = await client.rpc('appiar_save_trip', {
    p_code_hash: codeHash,
    p_trip_data: trip,
  })

  if (error) throw new Error(error.message)
  if (data !== true) throw new Error('No encontramos el viaje para guardar los cambios.')
}
