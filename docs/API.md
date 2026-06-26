# API Documentation - VYLORA

## Supabase Client

VYLORA usa el cliente de Supabase para todas las operaciones de backend.

### Initialization

```typescript
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
)
```

## Authentication

### Sign In with OTP (Email)

```typescript
const { error } = await supabase.auth.signInWithOtp({
  email: 'user@example.com'
})
```

### Verify OTP

```typescript
const { data, error } = await supabase.auth.verifyOtp({
  email: 'user@example.com',
  token: '123456',
  type: 'email'
})
```

### Sign In with OAuth

```typescript
const { error } = await supabase.auth.signInWithOAuth({
  provider: 'google'
})
```

### Sign Out

```typescript
const { error } = await supabase.auth.signOut()
```

## Profiles

### Get Current Profile

```typescript
const { data, error } = await supabase
  .from('profiles')
  .select('*, photos(*)')
  .eq('id', userId)
  .single()
```

### Update Profile

```typescript
const { error } = await supabase
  .from('profiles')
  .update({
    display_name: 'New Name',
    bio: 'New bio',
    city: 'New City'
  })
  .eq('id', userId)
```

### Get Compatible Profiles (RPC)

```typescript
const { data, error } = await supabase
  .rpc('get_compatible_profiles', {
    user_id: userId,
    limit_count: 50
  })
```

## Photos

### Upload Photo

```typescript
const { data, error } = await supabase
  .storage
  .from('profile-photos')
  .upload(`${userId}/${fileName}`, file)
```

### Insert Photo Record

```typescript
const { error } = await supabase
  .from('photos')
  .insert({
    profile_id: userId,
    url: publicUrl,
    sort_order: 0
  })
```

### Delete Photo

```typescript
const { error } = await supabase
  .from('photos')
  .delete()
  .eq('id', photoId)
```

## Likes

### Create Like

```typescript
const { error } = await supabase
  .from('likes')
  .insert({
    from_profile_id: userId,
    to_profile_id: targetId,
    type: 'like'
  })
```

### Check for Reciprocal Like

Automático via trigger en la base de datos. Si ambos usuarios dan like, se crea un match automáticamente.

## Matches

### Get User Matches

```typescript
const { data, error } = await supabase
  .from('matches')
  .select(`
    *,
    profile1:profiles!matches_profile1_id_fkey(*),
    profile2:profiles!matches_profile2_id_fkey(*)
  `)
  .or(`profile1_id.eq.${userId},profile2_id.eq.${userId}`)
```

## Messages

### Send Message

```typescript
const { error } = await supabase
  .from('messages')
  .insert({
    match_id: matchId,
    sender_id: userId,
    content: 'Hello!',
    type: 'text'
  })
```

### Get Messages for Match

```typescript
const { data, error } = await supabase
  .from('messages')
  .select('*')
  .eq('match_id', matchId)
  .order('created_at', { ascending: true })
```

### Subscribe to Realtime Messages

```typescript
const subscription = supabase
  .channel(`messages:${matchId}`)
  .on('postgres_changes', {
    event: 'INSERT',
    schema: 'public',
    table: 'messages',
    filter: `match_id=eq.${matchId}`
  }, (payload) => {
    console.log('New message:', payload.new)
  })
  .subscribe()
```

### Edit Message

```typescript
const { error } = await supabase
  .from('messages')
  .update({
    content: 'Updated message',
    edited_at: new Date().toISOString()
  })
  .eq('id', messageId)
```

### Delete Message

```typescript
const { error } = await supabase
  .from('messages')
  .delete()
  .eq('id', messageId)
```

### Add Reaction

```typescript
const { data, error } = await supabase
  .from('messages')
  .select('reactions')
  .eq('id', messageId)
  .single()

if (data) {
  const reactions = data.reactions || {}
  if (!reactions['❤️']) {
    reactions['❤️'] = []
  }
  reactions['❤️'].push(userId)
  
  await supabase
    .from('messages')
    .update({ reactions })
    .eq('id', messageId)
}
```

## Notifications

### Get User Notifications

```typescript
const { data, error } = await supabase
  .from('notifications')
  .select('*')
  .eq('profile_id', userId)
  .order('created_at', { ascending: false })
```

### Mark as Read

```typescript
const { error } = await supabase
  .from('notifications')
  .update({ is_read: true })
  .eq('id', notificationId)
```

## Gamification

### Add XP (RPC)

```typescript
const { error } = await supabase
  .rpc('add_xp', {
    user_id: userId,
    xp_amount: 100
  })
```

### Get User Badges

```typescript
const { data, error } = await supabase
  .from('profile_badges')
  .select(`
    *,
    badge:badges(*)
  `)
  .eq('profile_id', userId)
```

### Get User Missions

```typescript
const { data, error } = await supabase
  .from('profile_missions')
  .select(`
    *,
    mission:missions(*)
  `)
  .eq('profile_id', userId)
```

### Update Mission Progress

```typescript
const { error } = await supabase
  .from('profile_missions')
  .update({
    progress: currentProgress + 1,
    completed: currentProgress + 1 >= targetCount
  })
  .eq('profile_id', userId)
  .eq('mission_id', missionId)
```

## Settings

### Get User Settings

```typescript
const { data, error } = await supabase
  .from('settings')
  .select('*')
  .eq('profile_id', userId)
  .single()
```

### Update Settings

```typescript
const { error } = await supabase
  .from('settings')
  .update({
    max_distance_km: 50,
    age_range_min: 18,
    age_range_max: 35
  })
  .eq('profile_id', userId)
```

## Reports

### Create Report

```typescript
const { error } = await supabase
  .from('reports')
  .insert({
    reporter_id: userId,
    reported_id: targetId,
    reason: 'Inappropriate content',
    details: 'User posted inappropriate images'
  })
```

## Blocks

### Block User

```typescript
const { error } = await supabase
  .from('blocks')
  .insert({
    blocker_id: userId,
    blocked_id: targetId
  })
```

## Edge Functions

### AI Icebreaker

```typescript
const response = await fetch(
  `${supabaseUrl}/functions/v1/ai-icebreaker`,
  {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${supabaseAnonKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      recipient_profile: profileData,
      last_message: lastMessageText,
      user_interests: userInterests
    })
  }
)

const { suggestions } = await response.json()
```

### Send Notification

```typescript
const response = await fetch(
  `${supabaseUrl}/functions/v1/send-notification`,
  {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${supabaseAnonKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      profile_id: userId,
      type: 'match',
      title: '¡Nuevo Match!',
      content: 'Has conectado con alguien especial',
      data: { matched_with: targetId }
    })
  }
)
```

## Error Handling

```typescript
try {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single()
  
  if (error) throw error
  
  return data
} catch (error) {
  console.error('Error fetching profile:', error)
  // Handle error appropriately
}
```

## Realtime Subscriptions

### Subscribe to Matches

```typescript
const subscription = supabase
  .channel('matches')
  .on('postgres_changes', {
    event: 'INSERT',
    schema: 'public',
    table: 'matches',
    filter: `or(profile1_id.eq.${userId},profile2_id.eq.${userId})`
  }, (payload) => {
    console.log('New match:', payload.new)
  })
  .subscribe()
```

### Unsubscribe

```typescript
supabase.removeChannel(subscription)
```
