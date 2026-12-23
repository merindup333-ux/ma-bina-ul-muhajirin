export type RouteKey =
  | 'beranda'
  | 'profil'
  | 'akademik'
  | 'berita'
  | 'galeri'
  | 'ppdb'
  | 'kontak'
  | 'admin';

export type PublicRouteKey = Exclude<RouteKey, 'admin'>;

export type AdminSectionKey =
  | 'ringkasan'
  | 'analitik'
  | 'broadcast'
  | 'identitas'
  | 'beranda'
  | 'profil'
  | 'akademik'
  | 'berita'
  | 'galeri'
  | 'ppdb'
  | 'kontak'
  | 'sistem';

export type BroadcastTheme = 'gold' | 'emerald' | 'deep' | 'crimson';
export type BroadcastSpeed = 'slow' | 'normal' | 'fast';

export interface BroadcastItem {
  id: string;
  badge: string;
  text: string;
  linkType: 'none' | 'route' | 'url';
  linkTarget: string;
  enabled: boolean;
}

export interface BroadcastConfig {
  enabled: boolean;
  label: string;
  theme: BroadcastTheme;
  speed: BroadcastSpeed;
  pauseOnHover: boolean;
  dismissible: boolean;
  items: BroadcastItem[];
}

export interface ServiceHourItem {
  day: string;
  hours: string;
}

export interface NavItem {
  key: PublicRouteKey;
  label: string;
  enabled: boolean;
}

export interface SocialLinks {
  instagram?: string;
  facebook?: string;
  youtube?: string;
  tiktok?: string;
}

export interface SiteInfo {
  shortName: string;
  officialName: string;
  registryName: string;
  foundation: string;
  orientation: string;
  motto: string;
  bismillah: string;
  npsn: string;
  nsm: string;
  accreditation: string;
  accreditationNote: string;
  status: string;
  principal: string;
  principalPhoto: string;
  logoImage: string;
  locationShort: string;
  addressShort: string;
  addressFull: string;
  postalCode: string;
  phoneDisplay: string;
  whatsappNumber: string;
  email: string;
  websiteRef: string;
  portalLabel: string;
  mapsEmbedUrl: string;
  mapsOpenUrl: string;
  serviceHours: ServiceHourItem[];
  headerCtaLabel: string;
  floatingWaLabel: string;
  floatingWaMessage: string;
  footerDescription: string;
  footerCopyrightLocation: string;
  footerWaMessage: string;
  socialLinks: SocialLinks;
}

export interface SectionVisibility {
  showHeroStats: boolean;
  showPrincipalWelcome: boolean;
  showVisionMisi: boolean;
  showPrograms: boolean;
  showExtracurriculars: boolean;
  showFoundation: boolean;
  showNews: boolean;
  showGallery: boolean;
  showPpdbBanner: boolean;
  showFloatingWa: boolean;
}

export type HeroStatIconName = 'award' | 'shield' | 'compass' | 'graduation' | 'star' | 'book';

export interface HeroStatItem {
  id: string;
  label: string;
  value: string;
  sub: string;
  iconName: HeroStatIconName;
}

export interface WelcomePillar {
  id: string;
  title: string;
  desc: string;
}

export interface HomeContent {
  heroImage: string;
  heroBadge: string;
  heroTitlePrefix1: string;
  heroTitleHighlight1: string;
  heroTitlePrefix2: string;
  heroTitleHighlight2: string;
  heroDescription: string;
  heroPrimaryCta: string;
  heroSecondaryCta: string;
  heroStats: HeroStatItem[];
  principalBadge: string;
  principalRoleLabel: string;
  principalQuote: string;
  welcomeEyebrow: string;
  welcomeTitle: string;
  welcomeGreeting: string;
  welcomeParagraphs: string[];
  welcomePillars: WelcomePillar[];
  welcomeLinkLabel: string;
  visionLabel: string;
  programsEyebrow: string;
  programsTitle: string;
  programsLinkLabel: string;
  programsCtaLabel: string;
  achievementImage: string;
  achievementCardEyebrow: string;
  achievementCardText: string;
  extracurricularEyebrow: string;
  extracurricularTitle: string;
  extracurricularDesc: string;
  extracurricularLinkLabel: string;
  foundationEyebrow: string;
  foundationTitle: string;
  newsEyebrow: string;
  newsTitle: string;
  newsLinkLabel: string;
  galleryEyebrow: string;
  galleryTitle: string;
  galleryLinkLabel: string;
  ppdbBannerImage: string;
  ppdbBannerBadge: string;
  ppdbBannerTitle: string;
  ppdbBannerDesc: string;
  ppdbBannerPrimaryCta: string;
  ppdbBannerWaLabel: string;
  ppdbBannerWaMessage: string;
}

