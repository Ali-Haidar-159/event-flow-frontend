import { BackendEvent, Club, User } from '../types';

export interface RecommendationReason {
  type: 'tag' | 'interest' | 'hobby' | 'department' | 'bio';
  label: string;
}

export interface RecommendedEventResult {
  event: BackendEvent;
  score: number;
  matchPercent: number;
  reasons: RecommendationReason[];
}

interface SignalRule {
  categories?: string[];
  tags?: string[];
  keywords: string[];
}

/**
 * Semantic bridge from Student Technical & Academic Interests -> Event categories, tags, and domain keywords.
 */
const INTEREST_RULES: Record<string, SignalRule> = {
  'Web & Software Development': {
    categories: ['Tech & Engineering', 'Workshops & Training'],
    tags: ['Web Development', 'Programming', 'Hackathon', 'Mobile App Dev'],
    keywords: ['web', 'react', 'node', 'software', 'full-stack', 'git', 'github', 'open source', 'app', 'frontend', 'backend'],
  },
  'Artificial Intelligence & Data Science': {
    categories: ['Tech & Engineering', 'Academic & Research'],
    tags: ['AI / Machine Learning', 'Hackathon', 'Programming'],
    keywords: ['ai', 'machine learning', 'data', 'analytics', 'python', 'powerbi', 'hackathon'],
  },
  'Competitive Programming': {
    categories: ['Tech & Engineering'],
    tags: ['Programming', 'Hackathon'],
    keywords: ['programming', 'icpc', 'algorithm', 'contest', 'code', 'computing'],
  },
  'Cybersecurity & Ethical Hacking': {
    categories: ['Tech & Engineering', 'Workshops & Training'],
    tags: ['Cybersecurity', 'Hackathon'],
    keywords: ['cyber', 'ctf', 'pentest', 'owasp', 'security', 'soc', 'linux', 'hacking', 'flaghunt'],
  },
  'Cloud Computing & DevOps': {
    categories: ['Tech & Engineering', 'Workshops & Training'],
    tags: ['Web Development', 'Programming', 'Workshop & Training'],
    keywords: ['cloud', 'docker', 'ci', 'devops', 'linux', 'git'],
  },
  'Mobile App Development': {
    categories: ['Tech & Engineering', 'Workshops & Training'],
    tags: ['Mobile App Dev', 'Programming', 'Hackathon'],
    keywords: ['mobile', 'app', 'flutter', 'android', 'react'],
  },
  'UI/UX & Product Design': {
    categories: ['Tech & Engineering', 'Workshops & Training'],
    tags: ['Web Development', 'Hackathon', 'Startup Pitch'],
    keywords: ['design', 'ui', 'ux', 'product', 'cad', '3d', 'prototype'],
  },
  'Robotics, IoT & Embedded Systems': {
    categories: ['Tech & Engineering', 'Workshops & Training'],
    tags: ['Robotics & IoT'],
    keywords: ['robot', 'robotics', 'iot', 'esp32', 'arduino', 'drone', 'hardware', 'sensor', 'autonomous', 'sumo'],
  },
  'Renewable Energy & Power Systems': {
    categories: ['Tech & Engineering', 'Academic & Research'],
    tags: ['Robotics & IoT', 'Seminar & Conference'],
    keywords: ['energy', 'power', 'hardware', 'circuit', 'engineering', 'sustainable'],
  },
  'VLSI & Circuit Design': {
    categories: ['Tech & Engineering', 'Academic & Research'],
    tags: ['Robotics & IoT', 'Workshop & Training'],
    keywords: ['circuit', 'hardware', 'embedded', 'electronics', 'eee'],
  },
  'Textile Manufacturing & Apparel Tech': {
    categories: ['Academic & Research', 'Workshops & Training'],
    tags: ['Environmental Awareness', 'Workshop & Training', 'Career Grooming & Job Fair'],
    keywords: ['textile', 'apparel', 'garment', 'rmg', 'merchandising', 'cad', 'circular'],
  },
  'Fashion Design & Garments Merchandising': {
    categories: ['Cultural & Performing Arts', 'Career & Job Fair'],
    tags: ['Cultural Fest & Concert', 'Career Grooming & Job Fair'],
    keywords: ['fashion', 'runway', 'apparel', 'garment', 'textile', 'jamdani', 'merchandising', 'design'],
  },
  'Entrepreneurship & Startups': {
    categories: ['Business & Entrepreneurship'],
    tags: ['Startup Pitch', 'Business Case Competition', 'Leadership & Networking'],
    keywords: ['startup', 'entrepreneur', 'pitch', 'founder', 'mvp', 'venture', 'ideathon'],
  },
  'Digital Marketing & Social Media Branding': {
    categories: ['Business & Entrepreneurship', 'Workshops & Training'],
    tags: ['Business Case Competition', 'Workshop & Training'],
    keywords: ['marketing', 'brand', 'growth', 'seo', 'content', 'social media'],
  },
  'Finance, Banking & FinTech': {
    categories: ['Business & Entrepreneurship', 'Academic & Research'],
    tags: ['Startup Pitch', 'Business Case Competition'],
    keywords: ['fintech', 'finance', 'bank', 'stock', 'trading', 'dse', 'macroeconomic', 'payment', 'economics'],
  },
  'Human Resource Management (HRM)': {
    categories: ['Career & Job Fair', 'Business & Entrepreneurship'],
    tags: ['Career Grooming & Job Fair', 'Leadership & Networking'],
    keywords: ['hr', 'career', 'interview', 'resume', 'cv', 'leadership', 'management'],
  },
  'Supply Chain & Operations Logistics': {
    categories: ['Business & Entrepreneurship', 'Career & Job Fair'],
    tags: ['Business Case Competition', 'Career Grooming & Job Fair'],
    keywords: ['supply chain', 'logistics', 'operations', 'case', 'merchandising'],
  },
  'Constitutional & Human Rights Law': {
    categories: ['Law & Moot Court'],
    tags: ['Moot Court & Mock Trial', 'Human Rights Seminar'],
    keywords: ['law', 'constitutional', 'human rights', 'legal', 'justice'],
  },
  'Corporate & Commercial Law': {
    categories: ['Law & Moot Court'],
    tags: ['Moot Court & Mock Trial'],
    keywords: ['corporate', 'commercial', 'arbitration', 'legal', 'law', 'moot'],
  },
  'Moot Court & Legal Advocacy': {
    categories: ['Law & Moot Court'],
    tags: ['Moot Court & Mock Trial'],
    keywords: ['moot', 'court', 'trial', 'memorial', 'advocate', 'legal'],
  },
  'Cyber Law & Intellectual Property': {
    categories: ['Law & Moot Court'],
    tags: ['Human Rights Seminar', 'Cybersecurity', 'Seminar & Conference'],
    keywords: ['cyber law', 'privacy', 'digital', 'data protection', 'law'],
  },
  'Criminal Law & Justice System': {
    categories: ['Law & Moot Court'],
    tags: ['Moot Court & Mock Trial', 'Human Rights Seminar'],
    keywords: ['criminal', 'justice', 'trial', 'law', 'court'],
  },
  'Clinical Pharmacy & Drug Design': {
    categories: ['Health & Pharmacy', 'Workshops & Training'],
    tags: ['Health Camp & Pharma Olympiad'],
    keywords: ['pharma', 'pharmacy', 'clinical', 'drug', 'gmp', 'medicine'],
  },
  'Pharmacology & Toxicology': {
    categories: ['Health & Pharmacy', 'Academic & Research'],
    tags: ['Health Camp & Pharma Olympiad', 'Seminar & Conference'],
    keywords: ['pharmacology', 'pharma', 'antibiotic', 'antimicrobial', 'drug'],
  },
  'Community Healthcare & Epidemiology': {
    categories: ['Health & Pharmacy', 'Social Welfare & Community'],
    tags: ['Health Camp & Pharma Olympiad', 'Blood Donation & Charity'],
    keywords: ['health', 'screening', 'medical', 'blood', 'first-aid', 'cpr', 'community'],
  },
  'Nutrition & Public Health Awareness': {
    categories: ['Health & Pharmacy', 'Social Welfare & Community'],
    tags: ['Health Camp & Pharma Olympiad', 'Free Entry'],
    keywords: ['health', 'bmi', 'nutrition', 'public health', 'awareness', 'camp'],
  },
  'English Literature & Linguistics': {
    categories: ['Academic & Research', 'Cultural & Performing Arts'],
    tags: ['Seminar & Conference'],
    keywords: ['literature', 'literary', 'poetry', 'book', 'english', 'fiction', 'translation'],
  },
  'Creative Writing & Journalism': {
    categories: ['Workshops & Training', 'Cultural & Performing Arts'],
    tags: ['Workshop & Training'],
    keywords: ['journalism', 'writing', 'poetry', 'newsroom', 'chronicle', 'storytelling', 'author'],
  },
  'Macroeconomics & Financial Markets': {
    categories: ['Business & Entrepreneurship', 'Academic & Research'],
    tags: ['Seminar & Conference', 'Business Case Competition'],
    keywords: ['macroeconomic', 'economics', 'inflation', 'stock', 'market', 'financial', 'policy'],
  },
  'Development Studies & Public Policy': {
    categories: ['Debate & Public Speaking', 'Social Welfare & Community'],
    tags: ['Model United Nations (MUN)', 'Human Rights Seminar', 'Seminar & Conference'],
    keywords: ['policy', 'mun', 'diplomacy', 'un', 'social', 'development', 'debate'],
  },
};

