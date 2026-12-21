import { getOffsetDateISO, format24To12Hour } from '../utils/dateUtils';

export const EVENT_CATEGORIES = [
  'Technical',
  'Workshop',
  'Hackathon',
  'Cultural',
  'Sports',
  'Entrepreneurship',
];

/**
 * Generates a realistic "happening today" start/end time when run early enough in the day,
 * otherwise schedules it gracefully for tomorrow so countdown timers always start live.
 */
function buildSoonEventSchedule() {
  const now = new Date();
  const hours = now.getHours();
  if (hours < 20) {
    const startHour = Math.min(hours + 2, 21);
    const endHour = Math.min(startHour + 2, 23);
    const start24 = `${String(startHour).padStart(2, '0')}:00`;
    const end24 = `${String(endHour).padStart(2, '0')}:00`;
    return {
      date: getOffsetDateISO(0),
      startTime: start24,
      endTime: end24,
      time: `${format24To12Hour(start24)} - ${format24To12Hour(end24)}`,
    };
  }
  return {
    date: getOffsetDateISO(1),
    startTime: '10:00',
    endTime: '12:30',
    time: '10:00 AM - 12:30 PM',
  };
}

const soonSchedule = buildSoonEventSchedule();

export const sampleEvents = [
  {
    id: 'evt-1',
    title: 'AI & Cloud Computing Symposium',
    description:
      'A full-day technical symposium featuring keynote talks by industry engineers, live cloud architecture demos, and a Q&A panel on machine learning deployments in production.',
    category: 'Technical',
    date: getOffsetDateISO(3),
    startTime: '10:00',
    endTime: '16:00',
    time: '10:00 AM - 04:00 PM',
    venue: 'Main Auditorium, Block A',
    organizer: 'ACM Student Chapter',
    capacity: 150,
  },
  {
    id: 'evt-2',
    title: 'Hands-On React & Modern Web Workshop',
    description:
      'Beginner-friendly practical workshop covering component architecture, React Router, state management basics, and building responsive web apps from scratch.',
    category: 'Workshop',
    date: soonSchedule.date,
    startTime: soonSchedule.startTime,
    endTime: soonSchedule.endTime,
    time: soonSchedule.time,
    venue: 'Computer Lab 3, IT Building',
    organizer: 'WebDev Society',
    capacity: 60,
  },
  {
    id: 'evt-3',
    title: 'HackCampus 24-Hour Buildathon',
    description:
      'Team up in groups of 2 to 4 to design and prototype software solutions for real campus challenges. Mentors, snacks, and hardware kits will be available overnight.',
    category: 'Hackathon',
    date: getOffsetDateISO(9),
    startTime: '09:00',
    endTime: '09:00',
    time: '09:00 AM (24 Hours)',
    venue: 'Innovation Center & Central Hall',
    organizer: 'IEEE & Coding Club',
    capacity: 120,
  },
  {
    id: 'evt-4',
    title: 'Rhythm & Lights Annual Cultural Night',
    description:
      'An evening celebrating campus music, classical and contemporary dance performances, theatre skits, and open-mic acoustic sets by student bands.',
    category: 'Cultural',
    date: getOffsetDateISO(14),
    startTime: '17:30',
    endTime: '21:30',
    time: '05:30 PM - 09:30 PM',
    venue: 'Open Air Amphitheatre',
    organizer: 'Cultural Arts Committee',
    capacity: 300,
  },
  {
    id: 'evt-5',
    title: 'Inter-Departmental Badminton Championship',
    description:
      'Annual knockout tournament for singles and doubles categories across all engineering and science departments. Bring your own non-marking court shoes.',
    category: 'Sports',
    date: getOffsetDateISO(18),
    startTime: '08:30',
    endTime: '17:00',
    time: '08:30 AM - 05:00 PM',
    venue: 'Indoor Sports Complex',
    organizer: 'Campus Athletics Council',
    capacity: 64,
  },
  {
    id: 'evt-6',
    title: 'Campus Startup Pitch Day',
    description:
      'Student founders pitch early-stage ideas to alumni angel investors and incubation mentors. Includes feedback sessions and seed grant announcements.',
    category: 'Entrepreneurship',
    date: getOffsetDateISO(24),
    startTime: '11:00',
    endTime: '15:30',
    time: '11:00 AM - 03:30 PM',
    venue: 'Seminar Hall 2, Management Block',
    organizer: 'E-Cell (Entrepreneurship Cell)',
    capacity: 100,
  },
  {
    id: 'evt-7',
    title: 'Cybersecurity & Ethical Hacking Bootcamp',
    description:
      'Interactive technical session exploring web vulnerabilities, network packet analysis, and Capture The Flag (CTF) problem-solving strategies.',
    category: 'Technical',
    date: getOffsetDateISO(-12),
    startTime: '13:30',
    endTime: '17:00',
    time: '01:30 PM - 05:00 PM',
    venue: 'Lab 1, Cyber Security Wing',
    organizer: 'InfoSec Student Group',
    capacity: 50,
  },
  {
    id: 'evt-8',
    title: 'UI/UX Design Thinking Lab',
    description:
      'Learn wireframing, user journey mapping, and accessible interface fundamentals through collaborative group exercises.',
    category: 'Workshop',
    date: getOffsetDateISO(-5),
    startTime: '15:00',
    endTime: '18:00',
    time: '03:00 PM - 06:00 PM',
    venue: 'Design Studio 104',
    organizer: 'Campus Design Collective',
    capacity: 45,
  },
  {
    id: 'evt-9',
    title: 'Campus Photography & Short Film Fest',
    description:
      'Exhibition of student photography portfolios and screening of 5-minute campus short films followed by an informal filmmaker roundtable.',
    category: 'Cultural',
    date: getOffsetDateISO(32),
    startTime: '16:00',
    endTime: '19:30',
    time: '04:00 PM - 07:30 PM',
    venue: 'Media Auditorium, Arts Block',
    organizer: 'ShutterBug & Film Club',
    capacity: 110,
  },
];

// Initial seed registrations persisted to LocalStorage on first visit
export const sampleRegistrations = [
  {
    id: 'reg-101',
    eventId: 'evt-1',
    eventTitle: 'AI & Cloud Computing Symposium',
    eventDate: sampleEvents[0].date,
    eventTime: sampleEvents[0].time,
    eventVenue: 'Main Auditorium, Block A',
    studentName: 'Aarav Sharma',
    email: 'aarav.sharma@college.edu',
    rollNumber: 'CS2024015',
    department: 'Computer Science',
    yearOfStudy: '2nd Year',
    status: 'Confirmed',
    registeredAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'reg-102',
    eventId: 'evt-3',
    eventTitle: 'HackCampus 24-Hour Buildathon',
    eventDate: sampleEvents[2].date,
    eventTime: sampleEvents[2].time,
    eventVenue: 'Innovation Center & Central Hall',
    studentName: 'Priya Nair',
    email: 'priya.nair@college.edu',
    rollNumber: 'IT2023042',
    department: 'Information Technology',
    yearOfStudy: '3rd Year',
    status: 'Confirmed',
    registeredAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
  },
];
