export type UserRole = 'STUDENT' | 'ADMIN' | 'SUPER_ADMIN';

export interface StudentPreference {
  id?: string;
  userId?: string;
  hobbies?: string[];
  interests?: string[];
  preferredTags?: string[];
  department?: string | null;
  graduationYear?: number | null;
  bio?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  studentId?: string | null;
  department?: string | null;
  phone?: string | null;
  clubId?: string | null;
  preference?: StudentPreference | null;
  club?: Club | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface UserWithDetails extends User {
  preference?: StudentPreference | null;
  club?: Club | null;
}

export interface StudentProfileUpdatePayload {
  name?: string;
  phone?: string;
  department?: string;
  hobbies?: string[];
  interests?: string[];
  preferredTags?: string[];
  graduationYear?: number;
  bio?: string;
}

export interface Club {
  id: string;
  name: string;
  description?: string | null;
  profileImage?: string | null;
  admin?: string | null;
  createdAt: string;
  updatedAt?: string;
}

export type EventStatus = 'DRAFT' | 'PUBLISHED' | 'CANCELLED' | 'COMPLETED';

export interface BackendEvent {
  id: string;
  title: string;
  description?: string | null;
  category?: string | null;
  tags?: string[];
  date: string;
  time: string;
  venue: string;
  registrationFee: number | string;
  bannerImage?: string | null;
  registrationDeadline: string;
  capacity: number;
  status: EventStatus;
  clubId: string;
  club?: Club | null;
  createdAt: string;
  updatedAt?: string;
}

export interface StudentSignupPayload {
  studentId?: string;
  name: string;
  email: string;
  password: string;
  phone?: string;
  department?: string;
  hobbies?: string[];
  interests?: string[];
  preferredTags?: string[];
  graduationYear?: number;
  bio?: string;
}

export const AVAILABLE_CATEGORIES = [
  'Tech & Coding',
  'Cultural & Arts',
  'Sports & Athletics',
  'Career & Business',
  'Academic & Research',
  'Social & Community',
  'Workshops & Training',
  'Gaming & Esports'
];

export const AVAILABLE_TAGS = [
  'Programming',
  'Hackathon',
  'Workshop',
  'Competition',
  'Seminar',
  'AI / ML',
  'Robotics',
  'Web Development',
  'Cybersecurity',
  'Design & UI/UX',
  'Gaming',
  'Networking',
  'Free Entry',
  'Certificates Provided'
];

export const AVAILABLE_HOBBIES = [
  'Photography',
  'Gaming',
  'Reading',
  'Public Speaking',
  'Music & Singing',
  'Travelling',
  'Sports',
  'Blogging',
  'Content Creation'
];

export const AVAILABLE_INTERESTS = [
  'Web Development',
  'AI / Machine Learning',
  'Robotics & IoT',
  'Competitive Programming',
  'Cybersecurity',
  'UI/UX Design',
  'Mobile App Development',
  'Cloud Computing',
  'Entrepreneurship'
];

export interface EventRegistrationResult {
  registrationId: string;
  amount: number;
  paymentStatus: string;
  paymentId?: string;
  eventId?: string;
  registrationStatus?: string;
  ticketId?: string;
  transactionId?: string;
  eventTitle?: string;
  user?: User;
  event?: BackendEvent;
}

export interface VerifyPaymentResult {
  transactionId: string;
  paymentStatus: string;
  registrationStatus: string;
  ticketId: string;
  eventTitle: string;
  user?: User;
  event?: BackendEvent;
}

export interface TicketInfo {
  ticketId: string;
  eventId: string;
  eventTitle: string;
  clubName: string;
  attendeeName: string;
  studentId?: string;
  email: string;
  department?: string;
  venue: string;
  date: string;
  time: string;
  registrationStatus: string;
  transactionId?: string;
  amountPaid: number | string;
  generatedAt: string;
  qrPayload: string;
}

export interface AttendanceResult {
  ticketId: string;
  studentName: string;
  studentId: string;
  email: string;
  department: string;
  eventTitle: string;
  eventId: string;
  clubName?: string;
  venue?: string;
  markedAt: string;
  status: string;
}

export interface StudentRegistrationRecord {
  id: string;
  registrationId: string;
  userId: string;
  eventId: string;
  status: 'PENDING' | 'CONFIRMED' | 'CANCELLED' | string;
  ticketId: string;
  createdAt: string;
  event: BackendEvent;
  payment?: {
    id?: string;
    amount?: number | string;
    status?: string;
    method?: string;
    transactionId?: string;
  } | null;
  attendance?: {
    id?: string;
    status?: string;
    scannedAt?: string;
  } | null;
  isAttended: boolean;
  attendedAt?: string | null;
  attendanceStatus: 'PRESENT' | 'ATTENDED' | 'NOT_ATTENDED' | string;
}

