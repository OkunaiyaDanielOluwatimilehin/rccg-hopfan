export type AdminRole = 'admin' | 'media' | 'editorial' | 'prayer' | 'counselor' | 'follow_up' | 'department_admin' | 'member';

export type AdminSection =
  | 'overview'
  | 'posts'
  | 'sermons'
  | 'devotionals'
  | 'events'
  | 'testimonials'
  | 'users'
  | 'settings'
  | 'notifications'
  | 'analytics'
  | 'prayer_requests'
  | 'counseling_requests'
  | 'follow_up'
  | 'department_requests'
  | 'departments'
  | 'forms'
  | 'newcomers';

export type BroadcastStatus = 'draft' | 'scheduled' | 'preparing' | 'live' | 'ended' | 'cancelled' | 'failed';

export interface Broadcast {
  id: string;
  title: string;
  slug: string;
  description?: string | null;
  programme_type: string;
  cover_image?: string | null;
  scheduled_date?: string | null;
  scheduled_start_time?: string | null;
  timezone: string;
  expected_duration?: number | null;
  status: BroadcastStatus;
  daily_room_name?: string | null;
  daily_room_id?: string | null;
  daily_room_url?: string | null;
  started_at?: string | null;
  ended_at?: string | null;
  created_by?: string | null;
  created_at?: string;
  updated_at?: string;
}

export type RolePermissions = Record<AdminRole, Partial<Record<AdminSection, boolean>>>;

export interface Profile {
  id: string;
  full_name: string;
  role: AdminRole;
  avatar_url?: string;
  birth_month?: number | null;
  birth_day?: number | null;
}

export interface Post {
  id: string;
  title: string;
  summary?: string;
  byline?: string;
  content: string;
  slug: string;
  published_at: string;
  status: 'draft' | 'published';
  author_id?: string;
  image_url?: string;
  video_url?: string;
  category?: string;
  categories?: string[];
  created_at?: string;
  updated_at?: string;
}

export interface Sermon {
  id: string;
  title: string;
  description: string;
  sermon_date: string;
  published_at?: string;
  status?: 'draft' | 'published';
  video_url?: string;
  audio_url?: string;
  content?: string;
  speaker_name: string;
  thumbnail_url?: string;
  category?: string;
  created_at?: string;
  updated_at?: string;
}

export interface SiteSettings {
  id: string;
  hero_title: string;
  hero_subtitle: string;
  hero_image_url: string;
  hero_images?: string[];
  live_embed_enabled?: boolean;
  live_embed_url?: string;
  live_embed_title?: string;
  live_embed_note?: string;
  home_banner_enabled?: boolean;
  home_banner_event_ids?: string[];
  home_banner_items?: HomeBannerItem[];
  home_banner_title?: string;
  home_banner_message?: string;
  home_banner_button_label?: string;
  about_us_title: string;
  about_us_content: string;
  service_times: ServiceTime[];
  pastor_welcome_title: string;
  pastor_welcome_content: string;
  pastor_in_charge_name?: string;
  pastor_in_charge_title?: string;
  pastor_image_url: string;
  identity_title: string;
  identity_content: string;
  identity_image_url: string;
  mission_title: string;
  mission_content: string;
  vision_title: string;
  vision_content: string;
  core_values: string[];
  contact_email: string;
  contact_phone: string;
  whatsapp_phone?: string;
  address: string;
  google_maps_url?: string;
  social_links?: SocialLink[];
  page_header_images?: Record<string, string>;
  gallery_page_enabled?: boolean;
  giving_bank_name?: string;
  giving_account_name?: string;
  giving_account_number?: string;
  giving_note?: string;
  giving_accounts?: GivingAccount[];
  visit_title?: string;
  visit_intro?: string;
  visit_items?: VisitInfoItem[];
  auth_image_url?: string;
  admin_auth_image_url?: string;
  ui_font?: string;
  heading_font?: string;
  editorial_font?: string;
  primary_color?: string;
  accent_color?: string;
  cream_color?: string;
  featured_department_ids?: string[];
  featured_department_columns?: number;
  featured_department_rows?: number;
  prayer_team_members?: string[];
  counseling_team_members?: string[];
  follow_up_team_members?: string[];
  department_team_members?: string[];
  role_permissions?: RolePermissions;
}

