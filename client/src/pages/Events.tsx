import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import EventCard from '../components/EventCard'


type Event = {
id: string
title: string
date: string
venue: string
price: number
cover_url?: string | null
}


export default function Events(){
const [events, setEvents] = useState<Event[]>([])


useEffect(() => {
(async () => {
const { data, error } = await supabase.from('events').select('*').order('date', { ascending: true })
if (!error && data) setEvents(data as unknown as Event[])
})()
}, [])


return (
<div className="grid md:grid-cols-3 gap-6">
{events.map(e => <EventCard key={e.id} event={e} />)}
{events.length === 0 && <p className="text-gray-500">No events yet. Organizers can create one.</p>}
</div>
)
}