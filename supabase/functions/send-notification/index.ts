import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

serve(async (req) => {
  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? ''
    )

    const { profile_id, type, title, content, data } = await req.json()

    // Create notification in database
    const { error } = await supabaseClient
      .from('notifications')
      .insert({
        profile_id,
        type,
        title,
        content,
        data: data || {},
        is_read: false
      })

    if (error) throw error

    // Here you would integrate with push notification services
    // like OneSignal, Firebase Cloud Messaging, or Expo Push

    return new Response(
      JSON.stringify({ success: true }),
      { headers: { 'Content-Type': 'application/json' } }
    )
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 400, headers: { 'Content-Type': 'application/json' } }
    )
  }
})
