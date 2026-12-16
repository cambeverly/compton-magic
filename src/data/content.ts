export interface VideoItem {
  id: string;
  title: string;
  subtitle: string;
  category: "documentary" | "highlight" | "podcast" | "community" | "tournament";
  year?: string;
}

export interface HistoryChapter {
  index: string;
  era: string;
  eraOngoing?: boolean;
  title: string;
  kicker: string;
  summary: string;
  details: string[];
  statLabel: string;
  statValue: string;
  image: string;
  secondaryImage?: string;
  video?: VideoItem;
}

export interface AlumniSpotlight {
  name: string;
  team: string;
  level: "NBA" | "PRO" | "NCAA D1";
  note: string;
  image: string;
}

export interface NbaAlumniSpotlight {
  slug: string;
  name: string;
  team: string;
  draftBadge: string;
  draftPick?: string;
  draftYear?: string;
  college: string;
  accolade: string;
  note: string;
  image?: string;
  isDrafted: boolean;
  tier?: "DRAFTED" | "NBA";
  isWideImage?: boolean;
  video?: VideoItem;
}

export interface RosterPlayer {
  number: string;
  name: string;
  image?: string;
  highlight?: string;
}

export const PROGRAM_STATS = [
  { value: 33, suffix: "+", label: "YEARS ACTIVE", sub: "ESTABLISHED 1993" },
  { value: 70, suffix: "+", label: "PRO ATHLETES", sub: "NBA · G LEAGUE · NFL · INTL" },
  { value: 300, suffix: "+", label: "DIVISION I PLAYERS", sub: "NCAA SCHOLARSHIP PIPELINE" },
  { value: 500, suffix: "+", label: "COLLEGE ATHLETES", sub: "BROTHERHOOD WORLDWIDE" },
];

export const VOLLEYBALL_URL =
  process.env.NEXT_PUBLIC_VOLLEYBALL_URL || "https://magic-volleyball.bev-media-group.workers.dev/";

export const NAV_ITEMS = [
  { label: "HOME", href: "/" },
  { label: "HISTORY", href: "/history" },
  { label: "ACADEMY", href: "/academy" },
  { label: "ALUMNI", href: "/alumni" },
  { label: "TEAMS", href: "/teams" },
  { label: "COMMUNITY", href: "/community" },
  { label: "MEDIA", href: "/media" },
  { label: "PARTNERS", href: "/partners" },
  { label: "CONTACT", href: "/contact" },
];