/**
 * Semantic bridge from Student Hobbies -> Event categories, tags, and domain keywords.
 */
const HOBBY_RULES: Record<string, SignalRule> = {
  'Photography & Cinematography': {
    categories: ['Cultural & Performing Arts', 'Workshops & Training'],
    tags: ['Photography Exhibition'],
    keywords: ['photo', 'photography', 'film', 'cinematography', 'camera', 'color grading', 'frames'],
  },
  'Gaming & Esports': {
    categories: ['Gaming & Esports'],
    tags: ['Gaming & Esports'],
    keywords: ['gaming', 'esports', 'valorant', 'tekken', 'fifa', 'ea fc', 'pubg', 'lan', 'game', 'unity'],
  },
  'Reading & Literature': {
    categories: ['Cultural & Performing Arts', 'Academic & Research'],
    tags: ['Seminar & Conference'],
    keywords: ['book', 'literature', 'literary', 'author', 'poetry', 'fiction'],
  },
  'Public Speaking & Anchoring': {
    categories: ['Debate & Public Speaking'],
    tags: ['Debate Championship', 'Model United Nations (MUN)'],
    keywords: ['public speaking', 'debate', 'mun', 'speech', 'spoken', 'open mic'],
  },
  'Debating (Bangla & English)': {
    categories: ['Debate & Public Speaking'],
    tags: ['Debate Championship', 'Model United Nations (MUN)'],
    keywords: ['debate', 'parliamentary', 'barowari', 'mun', 'moot'],
  },
  'Music, Singing & Instruments': {
    categories: ['Cultural & Performing Arts'],
    tags: ['Cultural Fest & Concert'],
    keywords: ['music', 'concert', 'acoustic', 'folk', 'band', 'cultural', 'gala'],
  },
  'Dancing & Performing Arts': {
    categories: ['Cultural & Performing Arts'],
    tags: ['Cultural Fest & Concert'],
    keywords: ['dance', 'choreography', 'performing', 'cultural', 'runway'],
  },
  'Drama & Theater Acting': {
    categories: ['Cultural & Performing Arts'],
    tags: ['Drama & Theater Acting', 'Cultural Fest & Concert'],
    keywords: ['drama', 'theater', 'acting', 'stage', 'play', 'film'],
  },
  'Recitation & Poetry': {
    categories: ['Cultural & Performing Arts'],
    tags: ['Cultural Fest & Concert'],
    keywords: ['poetry', 'slam', 'recitation', 'verse', 'spoken-word', 'literature'],
  },
  'Painting, Sketching & Calligraphy': {
    categories: ['Cultural & Performing Arts'],
    tags: ['Cultural Fest & Concert', 'Photography Exhibition'],
    keywords: ['art', 'gallery', 'exhibition', 'design', 'fashion'],
  },
  'Creative Writing & Blogging': {
    categories: ['Cultural & Performing Arts', 'Workshops & Training'],
    tags: ['Workshop & Training'],
    keywords: ['writing', 'journalism', 'poetry', 'storytelling', 'book'],
  },
  'Content Creation & Video Editing': {
    categories: ['Cultural & Performing Arts', 'Workshops & Training'],
    tags: ['Photography Exhibition'],
    keywords: ['film', 'cinematography', 'video', 'marketing', 'color grading', 'media'],
  },
  'Sports (Cricket & Football)': {
    categories: ['Sports & Athletics'],
    tags: ['Sports Tournament (Cricket/Football/Badminton)'],
    keywords: ['football', 'cricket', 'cup', 'sports', 'tournament', 'turf'],
  },
  'Badminton & Table Tennis': {
    categories: ['Sports & Athletics'],
    tags: ['Sports Tournament (Cricket/Football/Badminton)'],
    keywords: ['badminton', 'table tennis', 'indoor', 'sports'],
  },
  'Chess & Mind Games': {
    categories: ['Sports & Athletics'],
    tags: ['Indoor Games & Chess'],
    keywords: ['chess', 'carrom', 'rapid', 'indoor games', 'swiss'],
  },
  'Travelling & Hiking': {
    categories: ['Cultural & Performing Arts'],
    tags: ['Photography Exhibition'],
    keywords: ['walk', 'heritage', 'old dhaka', 'expedition', 'outdoor'],
  },
  'Volunteering & Social Work': {
    categories: ['Social Welfare & Community'],
    tags: ['Blood Donation & Charity', 'Environmental Awareness'],
    keywords: ['blood', 'donation', 'volunteer', 'warmth', 'blanket', 'charity', 'first-aid', 'community'],
  },
  'Gardening & Environment Action': {
    categories: ['Social Welfare & Community'],
    tags: ['Environmental Awareness'],
    keywords: ['tree', 'plantation', 'green', 'zero-plastic', 'sustainable', 'circular', 'eco'],
  },
  'Tech Gadgets & DIY Tinkering': {
    categories: ['Tech & Engineering', 'Workshops & Training'],
    tags: ['Robotics & IoT', 'Hackathon'],
    keywords: ['robot', 'iot', 'esp32', 'drone', 'hardware', 'diy'],
  },
};

