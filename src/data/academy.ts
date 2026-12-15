export interface DailyScheduleBlock {
  step: string;
  time: string;
  title: string;
  subtitle: string;
  description: string;
  highlights: string[];
}

export interface LifeSkillItem {
  index: string;
  title: string;
  kicker: string;
  description: string;
}

export interface TrainingSessionItem {
  title: string;
  tagline: string;
  price: string;
  duration: string;
  status: "AVAILABLE" | "BY INQUIRY";
  description: string;
}

export const ACADEMY_CONTACT = {
  facility: "THE MAGIC LAB",
  addressLine1: "9106 Pulsar Ct, Ste E & F",
  addressLine2: "Corona, CA 92883",
  fullAddress: "9106 Pulsar Ct, Ste E & F, Corona, CA 92883",
  mapsUrl:
    "https://www.google.com/maps/search/?api=1&query=9106+Pulsar+Ct+Suite+F+Corona+CA+92883",
  email: "info@magicboyzacademy.com",
  phoneDisplay: "(562) 832-1291",
  phoneHref: "tel:+15628321291",
  schoolYear: "2026–2027 SCHOOL YEAR",
};

export const DAILY_SCHEDULE_BLOCKS: DailyScheduleBlock[] = [
  {
    step: "01",
    time: "8:45 – 9:00 AM",
    title: "MORNING LAUNCH",
    subtitle: "MINDSET · ACCOUNTABILITY · BROTHERHOOD",
    description:
      "Every morning starts with intention. Student-athletes check in, set daily academic and athletic targets, and lock in as a group before stepping into the classroom.",
    highlights: ["Daily goal-setting", "Team huddle & check-in", "Lead By Example standards"],
  },
  {
    step: "02",
    time: "9:00 – 11:00 AM",
    title: "EPIC ACADEMICS",
    subtitle: "HIGH-EFFICIENCY · FOCUSED CURRICULUM",
    description:
      "Instead of spending 6+ hours in a traditional classroom, our student-athletes complete their academics efficiently in a focused two-hour block with structured accountability and guidance.",
    highlights: ["2-hour focused academic block", "Progress tracking", "College-prep discipline"],
  },
  {
    step: "03",
    time: "11:00 AM – 2:30 PM",
    title: "SPORTS TRAINING & LIFE SKILLS",
    subtitle: "HARDWOOD · PERFORMANCE · BEYOND THE COURT",
    description:
      "Athletes transition directly to the court at The Magic Lab for high-level skill development, strength training, competitive workouts, and real-world life-skills sessions every single day.",
    highlights: [
      "Pro-level skill & shooting reps",
      "Strength & athletic conditioning",
      "Beyond The Court workshops",
    ],
  },
];

export const BEYOND_THE_COURT_SKILLS: LifeSkillItem[] = [
  {
    index: "01",
    title: "BUILDING AN AUDIENCE",
    kicker: "BRAND & MEDIA LITERACY",
    description:
      "Teaching young athletes how to carry themselves online and off — building an authentic personal brand, understanding digital presence, and representing their family and program with pride.",
  },
  {
    index: "02",
    title: "PUBLIC SPEAKING",
    kicker: "VOICE & LEADERSHIP",
    description:
      "From post-game interviews to commanding a room, athletes practice clear, poised communication that translates directly to college recruitment, leadership roles, and life.",
  },
  {
    index: "03",
    title: "FINANCIAL LITERACY",
    kicker: "WEALTH & NIL READINESS",
    description:
      "Practical money fundamentals — budgeting, saving, contracts, and long-term thinking — equipping student-athletes with financial intelligence before they ever sign a scholarship or NIL deal.",
  },
  {
    index: "04",
    title: "SPORTS PSYCHOLOGY",
    kicker: "MENTAL TOUGHNESS & RESILIENCE",
    description:
      "Developing composure under pressure, self-belief, focus routines, and the resilience to bounce back from adversity on the hardwood and in everyday life.",
  },
];

export const CAMP_HOURS = [
  { days: "MON – WED", hours: "9:00 AM – 2:30 PM" },
  { days: "THURSDAY", hours: "9:00 AM – 12:30 PM" },
  { days: "FRIDAY", hours: "NO CAMP" },
];

