import { createClient } from '@supabase/supabase-js';
import { SUPABASE_SECRET_KEY, SUPABASE_URL } from '$app/env/private';

/** Cliente de Supabase, o null si el .env no está completo. */
export const supabase =
	SUPABASE_URL && SUPABASE_SECRET_KEY
		? createClient(SUPABASE_URL, SUPABASE_SECRET_KEY, { auth: { persistSession: false } })
		: null;