export const HISTORY_CHAPTERS: HistoryChapter[] = [
  {
    index: "01",
    era: "1993",
    title: "THE FOUNDATION",
    kicker: "COMPTON, CALIFORNIA · EST. 1993",
    summary:
      "Born on the courts of Compton in 1993, Compton Magic set out with a singular conviction: build the premier grassroots basketball brotherhood in America and lead by example on and off the floor.",
    details: [
      "Founded by CEO Etop Udo-Ema alongside co-founder Rod Palmer to open collegiate and professional doors for Southern California's hungriest talent.",
      "Early Compton High standouts including Jeff Trepagnier, Tito Maddox, David Hamilton, and Ellis Myles established the fearless identity that still defines the crest.",
      "Built as a 501(c) nonprofit family — equal parts competition, mentorship, and accountability.",
    ],
    statLabel: "FOUNDED IN COMPTON",
    statValue: "1993",
    image: "/images/banners/history-hero.jpg",
    secondaryImage: "/images/banners/history-collage.jpg",
    video: {
      id: "O6QysQ2gGOQ",
      title: "THE MAGIC WAY",
      subtitle: "Behind the Scenes with Compton Magic",
      category: "documentary",
    },
  },
  {
    index: "02",
    era: "2002",
    title: "STRIPES EARNED",
    kicker: "20+ YEARS WITH ADIDAS BASKETBALL",
    summary:
      "In 2002, Compton Magic signed its first landmark contract with adidas — launching a two-decade partnership that elevated the program onto the global grassroots stage.",
    details: [
      "Over 20 consecutive years as a flagship pillar of the adidas Basketball grassroots family.",
      "Featured in the Fear of God Athletics Ash Silver campaign alongside co-founder Etop Udo-Ema and coach Justin Williams, filmed at The Magic Lab.",
      "Turned the black-and-gold crest into an unmistakable standard at every national live period.",
    ],
    statLabel: "ADIDAS PARTNERSHIP",
    statValue: "20+ YRS",
    image: "/images/banners/adidas-hbe.jpg",
    secondaryImage: "/images/textures/backboard.jpg",
    video: {
      id: "SfJUl8xmy80",
      title: "STRIPES EARNED HERE",
      subtitle: "Official Compton Magic Documentary Series",
      category: "documentary",
    },
  },
  {
    index: "03",
    era: "2018",
    title: "NATIONAL CHAMPIONS",
    kicker: "CHAMPIONSHIP ERAS · CLASSIC MATCHUPS",
    summary:
      "From packed gyms in Las Vegas to double-overtime thrillers watched by millions online, Compton Magic cemented itself as the gold standard of AAU basketball.",
    details: [
      "Iconic clashes against Team Takeover (adidas Champs vs. Nike EYBL Champs) and the viral Double OT rematch against Big Ballers.",
      "Annual Memorial Day Tournament and BattleZONE showcases drawing the nation's top high school talent and college coaches.",
      "Consistent national titles built on defensive grit, unselfishness, and big-stage poise.",
    ],
    statLabel: "DIVISION I ALUMNI",
    statValue: "300+",
    image: "/images/banners/adidas-vs-nike.png",
    secondaryImage: "/images/banners/stage-champs.jpg",
    video: {
      id: "D_iORL0vTzk",
      title: "COMPTON MAGIC VS TEAM TAKEOVER",
      subtitle: "adidas Champs vs. Nike EYBL Champs",
      category: "highlight",
    },
  },
  {
    index: "04",
    era: "2020",
    eraOngoing: true,
    title: "BEYOND BASKETBALL",
    kicker: "THE MAGIC BUBBLE · CREATE-A-LEGACY",
    summary:
      "When the world paused in 2020, Compton Magic stepped forward — uniting elite hoops with social justice dialogue, voter registration, and youth empowerment.",
    details: [
      "The Magic Bubble brought players, community leaders, and law enforcement alumni together for honest conversation, Peace & Justice jerseys, and high-level showcases.",
      "Create-A-Legacy partnered with the San Bernardino School District to deliver free youth camps blending basketball fundamentals, STEAM education, and anti-bullying mentorship.",
      "Living out the words etched around the crest: Equality · Peace · Change · Justice.",
    ],
    statLabel: "COMMUNITY IMPACT",
    statValue: "501(c)",
    image: "/images/community/bubble-1.jpg",
    secondaryImage: "/images/community/cal-1.jpg",
    video: {
      id: "S72p72VqYfo",
      title: "CREATE-A-LEGACY",
      subtitle: "Community School Donation & Camp",
      category: "community",
    },
  },
  {
    index: "05",
    era: "2021–26'",
    title: "THE MODERN PIPELINE",
    kicker: "9 PLAYERS DRAFTED IN 6 YEARS",
    summary:
      "From lottery picks transforming NBA franchises to the 2026 wave of McDonald's All-Americans, the Magic pipeline has never been stronger.",
    details: [
      "Evan Mobley selected #3 overall by the Cleveland Cavaliers (2021 NBA Draft) alongside Onyeka Okongwu (Atlanta Hawks), Dalen Terry, Johnny Juzang, Isaiah Mobley, and more.",
      "9 Compton Magic alumni drafted over a 6-year span — with 70+ total pros across the NBA, G League, international leagues, and the NFL.",
      "2026 McDonald's All-Americans Bruce Branch III & Cameron Williams carrying the torch into the next decade, backed by the launch of Magic Boyz Academy at The Magic Lab.",
    ],
    statLabel: "DRAFTED IN 6 YEARS",
    statValue: "9 PROS",
    image: "/images/banners/mcdaag-2026.jpg",
    secondaryImage: "/images/banners/mobley-draft.jpg",
    video: {
      id: "OgA2dK8K36g",
      title: "BIG O · NBA DRAFT STORY",
      subtitle: "All Magic Podcast Feature",
      category: "podcast",
    },
  },
];

export const LEADERSHIP = [
  {
    name: "ETOP UDO-EMA",
    role: "CO-FOUNDER & CEO",
    bio: "Architect of the Compton Magic movement since 1993. Over three decades of mentoring student-athletes, building national partnerships, and guiding hundreds of young men to college scholarships and pro careers.",
    image: "/images/leadership/etop.jpg",
  },
  {
    name: "ROD PALMER",
    role: "CO-FOUNDER · UCLA ASSISTANT COACH",
    bio: "Co-founder and foundational coaching voice of Compton Magic. Brings championship collegiate pedigree and unwavering commitment to player development and character.",
    image: "/images/leadership/rod-palmer.jpg",
  },
];

export const COLLEGE_COACHES = [
  { name: "Rod Palmer", role: "Assistant Coach", org: "UCLA" },
  { name: "Eric Mobley", role: "Assistant Coach", org: "USC" },
  { name: "Tony Bland", role: "Assistant Coach", org: "Washington" },
  { name: "Anthony Coleman", role: "Assistant Coach", org: "Colorado" },
  { name: "AJ Diggs", role: "Director of Player Development", org: "NCAA Division I" },
  { name: "Justin Williams", role: "Head Coach & Director", org: "Compton Magic / Magic Lab" },
  { name: "Jay Morris", role: "Assistant Coach", org: "NCAA Division I" },
];