/**
 * Academic Department -> primary categories, tags, and club name keywords.
 */
const DEPARTMENT_RULES: Record<string, SignalRule> = {
  CSE: {
    categories: ['Tech & Engineering', 'Gaming & Esports'],
    tags: ['Programming', 'Hackathon', 'Cybersecurity', 'Web Development', 'AI / Machine Learning'],
    keywords: ['programming', 'computing', 'cyber', 'ctf', 'software', 'hackathon', 'web', 'game'],
  },
  EEE: {
    categories: ['Tech & Engineering', 'Workshops & Training'],
    tags: ['Robotics & IoT'],
    keywords: ['robotics', 'iot', 'esp32', 'hardware', 'drone', 'circuit', 'eee'],
  },
  BBA: {
    categories: ['Business & Entrepreneurship', 'Career & Job Fair'],
    tags: ['Business Case Competition', 'Startup Pitch', 'Career Grooming & Job Fair', 'Leadership & Networking'],
    keywords: ['business', 'startup', 'entrepreneurship', 'marketing', 'case', 'career', 'cv'],
  },
  Economics: {
    categories: ['Business & Entrepreneurship', 'Academic & Research'],
    tags: ['Business Case Competition', 'Startup Pitch', 'Seminar & Conference'],
    keywords: ['economics', 'fintech', 'stock', 'macroeconomic', 'financial', 'dse'],
  },
  Law: {
    categories: ['Law & Moot Court', 'Debate & Public Speaking'],
    tags: ['Moot Court & Mock Trial', 'Human Rights Seminar', 'Model United Nations (MUN)'],
    keywords: ['law', 'moot', 'court', 'legal', 'cyber law', 'human rights', 'debate'],
  },
  Pharmacy: {
    categories: ['Health & Pharmacy', 'Academic & Research'],
    tags: ['Health Camp & Pharma Olympiad'],
    keywords: ['pharma', 'pharmacy', 'gmp', 'antimicrobial', 'medicine', 'health'],
  },
  'Public Health': {
    categories: ['Health & Pharmacy', 'Social Welfare & Community'],
    tags: ['Health Camp & Pharma Olympiad', 'Blood Donation & Charity'],
    keywords: ['health', 'screening', 'bmi', 'blood', 'first-aid', 'cpr', 'community'],
  },
  Textile: {
    categories: ['Academic & Research', 'Workshops & Training', 'Cultural & Performing Arts'],
    tags: ['Environmental Awareness', 'Career Grooming & Job Fair'],
    keywords: ['textile', 'apparel', 'garment', 'fashion', 'runway', 'rmg', 'clo 3d'],
  },
  English: {
    categories: ['Debate & Public Speaking', 'Cultural & Performing Arts', 'Academic & Research'],
    tags: ['Debate Championship', 'Model United Nations (MUN)'],
    keywords: ['english', 'literature', 'journalism', 'poetry', 'book', 'debate', 'writing'],
  },
};