export const TRAINING_SESSIONS: TrainingSessionItem[] = [
  {
    title: "BASKETBALL SKILLS CLINIC",
    tagline: "Master the Fundamentals for High School Success",
    price: "$50",
    duration: "SESSION",
    status: "BY INQUIRY",
    description:
      "Improve basketball fundamentals with focused drills and hands-on coaching. Ideal for athletes sharpening dribbling, shooting, passing, and game intelligence for high school play.",
  },
  {
    title: "ADVANCED TRAINING SESSION",
    tagline: "Elevate Your Game to the Next Level",
    price: "$70",
    duration: "SESSION",
    status: "BY INQUIRY",
    description:
      "Designed for dedicated players ready to refine complex techniques and competitive strategies with personalized feedback — preparing athletes for high school and AAU circuits.",
  },
  {
    title: "PRIVATE COACHING",
    tagline: "Peak Performance Meets Personal Development",
    price: "$100",
    duration: "2 HOURS",
    status: "AVAILABLE",
    description:
      "One-on-one training with our coaching staff tailored to individual needs — optimizing player strengths, sharpening mechanics, and building confidence on and off the court.",
  },
];

export const GRADE_OPTIONS = [
  "4th Grade",
  "5th Grade",
  "6th Grade",
  "7th Grade",
  "8th Grade",
  "9th Grade (Freshman)",
  "10th Grade (Sophomore)",
  "11th Grade (Junior)",
  "12th Grade (Senior)",
];

export const SHIRT_SIZES = [
  "Youth S",
  "Youth M",
  "Youth L",
  "Adult S",
  "Adult M",
  "Adult L",
  "Adult XL",
  "Adult XXL",
];

export interface CollegeVisitLogo {
  name: string;
  conference: string;
  logo: string;
}

export interface AcademyReelItem {
  id: string;
  title: string;
  tag: string;
  subtitle: string;
  category: "lab" | "visit";
  src: string;
  poster: string;
}

export type LabPhotoCategory =
  | "ALL"
  | "ACADEMICS"
  | "PERFORMANCE"
  | "COURT"
  | "RECOVERY"
  | "CULTURE";

export interface AcademyGalleryPhoto {
  id: string;
  src: string;
  title: string;
  caption: string;
  category: Exclude<LabPhotoCategory, "ALL">;
  orientation: "landscape" | "portrait";
  featured?: boolean;
}

export const COLLEGE_VISIT_LOGOS: CollegeVisitLogo[] = [
  { name: "Arizona", conference: "Big 12", logo: "/academy/logos/arizona.webp" },
  { name: "Baylor", conference: "Big 12", logo: "/academy/logos/baylor.png" },
  { name: "Houston", conference: "Big 12", logo: "/academy/logos/houston.webp" },
  { name: "Nevada", conference: "Mountain West", logo: "/academy/logos/nevada.png" },
  { name: "New Mexico", conference: "Mountain West", logo: "/academy/logos/new-mexico.png" },
  { name: "San Diego State", conference: "Mountain West", logo: "/academy/logos/sdsu.png" },
  { name: "UNLV", conference: "Mountain West", logo: "/academy/logos/unlv.png" },
];

export const COLLEGE_VISIT_PHOTOS = [
  {
    src: "/academy/photos/visit-baylor.jpg",
    title: "Baylor University Visit",
    caption: "On-campus exposure & Division I basketball culture.",
  },
  {
    src: "/academy/photos/visit-2.jpg",
    title: "Campus & Facility Tour",
    caption: "Experiencing championship-level college environments firsthand.",
  },
  {
    src: "/academy/photos/visit-3.jpg",
    title: "Next-Level Mentorship",
    caption: "Connecting student-athletes directly with collegiate programs.",
  },
  {
    src: "/academy/photos/visit-4.jpg",
    title: "Vision For The Next Step",
    caption: "Seeing the D1 standard up close fuels daily work in the lab.",
  },
];