export const NBA_DRAFTED_SPOTLIGHTS: NbaAlumniSpotlight[] = [
  {
    slug: "evan-mobley",
    name: "EVAN MOBLEY",
    team: "CLEVELAND CAVALIERS",
    draftBadge: "1ST ROUND · #3 OVERALL · 2021",
    draftPick: "#3",
    draftYear: "2021",
    college: "USC",
    accolade: "NBA DEFENSIVE PLAYER OF THE YEAR · ALL-STAR",
    note: "Selected #3 overall in the 2021 NBA Draft by the Cleveland Cavaliers — famously revealing his custom Compton Magic suit lining on draft night.",
    image: "/images/alumni/draft/evan-mobley.jpg",
    isDrafted: true,
    tier: "DRAFTED",
  },
  {
    slug: "onyeka-okongwu",
    name: "ONYEKA OKONGWU",
    team: "ATLANTA HAWKS",
    draftBadge: "1ST ROUND · #6 OVERALL · 2020",
    draftPick: "#6",
    draftYear: "2020",
    college: "USC",
    accolade: "NBA LOTTERY PICK · EASTERN CONF. FINALS",
    note: "Lottery selection #6 overall in the 2020 NBA Draft by the Atlanta Hawks — anchoring the paint from Chino Hills and USC to the NBA.",
    image: "/images/alumni/draft/onyeka-okongwu.jpg",
    isDrafted: true,
    tier: "DRAFTED",
    video: {
      id: "OgA2dK8K36g",
      title: "BIG O · 2020 NBA DRAFT SPECIAL",
      subtitle: "All Magic Podcast · Onyeka Okongwu Feature",
      category: "documentary",
      year: "2020",
    },
  },
  {
    slug: "dalen-terry",
    name: "DALEN TERRY",
    team: "CHICAGO BULLS · OKC THUNDER",
    draftBadge: "1ST ROUND · #18 OVERALL · 2022",
    draftPick: "#18",
    draftYear: "2022",
    college: "ARIZONA",
    accolade: "FIRST-ROUND PICK · PAC-12 ALL-DEFENSIVE",
    note: "First-round #18 overall pick in the 2022 NBA Draft by the Chicago Bulls — bringing relentless length, energy, and two-way versatility to the NBA.",
    image: "/images/alumni/draft/dalen-terry.jpg",
    isDrafted: true,
    tier: "DRAFTED",
  },
  {
    slug: "koa-peat",
    name: "KOA PEAT",
    team: "PHOENIX SUNS",
    draftBadge: "1ST ROUND · #30 OVERALL · 2026",
    draftPick: "#30",
    draftYear: "2026",
    college: "ARIZONA",
    accolade: "FIRST-ROUND PICK · 3× USA GOLD MEDALIST",
    note: "Three-time USA Basketball gold medalist and Arizona standout selected #30 overall in the 2026 NBA Draft by the Phoenix Suns.",
    image: "/images/alumni/hall/koa-peat.jpg",
    isDrafted: true,
    tier: "DRAFTED",
  },
  {
    slug: "tj-leaf",
    name: "TJ LEAF",
    team: "INDIANA PACERS · TRAIL BLAZERS",
    draftBadge: "1ST ROUND · #18 OVERALL · 2017",
    draftPick: "#18",
    draftYear: "2017",
    college: "UCLA",
    accolade: "FIRST-ROUND PICK · ALL-PAC-12 FIRST TEAM",
    note: "Selected #18 overall in the 2017 NBA Draft by the Indiana Pacers after an All-Pac-12 freshman season at UCLA, playing four NBA seasons.",
    image: "/images/alumni/draft/tj-leaf.jpg",
    isDrafted: true,
    tier: "DRAFTED",
  },
  {
    slug: "jordan-bell",
    name: "JORDAN BELL",
    team: "GOLDEN STATE WARRIORS",
    draftBadge: "2ND ROUND · #38 OVERALL · 2017",
    draftPick: "#38",
    draftYear: "2017",
    college: "OREGON",
    accolade: "2018 NBA CHAMPION · PAC-12 DPOY",
    note: "Drafted #38 overall in 2017 and won an NBA Championship with the Golden State Warriors after anchoring Oregon's Final Four run.",
    image: "/images/alumni/hall/jordan-bell.jpg",
    isDrafted: true,
    tier: "DRAFTED",
  },
  {
    slug: "isaiah-mobley",
    name: "ISAIAH MOBLEY",
    team: "CLEVELAND CAVALIERS · 76ERS",
    draftBadge: "2ND ROUND · #49 OVERALL · 2022",
    draftPick: "#49",
    draftYear: "2022",
    college: "USC",
    accolade: "NBA FORWARD · ALL-PAC-12 1ST TEAM",
    note: "Selected #49 overall by the Cleveland Cavaliers in 2022 — suiting up in the NBA for both Cleveland and Philadelphia alongside the Magic brotherhood.",
    image: "/images/alumni/isaiah-mobley.jpg",
    isDrafted: true,
    tier: "DRAFTED",
  },
  {
    slug: "jaylen-clark",
    name: "JAYLEN CLARK",
    team: "MINNESOTA TIMBERWOLVES",
    draftBadge: "2ND ROUND · #53 OVERALL · 2023",
    draftPick: "#53",
    draftYear: "2023",
    college: "UCLA",
    accolade: "NAISMITH DEFENSIVE POY · NBA WING",
    note: "Naismith National Defensive Player of the Year at UCLA selected #53 overall, carving out an NBA rotation role with the Timberwolves.",
    image: "/images/alumni/hall/jaylen-clark.jpg",
    isDrafted: true,
    tier: "DRAFTED",
  },
  {
    slug: "arron-afflalo",
    name: "ARRON AFFLALO",
    team: "PISTONS · NUGGETS · MAGIC · KNICKS",
    draftBadge: "1ST ROUND · #27 OVERALL · 2007",
    draftPick: "#27",
    draftYear: "2007",
    college: "UCLA",
    accolade: "11-YEAR NBA VETERAN · PAC-10 POY",
    note: "First-round pick out of Compton Centennial and UCLA who carved out an 11-year NBA career defined by two-way discipline and leadership.",
    isDrafted: true,
    tier: "DRAFTED",
  },
  {
    slug: "allen-crabbe",
    name: "ALLEN CRABBE",
    team: "TRAIL BLAZERS · NETS · HAWKS",
    draftBadge: "2ND ROUND · #31 OVERALL · 2013",
    draftPick: "#31",
    draftYear: "2013",
    college: "CAL",
    accolade: "7-YEAR NBA VETERAN · PAC-12 POY",
    note: "Selected #31 overall in the 2013 NBA Draft after winning Pac-12 Player of the Year at Cal, spending seven NBA seasons as a sharp shooter.",
    isDrafted: true,
    tier: "DRAFTED",
  },
  {
    slug: "ike-anigbogu",
    name: "IKE ANIGBOGU",
    team: "INDIANA PACERS",
    draftBadge: "2ND ROUND · #47 OVERALL · 2017",
    draftPick: "#47",
    draftYear: "2017",
    college: "UCLA",
    accolade: "NBA CENTER · UCLA RIM PROTECTOR",
    note: "Physical interior anchor out of Centennial and UCLA selected #47 overall by the Indiana Pacers in the 2017 NBA Draft.",
    isDrafted: true,
    tier: "DRAFTED",
  },
  {
    slug: "jeff-trepagnier",
    name: "JEFF TREPAGNIER",
    team: "CAVALIERS · NUGGETS",
    draftBadge: "2ND ROUND · #36 OVERALL · 2001",
    draftPick: "#36",
    draftYear: "2001",
    college: "USC",
    accolade: "COMPTON MAGIC PIONEER · NBA ALUMNI",
    note: "Foundational Compton Magic pioneer drafted #36 overall by Cleveland in 2001, opening the program's NBA pipeline from Compton High and USC.",
    isDrafted: true,
    tier: "DRAFTED",
  },
  {
    slug: "tito-maddox",
    name: "TITO MADDOX",
    team: "HOUSTON ROCKETS",
    draftBadge: "2ND ROUND · #38 OVERALL · 2002",
    draftPick: "#38",
    draftYear: "2002",
    college: "FRESNO STATE",
    accolade: "COMPTON MAGIC PIONEER · NBA ALUMNI",
    note: "Early Compton Magic standout selected #38 overall by the Houston Rockets in the 2002 NBA Draft after starring at Compton High and Fresno State.",
    isDrafted: true,
    tier: "DRAFTED",
  },
  {
    slug: "bobby-brown",
    name: "BOBBY BROWN",
    team: "KINGS · CLIPPERS · ROCKETS",
    draftBadge: "NBA ALUMNI · 2008–2018",
    draftYear: "2008",
    college: "CSU FULLERTON",
    accolade: "NBA VETERAN · EUROLEAGUE TOP SCORER",
    note: "Dynamic scoring guard who suited up for five NBA franchises — including the Kings, Clippers, and Rockets — plus a storied pro career.",
    isDrafted: false,
    tier: "NBA",
  },
  {
    slug: "bryce-dejean-jones",
    name: "BRYCE DEJEAN-JONES",
    team: "NEW ORLEANS PELICANS",
    draftBadge: "NBA ALUMNI · 2015–2016",
    draftYear: "2016",
    college: "USC · IOWA STATE",
    accolade: "NBA GUARD · PELICANS STARTER",
    note: "Fearless Los Angeles scoring guard from Compton Magic who starred at USC and Iowa State before earning 11 NBA starts with New Orleans.",
    isDrafted: false,
    tier: "NBA",
  },
  {
    slug: "norvel-pelle",
    name: "NORVEL PELLE",
    team: "76ERS · NETS · KNICKS · JAZZ",
    draftBadge: "NBA ALUMNI · 2019–2022",
    draftYear: "2019",
    college: "COMPTON MAGIC",
    accolade: "NBA RIM PROTECTOR · 5 NBA FRANCHISES",
    note: "High-flying shot blocker who battled into the NBA and patrolled the paint for Philadelphia, Brooklyn, Sacramento, New York, and Utah.",
    image: "/images/alumni/hall/norvel-pelle.jpg",
    isDrafted: false,
    tier: "NBA",
  },
  {
    slug: "gabe-york",
    name: "GABE YORK",
    team: "PACERS · ORLANDO MAGIC",
    draftBadge: "NBA ALUMNI · 2021–2023",
    draftYear: "2022",
    college: "ARIZONA",
    accolade: "NBA GUARD · G LEAGUE ALL-STAR",
    note: "Relentless scorer out of Arizona who earned NBA call-ups with Orlando and played across two NBA seasons with the Indiana Pacers.",
    image: "/images/alumni/hall/gabe-york.jpg",
    isDrafted: false,
    tier: "NBA",
  },
  {
    slug: "timmy-allen",
    name: "TIMMY ALLEN",
    team: "MEMPHIS GRIZZLIES",
    draftBadge: "NBA ALUMNI · 2024",
    draftYear: "2024",
    college: "TEXAS · UTAH",
    accolade: "NBA FORWARD · ALL-BIG 12 HONORS",
    note: "Versatile two-way wing who starred at Utah and Texas before earning his NBA debut with the Memphis Grizzlies.",
    image: "/images/alumni/timmy-allen.jpg",
    isDrafted: false,
    tier: "NBA",
  },
  {
    slug: "jules-bernard",
    name: "JULES BERNARD",
    team: "WASHINGTON WIZARDS",
    draftBadge: "NBA ALUMNI · 2023–2024",
    draftYear: "2023",
    college: "UCLA",
    accolade: "NBA GUARD · UCLA FINAL FOUR",
    note: "Physical scoring guard from UCLA's Final Four run who earned his NBA roster spot and played 19 games for the Washington Wizards.",
    image: "/images/alumni/jules-bernard.jpg",
    isDrafted: false,
    tier: "NBA",
  },
  {
    slug: "johnny-juzang",
    name: "JOHNNY JUZANG",
    team: "UTAH JAZZ · TIMBERWOLVES",
    draftBadge: "NBA ALUMNI · 2022–2026",
    draftYear: "2022",
    college: "UCLA",
    accolade: "UCLA FINAL FOUR LEGEND · NBA SHARPSHOOTER",
    note: "Erupted in UCLA's Final Four run before spending four NBA seasons with the Utah Jazz and Minnesota Timberwolves.",
    image: "/images/alumni/johnny-juzang.jpg",
    isDrafted: false,
    tier: "NBA",
  },
];

