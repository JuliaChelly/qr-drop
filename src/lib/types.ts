export type QRMode = "static" | "dynamic";

export type UsageId =
  | "business"
  | "music"
  | "event"
  | "restaurant"
  | "ecommerce"
  | "hotel"
  | "personal"
  | "education";

export type QRTypeId =
  | "link"
  | "vcard"
  | "music"
  | "video"
  | "links"
  | "wifi"
  | "payment"
  | "sms-email"
  | "app"
  | "event";

export interface LinkItem {
  emoji: string;
  title: string;
  url: string;
}

export interface ContentData {
  // Link
  url?: string;
  // vCard
  firstName?: string;
  lastName?: string;
  jobTitle?: string;
  company?: string;
  location?: string;
  emailPro?: string;
  emailPerso?: string;
  mobile?: string;
  office?: string;
  website?: string;
  calendly?: string;
  photo?: string;
  socials?: Record<string, string>;
  iban?: string;
  bio?: string;
  tagline?: string;
  // Music
  musicPlatform?: string;
  musicUrl?: string;
  musicFileUrl?: string;
  musicTitle?: string;
  musicArtist?: string;
  // Video
  videoUrl?: string;
  videoFileUrl?: string;
  // Links
  links?: LinkItem[];
  linksStyle?: string;
  linksSlug?: string;
  // WiFi
  ssid?: string;
  wifiPassword?: string;
  wifiSecurity?: string;
  // Payment
  paymentPlatform?: string;
  paymentLink?: string;
  paymentAmount?: string;
  paymentMessage?: string;
  // SMS/Email
  smsNumber?: string;
  smsMessage?: string;
  emailTo?: string;
  emailSubject?: string;
  emailBody?: string;
  // App
  appName?: string;
  appStoreUrl?: string;
  playStoreUrl?: string;
  // Event
  eventName?: string;
  eventLocation?: string;
  eventStart?: string;
  eventEnd?: string;
  eventDescription?: string;
  eventLink?: string;
}

// Usage → default QR type mapping
export const USAGE_TYPE_MAP: Record<UsageId, QRTypeId> = {
  business: "vcard",
  music: "music",
  event: "event",
  restaurant: "link",
  ecommerce: "link",
  hotel: "wifi",
  personal: "links",
  education: "link",
};