const BIO_STOPWORDS = new Set([
  'about', 'activities', 'activity', 'also', 'always', 'and', 'are', 'bangladesh', 'been',
  'being', 'both', 'but', 'can', 'campus', 'club', 'clubs', 'college', 'current', 'dhaka',
  'doing', 'enjoy', 'even', 'event', 'events', 'for', 'from', 'future', 'good', 'great',
  'have', 'here', 'interested', 'into', 'just', 'like', 'looking', 'love', 'more', 'most',
  'much', 'myself', 'name', 'near', 'next', 'northern', 'nub', 'only', 'other', 'passionate',
  'people', 'really', 'some', 'student', 'students', 'studying', 'such', 'take', 'team',
  'than', 'that', 'the', 'their', 'them', 'then', 'there', 'these', 'they', 'this', 'those',
  'through', 'under', 'university', 'very', 'want', 'what', 'when', 'where', 'which', 'while',
  'with', 'work', 'working', 'would', 'year', 'your',
]);

function extractBioKeywords(bio?: string | null): string[] {
  if (!bio || !bio.trim()) return [];
  const rawTokens = bio
    .toLowerCase()
    .replace(/[^a-z0-9\s/-]/g, ' ')
    .split(/[\s/]+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2 && !BIO_STOPWORDS.has(t));

  // Keep short domain acronyms like 'ai', 'ml', 'ui', 'ux', 'hr', 'pr' and >=3 char words
  const shortAllowed = new Set(['ai', 'ml', 'ui', 'ux', 'hr', 'vr', 'ar', '3d']);
  const filtered = rawTokens.filter((t) => t.length >= 3 || shortAllowed.has(t));
  return Array.from(new Set(filtered)).slice(0, 20);
}