export const ALUMNI_SPOTLIGHTS: AlumniSpotlight[] = [
  {
    name: "EVAN MOBLEY",
    team: "CLEVELAND CAVALIERS",
    level: "NBA",
    note: "#3 Overall Pick · 2021 NBA Draft · USC",
    image: "/images/alumni/evan-mobley.jpg",
  },
  {
    name: "ONYEKA OKONGWU",
    team: "ATLANTA HAWKS",
    level: "NBA",
    note: "#6 Overall Pick · 2020 NBA Draft · USC",
    image: "/images/alumni/onyeka-okongwu.jpg",
  },
  {
    name: "KOA PEAT",
    team: "PHOENIX SUNS",
    level: "NBA",
    note: "#30 Overall Pick · 2026 NBA Draft · Arizona",
    image: "/images/alumni/koa-peat.jpg",
  },
  {
    name: "JOHNNY JUZANG",
    team: "UTAH JAZZ",
    level: "NBA",
    note: "UCLA Final Four Legend · NBA Guard",
    image: "/images/alumni/johnny-juzang.jpg",
  },
  {
    name: "ISAIAH MOBLEY",
    team: "PHILADELPHIA / NBA",
    level: "NBA",
    note: "2022 NBA Draft · USC All-Pac-12",
    image: "/images/alumni/isaiah-mobley.jpg",
  },
  {
    name: "DALEN TERRY",
    team: "CHICAGO BULLS",
    level: "NBA",
    note: "First-Round Pick · 2022 NBA Draft · Arizona",
    image: "/images/alumni/dalen-terry.jpg",
  },
  {
    name: "ISSAC WILLIAMSON",
    team: "UNLV",
    level: "NCAA D1",
    note: "Dynamic Guard · Compton Magic Standout",
    image: "/images/alumni/issac-williamson.jpg",
  },
  {
    name: "DILLAN SHAW",
    team: "SAINT MARY'S",
    level: "NCAA D1",
    note: "Versatile Wing · Compton Magic Alum",
    image: "/images/alumni/dillan-shaw.jpg",
  },
  {
    name: "JULES BERNARD",
    team: "NBA / G LEAGUE",
    level: "PRO",
    note: "UCLA Final Four · Washington Wizards",
    image: "/images/alumni/jules-bernard.jpg",
  },
  {
    name: "TIMMY ALLEN",
    team: "NBA / PRO",
    level: "PRO",
    note: "Texas Longhorns · Memphis Grizzlies",
    image: "/images/alumni/timmy-allen.jpg",
  },
  {
    name: "JAROD LUCAS",
    team: "PRO BASKETBALL",
    level: "PRO",
    note: "Oregon State Elite Eight · Nevada",
    image: "/images/alumni/jarod-lucas.jpg",
  },
  {
    name: "ALIJAH ARENAS",
    team: "USC",
    level: "NCAA D1",
    note: "5-Star Guard · McDonald's All-American",
    image: "/images/alumni/alijah-arenas.jpg",
  },
];