export interface MissionItem {
  number: string;
  title: string;
  text: string;
}

export interface IdentityRow {
  label: string;
  value: string;
}

export interface ProfileContent {
  heroTitle: string;
  heroSubtitle: string;
  aboutEyebrow: string;
  aboutTitle: string;
  aboutParagraphs: string[];
  aboutImage: string;
  identityEyebrow: string;
  identityTitle: string;
  managementEyebrow: string;
  managementTitle: string;
  managementDesc: string;
  foundationTitle: string;
  bottomCtaLabel: string;
}

export interface AcademicContent {
  heroTitle: string;
  heroSubtitle: string;
  extracurricularEyebrow: string;
  extracurricularTitle: string;
  facilityEyebrow: string;
  facilityTitle: string;
  ctaTitle: string;
  ctaDesc: string;
  ctaPrimaryLabel: string;
  ctaSecondaryLabel: string;
}

export interface NewsPageContent {
  heroTitle: string;
  heroSubtitle: string;
  searchPlaceholder: string;
}

export interface GalleryPageContent {
  heroTitle: string;
  heroSubtitle: string;
}

export interface PpdbStep {
  step: string;
  title: string;
  desc: string;
}

export interface PpdbConfig {
  isOpen: boolean;
  closedTitle: string;
  closedMessage: string;
  academicYear: string;
  regNumberPrefix: string;
  heroTitle: string;
  heroSubtitle: string;
  formEyebrow: string;
  formTitle: string;
  formSubtitle: string;
  submitButtonLabel: string;
  formDisclaimer: string;
  programTrackOptions: string[];
  graduationYearOptions: string[];
  boardingOptions: string[];
  requirementsTitle: string;
  requirementsSubtitle: string;
  waCardEyebrow: string;
  waCardTitle: string;
  waCardDesc: string;
  waButtonMessage: string;
  faqEyebrow: string;
  faqTitle: string;
}

export interface ContactConfig {
  heroTitle: string;
  heroSubtitle: string;
  formEyebrow: string;
  formTitle: string;
  formSubtitle: string;
  addressCardDesc: string;
  phoneCardDesc: string;
  emailCardDesc: string;
  topics: string[];
  serviceHoursTitle: string;
}

export interface ProgramItem {
  id: string;
  tag: string;
  title: string;
  shortDesc: string;
  fullDesc: string;
  highlights: string[];
  image: string;
  schedule: string;
  iconName: 'book' | 'quran' | 'cpu' | 'library';
}

export interface ExtracurricularItem {
  id: string;
  name: string;
  category: 'Keagamaan' | 'Kepemimpinan' | 'Keterampilan' | 'Seni & Olahraga';
  desc: string;
  achievement?: string;
  badge: string;
}

export interface FacilityItem {
  id: string;
  name: string;
  category: 'Akademik' | 'Pesantren' | 'Umum';
  desc: string;
  image: string;
}

export interface NewsItem {
  id: string;
  title: string;
  category: 'Berita' | 'Prestasi' | 'Agenda' | 'Pengumuman';
  date: string;
  readTime: string;
  excerpt: string;
  content: string[];
  image: string;
  featured?: boolean;
  isIllustrative?: boolean;
}