function includesKeyword(haystack: string, keyword: string): boolean {
  const kw = keyword.toLowerCase().trim();
  if (!kw) return false;
  const escaped = kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  // Use word boundaries so e.g. "camp" never matches "campus" and "art" never matches "startup"
  if (kw.length <= 4) {
    return new RegExp(`\\b${escaped}\\b`, 'i').test(haystack);
  }
  return new RegExp(`\\b${escaped}`, 'i').test(haystack);
}

const GENERIC_CATEGORIES = new Set(['Workshops & Training', 'Academic & Research']);
const GENERIC_TAGS = new Set(['Workshop & Training', 'Seminar & Conference', 'Free Entry', 'Certificates Provided', 'Prize Pool & Awards']);

function evaluateRuleMatch(
  rule: SignalRule,
  event: BackendEvent,
  searchableText: string
): number {
  const keywordHits = rule.keywords.filter((kw) => includesKeyword(searchableText, kw)).length;
  let pts = Math.min(keywordHits, 3) * 7;

  if (rule.categories && event.category && rule.categories.includes(event.category)) {
    // Generic format categories like "Workshops & Training" only count when topic keywords also match
    if (!GENERIC_CATEGORIES.has(event.category) || keywordHits > 0) {
      pts += 12;
    }
  }
  if (rule.tags && event.tags) {
    const overlap = event.tags.filter(
      (t) => rule.tags!.includes(t) && (!GENERIC_TAGS.has(t) || keywordHits > 0)
    ).length;
    pts += Math.min(overlap, 2) * 10;
  }
  return pts;
}