export const PRO_ALUMNI_DIRECTORY: { name: string; info: string }[] = [
  { name: "Evan Mobley", info: "NBA · Cleveland Cavaliers (#3 Pick)" },
  { name: "Onyeka Okongwu", info: "NBA · Atlanta Hawks (#6 Pick)" },
  { name: "Arron Afflalo", info: "NBA · 11-Year Veteran" },
  { name: "Jaylen Hands", info: "NBA Draft · Pro" },
  { name: "Dalen Terry", info: "NBA · Chicago Bulls" },
  { name: "Johnny Juzang", info: "NBA · Utah Jazz" },
  { name: "Isaiah Mobley", info: "NBA · 2022 Draft" },
  { name: "Jules Bernard", info: "NBA · Washington Wizards" },
  { name: "Timmy Allen", info: "NBA · Memphis Grizzlies" },
  { name: "Gabe York", info: "NBA · Indiana Pacers / G League" },
  { name: "TJ Leaf", info: "NBA · 18th Overall Pick" },
  { name: "Ike Anigbogu", info: "NBA · Indiana Pacers" },
  { name: "Jeff Trepagnier", info: "NBA · Compton Magic Pioneer" },
  { name: "Tito Maddox", info: "NBA · Compton Magic Pioneer" },
  { name: "Arik Armstead", info: "NFL · 1st Round Pick" },
  { name: "Marcus Baugh", info: "NFL · Tight End" },
  { name: "Bryce Taylor", info: "International Pro" },
  { name: "Bobby Brown", info: "NBA / EuroLeague" },
  { name: "Jarod Lucas", info: "Pro Basketball" },
  { name: "Koa Peat", info: "NBA · Phoenix Suns (#30 Pick · 2026)" },
  { name: "Jaylen Clark", info: "NBA · Minnesota Timberwolves (#53 Pick · 2023)" },
  { name: "Allen Crabbe", info: "NBA · 7-Year Veteran (#31 Pick · 2013)" },
  { name: "Bryce Dejean-Jones", info: "NBA · New Orleans Pelicans · USC / Iowa State" },
  { name: "Jordan Bell", info: "NBA Champion · Golden State Warriors (#38 Pick)" },
  { name: "Norvel Pelle", info: "NBA · 76ers / Nets / Kings / Knicks / Jazz" },
];

