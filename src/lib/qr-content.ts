import type { QRTypeId, ContentData } from "./types";

export function generateQRValue(type: QRTypeId, data: ContentData, dynamicUrl?: string): string {
  if (dynamicUrl) return dynamicUrl;

  switch (type) {
    case "link":
      return data.url || "https://dropmyqr.com";

    case "vcard":
      return generateVCard(data);

    case "music":
      return data.musicFileUrl || data.musicUrl || "https://dropmyqr.com";

    case "video":
      return data.videoFileUrl || data.videoUrl || "https://dropmyqr.com";

    case "links":
      if (data.linksSlug) return `https://dropmyqr.com/p/${data.linksSlug}`;
      return data.links?.[0]?.url || "https://dropmyqr.com";

    case "wifi":
      return generateWiFi(data);

    case "payment":
      return data.paymentLink || "https://dropmyqr.com";

    case "sms-email":
      if (data.smsNumber) {
        return `smsto:${data.smsNumber}:${data.smsMessage || ""}`;
      }
      if (data.emailTo) {
        const params = new URLSearchParams();
        if (data.emailSubject) params.set("subject", data.emailSubject);
        if (data.emailBody) params.set("body", data.emailBody);
        const qs = params.toString();
        return `mailto:${data.emailTo}${qs ? "?" + qs : ""}`;
      }
      return "https://dropmyqr.com";

    case "app": {
      // Simple URL; server-side redirect handles device detection
      if (data.appStoreUrl && data.playStoreUrl) {
        return data.appStoreUrl; // fallback; dynamic mode handles smart redirect
      }
      return data.appStoreUrl || data.playStoreUrl || "https://dropmyqr.com";
    }

    case "event":
      return generateICalendar(data);

    default:
      return "https://dropmyqr.com";
  }
}

function generateVCard(d: ContentData): string {
  const lines = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `N:${d.lastName || ""};${d.firstName || ""};;;`,
    `FN:${[d.firstName, d.lastName].filter(Boolean).join(" ")}`,
  ];
  if (d.company) lines.push(`ORG:${d.company}`);
  if (d.jobTitle) lines.push(`TITLE:${d.jobTitle}`);
  if (d.mobile) lines.push(`TEL;TYPE=CELL:${d.mobile}`);
  if (d.office) lines.push(`TEL;TYPE=WORK:${d.office}`);
  if (d.emailPro) lines.push(`EMAIL;TYPE=WORK:${d.emailPro}`);
  if (d.emailPerso) lines.push(`EMAIL;TYPE=HOME:${d.emailPerso}`);
  if (d.website) lines.push(`URL:${d.website}`);
  if (d.location) lines.push(`ADR;TYPE=WORK:;;${d.location};;;;`);
  if (d.bio) lines.push(`NOTE:${d.bio}`);
  if (d.calendly) lines.push(`URL;TYPE=BOOKING:${d.calendly}`);
  if (d.iban) lines.push(`X-IBAN:${d.iban}`);
  if (d.tagline) lines.push(`X-TAGLINE:${d.tagline}`);
  if (d.socials) {
    for (const [network, handle] of Object.entries(d.socials)) {
      if (handle) lines.push(`X-SOCIALPROFILE;TYPE=${network}:${handle}`);
    }
  }
  lines.push("END:VCARD");
  return lines.join("\n");
}

function generateWiFi(d: ContentData): string {
  const t = d.wifiSecurity || "WPA";
  const s = (d.ssid || "").replace(/[\\;,"]/g, "\\$&");
  const p = (d.wifiPassword || "").replace(/[\\;,"]/g, "\\$&");
  if (t === "nopass") return `WIFI:T:nopass;S:${s};;`;
  return `WIFI:T:${t};S:${s};P:${p};;`;
}

function generateICalendar(d: ContentData): string {
  const fmt = (dateStr: string) => {
    if (!dateStr) return "";
    return dateStr.replace(/[-:]/g, "").replace("T", "T").split(".")[0] + "00";
  };
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "BEGIN:VEVENT",
    `SUMMARY:${d.eventName || ""}`,
  ];
  if (d.eventLocation) lines.push(`LOCATION:${d.eventLocation}`);
  if (d.eventStart) lines.push(`DTSTART:${fmt(d.eventStart)}`);
  if (d.eventEnd) lines.push(`DTEND:${fmt(d.eventEnd)}`);
  if (d.eventDescription) lines.push(`DESCRIPTION:${d.eventDescription}`);
  if (d.eventLink) lines.push(`URL:${d.eventLink}`);
  lines.push("END:VEVENT", "END:VCALENDAR");
  return lines.join("\n");
}