function shortLabel(text: string, maxLen = 28): string {
  return text.length > maxLen ? `${text.slice(0, maxLen - 1)}…` : text;
}

/**
 * Analyzes logged-in student profile (hobbies, technical/academic interests, preferred categories/tags,
 * bio, and department) against published events to return personalized recommendations with match scores & reasons.
 */
export function getRecommendedEvents(
  user: User | null | undefined,
  events: BackendEvent[],
  clubs: Club[],
  registeredEventIds: Set<string> = new Set(),
  limit = 12
): RecommendedEventResult[] {
  if (!user) return [];

  const pref = user.preference;
  const hobbies = pref?.hobbies || [];
  const interests = pref?.interests || [];
  const preferredTags = pref?.preferredTags || [];
  const department = (user.department || pref?.department || '').trim();
  const bioKeywords = extractBioKeywords(pref?.bio);

  const hasAnySignal =
    hobbies.length > 0 ||
    interests.length > 0 ||
    preferredTags.length > 0 ||
    department.length > 0 ||
    bioKeywords.length > 0;

  const clubNameMap = new Map(clubs.map((c) => [c.id, c.name]));

  // Only recommend active PUBLISHED events that the student hasn't already registered for
  const candidateEvents = events.filter(
    (evt) => evt.status === 'PUBLISHED' && !registeredEventIds.has(evt.id)
  );

  if (!hasAnySignal) {
    // Graceful cold-start fallback if profile has zero preferences filled in
    return candidateEvents
      .slice()
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .slice(0, Math.min(limit, 6))
      .map((event) => ({
        event,
        score: 10,
        matchPercent: 65,
        reasons: [{ type: 'tag', label: Number(event.registrationFee) === 0 ? 'Free Campus Event' : 'Upcoming Highlight' }],
      }));
  }

  const scored: RecommendedEventResult[] = [];

  for (const event of candidateEvents) {
    const clubName = clubNameMap.get(event.clubId) || event.club?.name || '';
    const searchableText = [
      event.title,
      event.description || '',
      event.category || '',
      (event.tags || []).join(' '),
      clubName,
      event.venue || '',
    ]
      .join(' ')
      .toLowerCase();

    let rawScore = 0;
    const reasons: RecommendationReason[] = [];
    const seenReasonLabels = new Set<string>();

    const pushReason = (type: RecommendationReason['type'], label: string) => {
      if (!seenReasonLabels.has(label)) {
        seenReasonLabels.add(label);
        reasons.push({ type, label });
      }
    };

    // 1. Preferred Event Categories / Tags (highest direct user intent)
    let matchedPrefTagCount = 0;
    for (const pTag of preferredTags) {
      const exactTagMatch = (event.tags || []).some(
        (t) => t.toLowerCase() === pTag.toLowerCase()
      );
      const exactCatMatch =
        event.category && event.category.toLowerCase() === pTag.toLowerCase();
      const semanticWords = pTag
        .toLowerCase()
        .split(/[\s/&()-]+/)
        .filter((w) => w.length >= 3);
      const textMatch =
        !exactTagMatch &&
        !exactCatMatch &&
        semanticWords.some((w) => includesKeyword(searchableText, w));

      if (exactTagMatch || exactCatMatch) {
        rawScore += 30;
        matchedPrefTagCount += 1;
        pushReason('tag', `Preferred: ${shortLabel(pTag, 24)}`);
      } else if (textMatch) {
        rawScore += 14;
        matchedPrefTagCount += 1;
        pushReason('tag', `Topic: ${shortLabel(pTag, 24)}`);
      }
    }
    if (matchedPrefTagCount > 2) {
      rawScore += 6;
    }

    // 2. Technical & Academic Interests
    for (const interest of interests) {
      const rule = INTEREST_RULES[interest];
      let pts = 0;
      if (rule) {
        pts = evaluateRuleMatch(rule, event, searchableText);
      } else {
        const tokens = interest
          .toLowerCase()
          .split(/[\s/&,-]+/)
          .filter((w) => w.length >= 3);
        const hits = tokens.filter((w) => includesKeyword(searchableText, w)).length;
        pts = Math.min(hits, 3) * 8;
      }

      if (pts >= 10) {
        rawScore += Math.min(pts, 28);
        pushReason('interest', `Interest: ${shortLabel(interest, 24)}`);
      }
    }

    // 3. Hobbies
    for (const hobby of hobbies) {
      const rule = HOBBY_RULES[hobby];
      let pts = 0;
      if (rule) {
        pts = evaluateRuleMatch(rule, event, searchableText);
      } else {
        const tokens = hobby
          .toLowerCase()
          .split(/[\s/&(),-]+/)
          .filter((w) => w.length >= 3);
        const hits = tokens.filter((w) => includesKeyword(searchableText, w)).length;
        pts = Math.min(hits, 3) * 8;
      }

      if (pts >= 10) {
        rawScore += Math.min(pts, 24);
        pushReason('hobby', `Hobby: ${shortLabel(hobby, 22)}`);
      }
    }

    // 4. Department Alignment
    if (department) {
      const deptKey = Object.keys(DEPARTMENT_RULES).find(
        (k) => k.toLowerCase() === department.toLowerCase()
      );
      if (deptKey) {
        const pts = evaluateRuleMatch(DEPARTMENT_RULES[deptKey], event, searchableText);
        if (pts >= 10) {
          rawScore += Math.min(pts, 20);
          pushReason('department', `Dept: ${deptKey}`);
        }
      } else if (includesKeyword(searchableText, department)) {
        rawScore += 14;
        pushReason('department', `Dept: ${department}`);
      }
    }

    // 5. Bio Keyword Analysis
    const matchedBioHits: string[] = [];
    for (const kw of bioKeywords) {
      if (includesKeyword(searchableText, kw)) {
        matchedBioHits.push(kw);
      }
    }
    if (matchedBioHits.length > 0) {
      rawScore += Math.min(matchedBioHits.length, 3) * 10;
      pushReason('bio', `Bio: "${matchedBioHits.slice(0, 2).join(', ')}"`);
    }

    // Keep events with meaningful relevance (>= 14 points so weak 1-keyword coincidences don't pollute)
    if (rawScore >= 14 && reasons.length > 0) {
      scored.push({
        event,
        score: rawScore,
        matchPercent: 0, // normalized below
        reasons: reasons.slice(0, 3),
      });
    }
  }

  // Sort by highest score, then earlier upcoming date
  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return new Date(a.event.date).getTime() - new Date(b.event.date).getTime();
  });

  const top = scored.slice(0, limit);
  if (top.length === 0) return [];

  const maxScore = Math.max(top[0].score, 45);
  return top.map((item) => {
    // Normalize cleanly to a human-intuitive 62% - 99% range
    const ratio = item.score / maxScore;
    const matchPercent = Math.min(99, Math.max(62, Math.round(62 + ratio * 36)));
    return {
      ...item,
      matchPercent,
    };
  });
}