export const COLLEGE_ALUMNI_DIRECTORY: { name: string; info: string }[] = [
  { name: "Koa Peat", info: "Arizona" },
  { name: "Alijah Arenas", info: "USC" },
  { name: "Issac Williamson", info: "UNLV" },
  { name: "Dillan Shaw", info: "Saint Mary's" },
  { name: "Bruce Branch III", info: "2026 McDonald's All-American" },
  { name: "Cameron Williams", info: "2026 McDonald's All-American" },
  { name: "Mikey Williams", info: "NCAA Division I" },
  { name: "Dylan Andrews", info: "UCLA" },
  { name: "Kijani Wright", info: "USC / Vanderbilt" },
  { name: "Devin Williams", info: "UCLA" },
  { name: "Trent Perry", info: "UCLA" },
  { name: "Eric Freeny", info: "UCLA" },
  { name: "Jalen Hill", info: "UCLA" },
  { name: "Onyeka Okongwu", info: "USC" },
  { name: "Evan Mobley", info: "USC" },
  { name: "Isaiah Mobley", info: "USC" },
  { name: "Ellis Myles", info: "Louisville" },
  { name: "David Hamilton", info: "TCU" },
  { name: "Max Allen", info: "NCAA Division I" },
  { name: "Malik Thomas", info: "USC / San Francisco" },
  { name: "Jazz Gardner", info: "Nevada" },
  { name: "Kalib LaCount", info: "NCAA Division I" },
];