export const ACADEMY_REELS: AcademyReelItem[] = [
  {
    id: "coach-wilder",
    title: "COACH WILDER",
    tag: "LEADERSHIP",
    subtitle: "The Magic Boyz Academy standard & daily culture.",
    category: "lab",
    src: "/academy/reels/coach-wilder.mp4",
    poster: "/academy/reels/coach-wilder.jpg",
  },
  {
    id: "interviews",
    title: "ATHLETE INTERVIEWS",
    tag: "IN THEIR WORDS",
    subtitle: "Student-athletes on balancing academics, training & brotherhood.",
    category: "lab",
    src: "/academy/reels/interviews.mp4",
    poster: "/academy/reels/interviews.jpg",
  },
  {
    id: "day1",
    title: "DAY 1 AT THE LAB",
    tag: "BEHIND THE SCENES",
    subtitle: "Inside opening day — classroom, gear drop & first reps.",
    category: "lab",
    src: "/academy/reels/day1.mp4",
    poster: "/academy/reels/day1.jpg",
  },
  {
    id: "bwill",
    title: "B WILL PERFORMANCE",
    tag: "SPORTS PERFORMANCE",
    subtitle: "Strength, explosiveness & vertical testing with trainer B Will.",
    category: "lab",
    src: "/academy/reels/bwill.mp4",
    poster: "/academy/reels/bwill.jpg",
  },
  {
    id: "baylor",
    title: "BAYLOR VISIT",
    tag: "BIG 12 · WACO, TX",
    subtitle: "Inside Baylor Men's Basketball & championship facilities.",
    category: "visit",
    src: "/academy/reels/baylor.mp4",
    poster: "/academy/reels/baylor.jpg",
  },
  {
    id: "arizona",
    title: "ARIZONA VISIT",
    tag: "BIG 12 · TUCSON, AZ",
    subtitle: "Experiencing McKale Center & Wildcat hoops culture.",
    category: "visit",
    src: "/academy/reels/arizona.mp4",
    poster: "/academy/reels/arizona.jpg",
  },
  {
    id: "houston",
    title: "HOUSTON VISIT",
    tag: "BIG 12 · HOUSTON, TX",
    subtitle: "Up close with one of college basketball's toughest cultures.",
    category: "visit",
    src: "/academy/reels/houston.mp4",
    poster: "/academy/reels/houston.jpg",
  },
  {
    id: "nevada",
    title: "NEVADA VISIT",
    tag: "MOUNTAIN WEST · RENO, NV",
    subtitle: "On campus with Wolf Pack Basketball.",
    category: "visit",
    src: "/academy/reels/nevada.mp4",
    poster: "/academy/reels/nevada.jpg",
  },
];

export const MAGIC_LAB_GALLERY: AcademyGalleryPhoto[] = [
  {
    id: "group-1",
    src: "/academy/photos/group-1.jpg",
    title: "THE 2026–2027 BROTHERHOOD",
    caption: "Student-athletes locked in together at The Magic Lab in Corona.",
    category: "CULTURE",
    orientation: "landscape",
    featured: true,
  },
  {
    id: "bwill-1",
    src: "/academy/photos/bwill-1.jpg",
    title: "B WILL PERFORMANCE LAB",
    caption: "Dedicated sports performance training built for basketball athletes.",
    category: "PERFORMANCE",
    orientation: "portrait",
  },
  {
    id: "classroom-1",
    src: "/academy/photos/classroom-1.jpg",
    title: "MORNING ACADEMICS",
    caption: "Focused two-hour academic block with structure and accountability.",
    category: "ACADEMICS",
    orientation: "landscape",
  },
  {
    id: "court-1",
    src: "/academy/photos/court-1.jpg",
    title: "FULL COURT COMPETITIVE RUNS",
    caption: "High-tempo 5-on-5 reads, spacing, and live decision making.",
    category: "COURT",
    orientation: "portrait",
  },
  {
    id: "vert-1",
    src: "/academy/photos/vert-1.jpg",
    title: "VERTICAL & ATHLETIC TESTING",
    caption: "Measurable combine benchmarks tracked across the school year.",
    category: "PERFORMANCE",
    orientation: "portrait",
  },
  {
    id: "group-2",
    src: "/academy/photos/group-2.jpg",
    title: "DAY ONE ENERGY",
    caption: "Media day, gear drop, and setting the tone for the season.",
    category: "CULTURE",
    orientation: "landscape",
  },
  {
    id: "defense-1",
    src: "/academy/photos/defense-1.jpg",
    title: "DEFENSIVE IDENTITY",
    caption: "Footwork, closeouts, and communication on every possession.",
    category: "COURT",
    orientation: "portrait",
  },
  {
    id: "yoga-1",
    src: "/academy/photos/yoga-1.jpg",
    title: "RECOVERY YOGA DAY",
    caption: "Mobility, breathwork, and body longevity built into the schedule.",
    category: "RECOVERY",
    orientation: "portrait",
  },
  {
    id: "classroom-2",
    src: "/academy/photos/classroom-2.jpg",
    title: "SMALL-GROUP MENTORSHIP",
    caption: "Hands-on academic support before athletes ever touch the hardwood.",
    category: "ACADEMICS",
    orientation: "landscape",
  },
  {
    id: "bwill-2",
    src: "/academy/photos/bwill-2.jpg",
    title: "SPEED & EXPLOSIVENESS",
    caption: "Progressive strength and movement mechanics with B Will.",
    category: "PERFORMANCE",
    orientation: "portrait",
  },
  {
    id: "court-2",
    src: "/academy/photos/court-2.jpg",
    title: "GAME-SPEED REPS",
    caption: "Translating individual skill work straight into live play.",
    category: "COURT",
    orientation: "portrait",
  },
  {
    id: "yoga-2",
    src: "/academy/photos/yoga-2.jpg",
    title: "MINDFULNESS & MOBILITY",
    caption: "Taking care of the body and mind off the court.",
    category: "RECOVERY",
    orientation: "portrait",
  },
];
