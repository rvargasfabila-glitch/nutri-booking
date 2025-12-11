'use client';
import dynamic from 'next/dynamic';
import dayGridPlugin from '@fullcalendar/daygrid';
const FullCalendar = dynamic(() => import('@fullcalendar/react'), { ssr: false });

export default function BookingPage() {
  return <div className="p-6"><h2 className="text-xl mb-4">Calendario</h2><FullCalendar plugins={[dayGridPlugin]} initialView="dayGridMonth" /></div>;
}