export const ROSTER_17U: RosterPlayer[] = [
  { number: "0", name: "MYLES JONES", image: "/images/roster/myles-jones.jpg" },
  {
    number: "1",
    name: "CAMERON WILLIAMS",
    image: "/images/roster/cameron-williams.jpg",
    highlight: "2026 McDonald's All-American",
  },
  { number: "2", name: "MASON MAGEE", image: "/images/roster/mason-magee.jpg" },
  {
    number: "3",
    name: "BRUCE BRANCH III",
    image: "/images/roster/bruce-branch.jpg",
    highlight: "2026 McDonald's All-American",
  },
  { number: "4", name: "JAYLEN WILLIAMS", image: "/images/roster/jaylen-williams.jpg" },
  { number: "5", name: "DRAKES ARVIZU", image: "/images/roster/drakes-arvizu.jpg" },
  { number: "6", name: "JOSEPH WICKER", image: "/images/roster/joseph-wicker.jpg" },
  { number: "8", name: "DELAN GRANT", image: "/images/roster/delan-grant.jpg" },
  { number: "10", name: "CRISTIAN SIMMONS", image: "/images/roster/cristian-simmons.jpg" },
  { number: "15", name: "RIDER PORTELA", image: "/images/roster/rider-portela.jpg" },
  { number: "24", name: "JOSAHN WEBSTER", image: "/images/roster/josahn-webster.jpg" },
  { number: "25", name: "KADE SNYDER", image: "/images/roster/kade-snyder.jpg" },
];

export const ROSTER_16U: RosterPlayer[] = Array.from({ length: 8 }, (_, i) => ({
  number: "—",
  name: `PLAYER ${String(i + 1).padStart(2, "0")}`,
}));

export const ROSTER_15U: RosterPlayer[] = Array.from({ length: 8 }, (_, i) => ({
  number: "—",
  name: `PLAYER ${String(i + 1).padStart(2, "0")}`,
}));

export const ACTIVE_TOURNAMENTS = [
  {
    name: "BATTLEZONE",
    tag: "PREMIER SPRING SHOWCASE",
    description:
      "One of the West Coast's fiercest competitive grassroots stages, hosted by Compton Magic for elite travel programs and national evaluators.",
    url: "https://members.simplatask.com/link/019bb9fa-caa8-72a5-827c-79c1035396c4",
    image: "/images/banners/battlezone.png",
  },
  {
    name: "MAGIC MEMORIAL DAY",
    tag: "ANNUAL CLASSIC",
    description:
      "A Southern California holiday tradition bringing top grassroots teams together for three days of high-stakes tournament basketball.",
    url: "https://members.simplatask.com/link/019bd822-cdf7-7371-8e25-379a44db5a52",
    image: "/images/banners/memorial-day.png",
  },
];

export const PAST_TOURNAMENT_VIDEOS: VideoItem[] = [
  {
    id: "QDet3seU6I8",
    title: "TOURNAMENT RECAP I",
    subtitle: "Compton Magic Live Period Highlights",
    category: "tournament",
  },
  {
    id: "PFvEAIf_QHU",
    title: "TOURNAMENT RECAP II",
    subtitle: "Championship Run Highlights",
    category: "tournament",
  },
  {
    id: "70k4fhmZI8Y",
    title: "TOURNAMENT RECAP III",
    subtitle: "National Showcase Action",
    category: "tournament",
  },
  {
    id: "ijYcQvNF8xc",
    title: "COMPTON MAGIC VS BIG BALLERS",
    subtitle: "Double OT Classic Rematch",
    category: "tournament",
  },
];

export const TOP_MOMENTS_VIDEOS: VideoItem[] = [
  {
    id: "SfJUl8xmy80",
    title: "STRIPES EARNED HERE",
    subtitle: "Official YouTube Documentary Series",
    category: "documentary",
  },
  {
    id: "kE76izUskL0",
    title: "NO CHILL PODCAST · GILBERT ARENAS",
    subtitle: "How the AAU World Works",
    category: "documentary",
  },
  {
    id: "t7Imknp38uk",
    title: "UNDISPUTED",
    subtitle: "Compton Magic 2018 Season Recap",
    category: "highlight",
    year: "2018",
  },
  {
    id: "O6QysQ2gGOQ",
    title: "THE MAGIC WAY",
    subtitle: "Behind the Scenes with Compton Magic",
    category: "documentary",
  },
  {
    id: "OgA2dK8K36g",
    title: "BIG O · 2020 NBA DRAFT",
    subtitle: "Onyeka Okongwu Special",
    category: "documentary",
    year: "2020",
  },
  {
    id: "S72p72VqYfo",
    title: "CREATE-A-LEGACY",
    subtitle: "School Donation Drop-Off & Youth Camp",
    category: "community",
  },
  {
    id: "ijYcQvNF8xc",
    title: "COMPTON MAGIC VS BIG BALLERS",
    subtitle: "Double OT Classic Rematch",
    category: "highlight",
  },
  {
    id: "D_iORL0vTzk",
    title: "COMPTON MAGIC VS TEAM TAKEOVER",
    subtitle: "adidas Champs vs. Nike EYBL Champs",
    category: "highlight",
  },
  {
    id: "wo_wnaFxjXk",
    title: "MEMORIAL DAY TOURNAMENT",
    subtitle: "2016 Tournament Recap",
    category: "highlight",
    year: "2016",
  },
  {
    id: "kU58U09HkJA",
    title: "THE SEASON",
    subtitle: "Compton Magic 2011 Archival Recap",
    category: "highlight",
    year: "2011",
  },
];

