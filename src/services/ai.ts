// Vylora AI Icebreaker Helper Service
import type { Profile } from '../types';

export interface IcebreakerParams {
  type: 'fun_question' | 'compliment' | 'topic_suggestion' | 'reply_suggestion';
  recipient: Profile;
  lastMessageText?: string;
}

export async function generateIcebreaker({ type, recipient, lastMessageText }: IcebreakerParams): Promise<string> {
  // Simulating small network latency for realism and premium UX loading spinners
  await new Promise((resolve) => setTimeout(resolve, 800));

  const interests = recipient.interests || [];
  const name = recipient.display_name;
  
  // Custom context extraction
  const mainInterest = interests.length > 0 ? interests[0].toLowerCase() : 'compartir';
  const studySubject = recipient.studies ? recipient.studies.toLowerCase() : '';
  const jobTitle = recipient.job ? recipient.job.toLowerCase() : '';

  // 1. COMPLIMENTS
  if (type === 'compliment') {
    const compliments = [
      `¡Hola ${name}! Me encanta tu vibra en tus fotos. Se nota que disfrutas mucho de ${mainInterest}.`,
      `Me llamó mucho la atención tu descripción, ${name}. Qué interesante que te dediques a ${jobTitle || 'lo tuyo'} y además te guste ${mainInterest}.`,
      `Qué gran estilo tienes, ${name}. ¿Dónde tomaste esa foto donde sales sonriendo?`,
      `Se ve que eres una persona súper creativa, ${name}. Tu interés por ${mainInterest} dice mucho de ti.`
    ];
    // Return random matching or first
    return compliments[Math.floor(Math.random() * compliments.length)];
  }

  // 2. FUN QUESTIONS
  if (type === 'fun_question') {
    const questions: string[] = [];
    
    // Add custom based on interest
    if (interests.some(i => ['viajes', 'travel', 'mochilero', 'playa'].includes(i.toLowerCase()))) {
      questions.push(`Si pudieras tomar un vuelo mañana mismo a cualquier parte del mundo con todo pagado, ¿a dónde iríamos, ${name}?`);
    }
    if (interests.some(i => ['musica', 'conciertos', 'rock', 'pop', 'techno', 'festival'].includes(i.toLowerCase()))) {
      questions.push(`Si tu vida fuera una película, ¿cuál sería la canción principal del soundtrack, ${name}?`);
    }
    if (interests.some(i => ['cocina', 'foodie', 'cafe', 'vino', 'comer'].includes(i.toLowerCase()))) {
      questions.push(`Pregunta seria para romper el hielo, ${name}: ¿Pizza con o sin piña? ¿Y cuál es tu platillo estrella si quieres impresionar a alguien?`);
    }
    if (interests.some(i => ['cine', 'peliculas', 'netflix', 'anime', 'series'].includes(i.toLowerCase()))) {
      questions.push(`Si pudieras cenar con cualquier personaje ficticio de tus series favoritas, ¿a quién elegirías y por qué, ${name}?`);
    }

    // Fallback general questions
    questions.push(
      `Hola ${name}, si tuvieras que describir tu fin de semana perfecto usando solo tres emojis, ¿cuáles serían?`,
      `¿Cuál es el dato curioso más inútil que te sabes de memoria y del cual estás extrañamente orgulloso/a?`,
      `Si tuvieras un superpoder para usar en tu día a día, ¿cuál elegirías, ${name}?`,
      `Dilema del día: ¿Prefieres viajar 100 años al pasado o 100 años al futuro?`
    );

    return questions[Math.floor(Math.random() * questions.length)];
  }

  // 3. TOPIC SUGGESTIONS
  if (type === 'topic_suggestion') {
    const topics = [
      `Pregúntale sobre su última aventura relacionada con ${mainInterest}. ¡A la gente le encanta recordar sus viajes!`,
      `Coméntale sobre tu canción favorita actual y pregúntale cuál es su recomendación musical número uno.`,
      `Pregúntale por sus mascotas (si tiene) o si prefiere los gatos o los perros.`,
      `Cuéntale un dato divertido o gracioso sobre tu trabajo/estudio y pregúntale qué es lo más loco que le ha pasado a él/ella.`
    ];
    return topics[Math.floor(Math.random() * topics.length)];
  }

  // 4. REPLY SUGGESTIONS
  if (type === 'reply_suggestion') {
    if (!lastMessageText) {
      return `¡Qué bien suena eso! Cuéntame más sobre ti.`;
    }
    
    const msg = lastMessageText.toLowerCase();
    
    if (msg.includes('hola') || msg.includes('buenos dias') || msg.includes('buenas noches')) {
      return `¡Hola ${name}! ¿Cómo va tu día? Qué gusto saludarte.`;
    }
    if (msg.includes('jaja') || msg.includes('jojo') || msg.includes('risa') || msg.includes('gracioso')) {
      return `Jaja, ¡totalmente! Me alegra que pienses igual. ¿Qué más te divierte de esto?`;
    }
    if (msg.includes('haces') || msg.includes('trabajas') || msg.includes('estudias')) {
      let reply = `Pues actualmente ando entre proyectos, pero me enfoco mucho en mis pasatiempos.`;
      if (jobTitle) reply += ` De hecho, me dedico a ${jobTitle}.`;
      reply += ` ¿Y a ti qué es lo que más te apasiona de tu día a día?`;
      return reply;
    }
    if (msg.includes('libre') || msg.includes('salir') || msg.includes('plan') || msg.includes('cafe')) {
      return `Me encantaría planear algo. ¿Qué te parece si tomamos un café o un trago esta semana y platicamos mejor?`;
    }

    // Default reply suggestions
    return `¡Qué interesante! Me da curiosidad saber tu opinión: ¿crees que las coincidencias existen o nosotros creamos nuestro camino?`;
  }

  return `¡Hola! Me encantaría conversar y conocerte.`;
}
