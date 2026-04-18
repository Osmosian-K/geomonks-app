import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = 'https://pkxyopwqidagoachkfls.supabase.co'
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBreHlvcHdxaWRhZ29hY2hrZmxzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzY0NDUzNTgsImV4cCI6MjA5MjAyMTM1OH0.tThwuHIKNvP9j_6H8nludM7NtvU7TaCXVxbxdFsdk34'

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)