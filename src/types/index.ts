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
  'Tech & Engineering',
  'Business & Entrepreneurship',
  'Law & Moot Court',
  'Health & Pharmacy',
  'Debate & Public Speaking',
  'Cultural & Performing Arts',
  'Sports & Athletics',
  'Academic & Research',
  'Workshops & Training',
  'Social Welfare & Community',
  'Career & Job Fair',
  'Gaming & Esports'
];

export const AVAILABLE_TAGS = [
  // Tech & Engineering
  'Programming',
  'Hackathon',
  'Robotics & IoT',
  'AI / Machine Learning',
  'Cybersecurity',
  'Web Development',
  'Mobile App Dev',
  // Business, Career & Leadership
  'Business Case Competition',
  'Startup Pitch',
  'Career Grooming & Job Fair',
  'Leadership & Networking',
  // Law & Governance
  'Moot Court & Mock Trial',
  'Debate Championship',
  'Model United Nations (MUN)',
  'Human Rights Seminar',
  // Health & Community
  'Health Camp & Pharma Olympiad',
  'Blood Donation & Charity',
  'Environmental Awareness',
  // Cultural, Sports & Campus Life
  'Cultural Fest & Concert',
  'Drama & Theater Acting',
  'Photography Exhibition',
  'Sports Tournament (Cricket/Football/Badminton)',
  'Indoor Games & Chess',
  'Gaming & Esports',
  // Perks & Formats
  'Workshop & Training',
  'Seminar & Conference',
  'Free Entry',
  'Certificates Provided',
  'Prize Pool & Awards'
];

export const AVAILABLE_HOBBIES = [
  'Photography & Cinematography',
  'Gaming & Esports',
  'Reading & Literature',
  'Public Speaking & Anchoring',
  'Debating (Bangla & English)',
  'Music, Singing & Instruments',
  'Dancing & Performing Arts',
  'Drama & Theater Acting',
  'Recitation & Poetry',
  'Painting, Sketching & Calligraphy',
  'Creative Writing & Blogging',
  'Content Creation & Video Editing',
  'Sports (Cricket & Football)',
  'Badminton & Table Tennis',
  'Chess & Mind Games',
  'Travelling & Hiking',
  'Volunteering & Social Work',
  'Gardening & Environment Action',
  'Tech Gadgets & DIY Tinkering'
];

export const AVAILABLE_INTERESTS = [
  // CSE & IT
  'Web & Software Development',
  'Artificial Intelligence & Data Science',
  'Competitive Programming',
  'Cybersecurity & Ethical Hacking',
  'Cloud Computing & DevOps',
  'Mobile App Development',
  'UI/UX & Product Design',
  // EEE & Engineering
  'Robotics, IoT & Embedded Systems',
  'Renewable Energy & Power Systems',
  'VLSI & Circuit Design',
  // Textile Engineering
  'Textile Manufacturing & Apparel Tech',
  'Fashion Design & Garments Merchandising',
  // Business & Administration (BBA)
  'Entrepreneurship & Startups',
  'Digital Marketing & Social Media Branding',
  'Finance, Banking & FinTech',
  'Human Resource Management (HRM)',
  'Supply Chain & Operations Logistics',
  // Law & Governance
  'Constitutional & Human Rights Law',
  'Corporate & Commercial Law',
  'Moot Court & Legal Advocacy',
  'Cyber Law & Intellectual Property',
  'Criminal Law & Justice System',
  // Pharmacy & Public Health
  'Clinical Pharmacy & Drug Design',
  'Pharmacology & Toxicology',
  'Community Healthcare & Epidemiology',
  'Nutrition & Public Health Awareness',
  // English, Economics & Social Sciences
  'English Literature & Linguistics',
  'Creative Writing & Journalism',
  'Macroeconomics & Financial Markets',
  'Development Studies & Public Policy'
];

export interface ClubMembershipRecord {
  id: string;
  userId: string;
  clubId: string;
  joinedAt: string;
  club?: Club;
  user?: UserWithDetails;
}

export interface EventRegistrationResult {
  registrationId: string;
  amount: number;
  originalFee?: number;
  discountApplied?: boolean;
  discountPercent?: number;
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
  alreadyMarked?: boolean;
  certificateSent?: boolean;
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

export interface EventRegistrantRecord {
  id: string;
  registrationId: string;
  userId: string;
  eventId: string;
  status: 'PENDING' | 'CONFIRMED' | 'CANCELLED' | string;
  ticketId: string;
  createdAt: string;
  user?: UserWithDetails | null;
  paymentAmount?: number;
  paymentStatus?: string;
  transactionId?: string | null;
  isAttended: boolean;
  attendedAt?: string | null;
  attendanceStatus: 'PRESENT' | 'ATTENDED' | 'NOT_ATTENDED' | string;
}

export interface SuperAdminAnalyticsData {
  registrations: {
    total: number;
    confirmed: number;
    pending: number;
    cancelled: number;
  };
  payments: {
    totalRevenue: number;
    successCount: number;
  };
  attendanceCount: number;
  registrationsByClub: Record<string, number>;
}