export const PODCAST_EPISODES: VideoItem[] = [
  {
    id: "OgA2dK8K36g",
    title: "EPISODE 06 · BIG O DRAFT SPECIAL",
    subtitle: "All Magic Podcast · Powered by Ballislife",
    category: "podcast",
  },
  {
    id: "P8NiQrqGSzs",
    title: "EPISODE 05 · ALL MAGIC PODCAST",
    subtitle: "Stories from the Grassroots Trail",
    category: "podcast",
  },
  {
    id: "sA18XAui0U8",
    title: "EPISODE 04 · ALL MAGIC PODCAST",
    subtitle: "Brotherhood & Player Development",
    category: "podcast",
  },
  {
    id: "6QtFNmxlpzs",
    title: "EPISODE 03 · ALL MAGIC PODCAST",
    subtitle: "Inside the adidas Circuit",
    category: "podcast",
  },
  {
    id: "MwSU0vEtL3U",
    title: "EPISODE 02 · ALL MAGIC PODCAST",
    subtitle: "Legacy & Leadership",
    category: "podcast",
  },
  {
    id: "XTba8g-BlbE",
    title: "EPISODE 01 · ALL MAGIC PODCAST",
    subtitle: "The Premiere Episode",
    category: "podcast",
  },
];

export const MAGIC_BUBBLE_VIDEOS: VideoItem[] = [
  {
    id: "lRak93h9Ci0",
    title: "THE MAGIC BUBBLE · FEATURE I",
    subtitle: "Basketball, Community & Dialogue",
    category: "community",
  },
  {
    id: "s9RtpixNaOc",
    title: "THE MAGIC BUBBLE · FEATURE II",
    subtitle: "Voices of the Brotherhood",
    category: "community",
  },
  {
    id: "dM0tZDSC86Q",
    title: "THE MAGIC BUBBLE · FEATURE III",
    subtitle: "On-Court Showcase Highlights",
    category: "community",
  },
  {
    id: "JP0PnBtUFPs",
    title: "THE MAGIC BUBBLE · FEATURE IV",
    subtitle: "Peace, Change & Justice",
    category: "community",
  },
];

export const PARTNERS = [
  {
    name: "ADIDAS BASKETBALL",
    tier: "FOUNDING APPAREL PARTNER · 20+ YEARS",
    description:
      "Over two decades as a flagship program in the adidas Basketball grassroots family — outfitting generations of national champions and future NBA lottery picks.",
    logo: "/images/partners/adidas.png",
    url: "https://www.adidas.com/us/basketball",
  },
  {
    name: "FEAR OF GOD ATHLETICS",
    tier: "CREATIVE & CULTURE COLLABORATOR",
    description:
      "Partnered on the Fear of God Athletics Ash Silver campaign featuring co-founder Etop Udo-Ema and coach Justin Williams, captured at The Magic Lab.",
    logo: "/images/partners/fog.png",
    url: "https://fearofgod.com",
  },
  {
    name: "BALLISLIFE",
    tier: "OFFICIAL MEDIA & CONTENT PARTNER",
    description:
      "Bringing Compton Magic's biggest matchups, player spotlights, and the All Magic Podcast to millions of basketball fans worldwide.",
    logo: "/images/partners/ballislife.png",
    url: "https://ballislife.com",
  },
  {
    name: "HALLPASS MEDIA",
    tier: "BRAND & EVENTS PARTNER",
    description:
      "Long-standing strategic partner supporting brand consulting, digital storytelling, and premier grassroots event execution.",
    logo: "/images/partners/hallpass.png",
    url: "http://hallpassnetwork.com",
  },
  {
    name: "TONAL",
    tier: "TRAINING & PODCAST PARTNER",
    description:
      "Official partner of the All Magic Podcast, supporting intelligent strength and athletic performance.",
    logo: "/images/partners/tonal.png",
    url: "https://www.tonal.com",
  },
  {
    name: "LEESA",
    tier: "RECOVERY & PODCAST PARTNER",
    description:
      "Official partner of the All Magic Podcast, championing athlete recovery and community rest.",
    logo: "/images/partners/leesa.png",
    url: "https://www.leesa.com",
  },
  {
    name: "ETHIKA",
    tier: "LIFESTYLE PARTNER",
    description:
      "Culture-forward athletic lifestyle partner aligned with Compton Magic's energy on and off the court.",
    logo: "/images/partners/ethika.png",
    url: "https://www.ethika.com",
  },
  {
    name: "PSD",
    tier: "APPAREL COLLABORATOR",
    description:
      "Custom graphic collaborations celebrating Compton Magic's heritage and players.",
    logo: "/images/partners/psd.png",
    url: "https://www.psd.com",
  },
];

export const SOCIAL_LINKS = [
  { label: "INSTAGRAM", href: "https://www.instagram.com/comptonmagic/" },
  { label: "X / TWITTER", href: "https://twitter.com/Compton_Magic" },
  { label: "YOUTUBE", href: "https://www.youtube.com/@ComptonMagic" },
  { label: "FACEBOOK", href: "https://www.facebook.com/ComptonMagic/" },
];