export interface SermonPlaylist {
  id: string;
  user_id: string;
  title: string;
  is_public: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface SermonPlaylistItem {
  playlist_id: string;
  sermon_id: string;
  added_at?: string;
}

export interface SermonReactionTotals {
  sermon_id: string;
  like_count: number;
  love_count: number;
  amen_count: number;
  updated_at?: string;
}

export interface SermonComment {
  id: string;
  sermon_id: string;
  user_id: string;
  display_name?: string | null;
  body: string;
  created_at: string;
}

export interface SermonNote {
  id: string;
  sermon_id: string;
  user_id: string;
  is_public: boolean;
  title?: string | null;
  body: string;
  created_at: string;
  updated_at: string;
}

export interface WatchProgress {
  id: string;
  user_id: string;
  content_type: string;
  content_id: string;
  playback_position_seconds: number;
  duration_seconds: number;
  completion_percentage: number;
  completed: boolean;
  last_viewed_at: string;
}

export interface ContentDownload {
  id: string;
  user_id: string;
  content_type: string;
  content_id: string;
  resource_url: string;
  resource_type: string;
  title?: string;
  metadata?: Record<string, unknown>;
  created_at: string;
}

export interface SocialLink {
  id?: string;
  label: string;
  url: string;
}

export type CustomFormFieldType = 'short_text' | 'long_text' | 'email' | 'phone' | 'number' | 'date' | 'select' | 'checkbox';

export interface CustomFormField {
  id: string;
  label: string;
  type: CustomFormFieldType;
  required?: boolean;
  options?: string[];
  showWhen?: { fieldId: string; equals: string };
}

export interface FormAssignmentColor {
  name: string;
  hex: string;
  group_url?: string;
  group_link_label?: string;
}

export interface FormColorAssignment {
  enabled: boolean;
  capacity_per_color: number;
  colors: FormAssignmentColor[];
}

export interface FormStyle {
  color_assignment?: FormColorAssignment;
  completion_greeting?: string;
  response_message?: string;
}

export interface CustomForm {
  id: string;
  title: string;
  description?: string | null;
  slug: string;
  status: 'draft' | 'published';
  fields: CustomFormField[];
  header_image_url?: string | null;
  theme_color?: string | null;
  accent_color?: string | null;
  background_color?: string | null;
  style?: FormStyle | null;
  created_at?: string;
  updated_at?: string;
}

export interface CustomFormEntry {
  id: string;
  form_id: string;
  values: Record<string, unknown>;
  submitted_by?: string | null;
  created_at: string;
}

export interface NewcomerFormField {
  id: string;
  label: string;
  field_key: string;
  field_type: CustomFormFieldType;
  required?: boolean;
  options?: string[];
  order_index?: number;
  active?: boolean;
}

export interface Newcomer {
  id: string;
  submitted_at?: string;
  visit_date?: string;
  first_name: string;
  middle_name?: string;
  last_name: string;
  marital_status?: string;
  gender?: string;
  occupation?: string;
  birth_month?: number | null;
  birth_day?: number | null;
  home_address?: string;
  time_available_for_visit?: string;
  phone_number?: string;
  whatsapp_number?: string;
  email?: string;
  prayer_request?: string;
  consent_events_checkups?: boolean;
  consent_newsletter_calls?: boolean;
  extra_fields?: Record<string, unknown>;
  status?: string;
  assigned_follow_up_id?: string | null;
  assigned_follow_up_name?: string | null;
  assigned_at?: string | null;
  archived_at?: string | null;
  notes?: string;
  created_at?: string;
}

export interface ServiceTime {
  day: string;
  time: string;
  activity: string;
}

export interface Department {
  id: string;
  name: string;
  description: string;
  icon?: string;
  image_url?: string;
  head_profile_id?: string | null;
  member_profile_ids?: string[];
  admin_profile_ids?: string[];
}

export interface Leadership {
  id: string;
  name: string;
  role: string;
  bio: string;
  image_url: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  image_url: string;
  category?: string;
  section?: string;
  created_at?: string;
}

export interface Devotional {
  id: string;
  title: string;
  content: string;
  author?: string;
  date?: string;
  published_at?: string;
  status?: 'draft' | 'published';
  image_url?: string;
  scripture_reference?: string;
  devotional_date?: string;
}

export interface NewsletterSubscription {
  id: string;
  email: string;
  created_at: string;
}

export interface ResourceLink {
  id: string;
  title: string;
  url: string;
  category: string;
}

export interface ChurchEvent {
  id: string;
  title: string;
  description: string;
  event_date: string;
  published_at?: string;
  status?: 'draft' | 'published';
  event_time: string;
  location: string;
  category: string;
  image_url?: string;
  form_id?: string | null;
  created_at: string;
}

export interface HomeBannerItem {
  id: string;
  title: string;
  message?: string;
  button_label?: string;
  button_url?: string;
  image_url?: string;
  event_id?: string;
  eyebrow?: string;
}

export interface PostComment {
  id: string;
  post_id: string;
  user_id: string;
  display_name?: string | null;
  body: string;
  created_at: string;
}

export interface DevotionalComment {
  id: string;
  devotional_id: string;
  user_id: string;
  display_name?: string | null;
  body: string;
  created_at: string;
}

export interface GivingAccount {
  section?: string;
  bank_name: string;
  account_name: string;
  account_number: string;
}

export interface VisitInfoItem {
  title: string;
  desc: string;
}

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  content: string;
  image_url?: string;
  approved?: boolean;
  created_at?: string;
}
