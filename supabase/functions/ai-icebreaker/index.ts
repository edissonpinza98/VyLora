import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'

serve(async (req) => {
  try {
    const { recipient_profile, last_message, user_interests } = await req.json()

    // AI-powered icebreaker suggestions based on profile data
    const suggestions = generateIcebreakers(recipient_profile, last_message, user_interests)

    return new Response(
      JSON.stringify({ suggestions }),
      { headers: { 'Content-Type': 'application/json' } }
    )
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 400, headers: { 'Content-Type': 'application/json' } }
    )
  }
})

function generateIcebreakers(recipient: any, lastMessage?: string, userInterests?: string[]) {
  const suggestions: string[] = []
  const interests = recipient.interests || []
  const bio = recipient.bio || ''
  
  // Interest-based suggestions
  if (interests.includes('Música')) {
    suggestions.push('¿Qué tipo de música te gusta escuchar? ¿Tienes alguna recomendación reciente?')
  }
  if (interests.includes('Viajes')) {
    suggestions.push('¿Cuál ha sido tu viaje más memorable y por qué?')
  }
  if (interests.includes('Cine')) {
    suggestions.push('¿Cuál es la última película que viste y te dejó pensando?')
  }
  if (interests.includes('Tecnología')) {
    suggestions.push('¿Qué tecnología o gadget te ha impresionado últimamente?')
  }
  if (interests.includes('Cocina')) {
    suggestions.push('¿Cuál es tu plato favorito para cocinar? ¿Tienes algún secreto?')
  }
  
  // Bio-based suggestions
  if (bio.includes('trabajo') || bio.includes('profesión')) {
    suggestions.push('¿Qué es lo que más te gusta de tu trabajo?')
  }
  if (bio.includes('mascota') || bio.has_pets) {
    suggestions.push('¡Tengo mascotas también! ¿Qué tipo de mascota tienes?')
  }
  
  // Context-aware suggestions
  if (lastMessage) {
    suggestions.push(`Sobre lo que mencionaste de "${lastMessage.substring(0, 30)}...", cuéntame más...`)
  }
  
  // Compliments
  suggestions.push('Me parece muy interesante tu perfil, ¿cómo describirías tu personalidad en 3 palabras?')
  suggestions.push('Tienes un gusto muy interesante según tus fotos, ¿qué te inspira?')
  
  // Shared interests
  if (userInterests) {
    const shared = interests.filter((i: string) => userInterests.includes(i))
    if (shared.length > 0) {
      suggestions.push(`¡Veo que también te gusta ${shared[0]}! ¿Desde cuándo?`)
    }
  }
  
  // Return 3-5 random suggestions
  return suggestions
    .sort(() => Math.random() - 0.5)
    .slice(0, 5)
}