export interface GalleryItem {
  id: string;
  title: string;
  caption: string;
  category: 'Kampus' | 'Akademik' | 'Pesantren' | 'Kegiatan';
  image: string;
  tall?: boolean;
}

export interface FoundationUnit {
  level: string;
  name: string;
  desc: string;
  current?: boolean;
}

export interface ManagementUnit {
  role: string;
  focus: string;
  person?: string;
  verified?: boolean;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export type PpdbStatus = 'Menunggu' | 'Diverifikasi' | 'Diterima' | 'Cadangan';
export type PpdbSource = 'website' | 'manual';

export interface PpdbSubmission {
  regNumber: string;
  submittedAt: string;
  createdAt?: string;
  source?: PpdbSource;
  fullName: string;
  nisn: string;
  gender: 'Laki-laki' | 'Perempuan';
  birthPlace: string;
  birthDate: string;
  originSchool: string;
  graduationYear: string;
  programTrack: string;
  boardingChoice: string;
  parentName: string;
  phone: string;
  address: string;
  notes: string;
  status?: PpdbStatus;
  adminNote?: string;
}

export interface ContactMessage {
  id: string;
  createdAt: string;
  name: string;
  contact: string;
  topic: string;
  message: string;
  read: boolean;
}

export interface SiteData {
  version: number;
  siteInfo: SiteInfo;
  broadcastConfig: BroadcastConfig;
  navItems: NavItem[];
  sectionVisibility: SectionVisibility;
  homeContent: HomeContent;
  visionText: string;
  missionItems: MissionItem[];
  profileContent: ProfileContent;
  identityRows: IdentityRow[];
  foundationUnits: FoundationUnit[];
  managementUnits: ManagementUnit[];
  academicContent: AcademicContent;
  programs: ProgramItem[];
  extracurriculars: ExtracurricularItem[];
  facilities: FacilityItem[];
  newsPageContent: NewsPageContent;
  newsItems: NewsItem[];
  galleryPageContent: GalleryPageContent;
  galleryItems: GalleryItem[];
  ppdbConfig: PpdbConfig;
  ppdbSteps: PpdbStep[];
  ppdbRequirements: string[];
  ppdbFaqs: FaqItem[];
  contactConfig: ContactConfig;
}

export interface AdminAccount {
  username: string;
  displayName: string;
  passwordHash: string;
  isDefaultPassword: boolean;
  updatedAt: string;
}

export interface BackupPayload {
  app: 'ma-bina-ul-muhajirin-cms';
  version: number;
  exportedAt: string;
  siteData: SiteData;
  ppdbSubmissions?: PpdbSubmission[];
  contactMessages?: ContactMessage[];
}

export type AnalyticsEventType = 'pageview' | 'article_read' | 'wa_click' | 'ppdb_submit';
export type AnalyticsRange = '7d' | '30d' | '90d' | 'all';
export type AnalyticsDeviceType = 'mobile' | 'tablet' | 'desktop';

export interface AnalyticsDailyPoint {
  date: string;
  label: string;
  pageviews: number;
  visitors: number;
}

export interface AnalyticsRecentEvent {
  id: number;
  eventType: AnalyticsEventType;
  pageKey: string;
  path: string;
  deviceType: AnalyticsDeviceType;
  browser: string;
  referrerHost: string;
  metaLabel: string;
  createdAt: string;
}

export interface AnalyticsReport {
  range: AnalyticsRange;
  source: 'neon' | 'local';
  generatedAt: string;
  summary: {
    totalPageviews: number;
    uniqueVisitors: number;
    totalSessions: number;
    todayPageviews: number;
    todayVisitors: number;
    onlineNow: number;
    pagesPerSession: number;
    articleReads: number;
    waClicks: number;
    ppdbSubmits: number;
  };
  daily: AnalyticsDailyPoint[];
  topPages: { pageKey: string; views: number; visitors: number }[];
  devices: { deviceType: string; count: number }[];
  browsers: { browser: string; count: number }[];
  referrers: { referrerHost: string; count: number }[];
  topArticles: { title: string; reads: number }[];
  recent: AnalyticsRecentEvent[];
}
