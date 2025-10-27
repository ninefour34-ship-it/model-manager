import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { assignmentId } = await req.json()

    // Create Supabase client
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    // Fetch assignment details
    const { data: assignment, error: assignmentError } = await supabaseClient
      .from('task_assignments')
      .select('*, tasks(*), profiles!task_assignments_model_id_fkey(*)')
      .eq('id', assignmentId)
      .single()

    if (assignmentError) throw assignmentError

    // Fetch agent profile for telegram handle
    const { data: agent, error: agentError } = await supabaseClient
      .from('profiles')
      .select('telegram_handle')
      .eq('id', assignment.agent_id)
      .single()

    if (agentError) throw agentError

    if (!agent.telegram_handle) {
      throw new Error('Agent does not have a Telegram handle')
    }

    // Send Telegram notification
    const telegramToken = Deno.env.get('TELEGRAM_BOT_TOKEN')
    if (!telegramToken) {
      throw new Error('TELEGRAM_BOT_TOKEN not set')
    }

    const message = `
🎉 Payment Received!

Task: ${assignment.tasks.title}
Amount: $${assignment.tasks.price}

Your payment has been processed successfully.
    `.trim()

    // Get chat ID from telegram handle
    // Note: In a real implementation, you would need to maintain a mapping
    // between telegram handles and chat IDs, or use a different method
    const telegramApiUrl = `https://api.telegram.org/bot${telegramToken}/sendMessage`

    const response = await fetch(telegramApiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        chat_id: agent.telegram_handle.replace('@', ''),
        text: message,
        parse_mode: 'HTML',
      }),
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(`Telegram API error: ${JSON.stringify(data)}`)
    }

    return new Response(
      JSON.stringify({ success: true, message: 'Notification sent' }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    )
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      }
    )
  }
})
