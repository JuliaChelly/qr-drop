"use client";

import { ArrowLeft } from "lucide-react";
import type { QRTypeId, ContentData } from "@/lib/types";
import LinkForm from "@/components/content/LinkForm";
import VCardForm from "@/components/content/VCardForm";
import MusicForm from "@/components/content/MusicForm";
import VideoForm from "@/components/content/VideoForm";
import LinksForm from "@/components/content/LinksForm";
import WiFiForm from "@/components/content/WiFiForm";
import PaymentForm from "@/components/content/PaymentForm";
import SmsEmailForm from "@/components/content/SmsEmailForm";
import AppForm from "@/components/content/AppForm";
import EventForm from "@/components/content/EventForm";

interface ContentProps {
  qrType: QRTypeId;
  data: ContentData;
  onChange: (d: Partial<ContentData>) => void;
  onBack: () => void;
  onContinue: () => void;
}

const TYPE_LABELS: Record<QRTypeId, string> = {
  link: "Lien web",
  vcard: "Carte de visite",
  music: "Musique",
  video: "Video",
  links: "Mini page liens",
  wifi: "WiFi",
  payment: "Paiement",
  "sms-email": "SMS / Email",
  app: "Telecharger App",
  event: "Evenement",
};

function canContinue(type: QRTypeId, data: ContentData): boolean {
  switch (type) {
    case "link": return !!(data.url?.trim());
    case "vcard": return !!(data.firstName || data.lastName);
    case "music": return !!(data.musicUrl || data.musicFileUrl);
    case "video": return !!(data.videoUrl || data.videoFileUrl);
    case "links": return !!(data.links?.some((l) => l.url));
    case "wifi": return !!(data.ssid);
    case "payment": return !!(data.paymentLink);
    case "sms-email": return !!(data.smsNumber || data.emailTo);
    case "app": return !!(data.appStoreUrl || data.playStoreUrl);
    case "event": return !!(data.eventName);
    default: return false;
  }
}

export default function Content({ qrType, data, onChange, onBack, onContinue }: ContentProps) {
  const renderForm = () => {
    switch (qrType) {
      case "link": return <LinkForm data={data} onChange={onChange} />;
      case "vcard": return <VCardForm data={data} onChange={onChange} />;
      case "music": return <MusicForm data={data} onChange={onChange} />;
      case "video": return <VideoForm data={data} onChange={onChange} />;
      case "links": return <LinksForm data={data} onChange={onChange} />;
      case "wifi": return <WiFiForm data={data} onChange={onChange} />;
      case "payment": return <PaymentForm data={data} onChange={onChange} />;
      case "sms-email": return <SmsEmailForm data={data} onChange={onChange} />;
      case "app": return <AppForm data={data} onChange={onChange} />;
      case "event": return <EventForm data={data} onChange={onChange} />;
    }
  };

  return (
    <div className="max-w-lg mx-auto px-4 py-10">
      <div className="text-center mb-8">
        <h2 className="text-xl font-bold text-white mb-2">
          {TYPE_LABELS[qrType]}
        </h2>
        <p className="text-sm text-gray-500">
          Remplissez les informations a encoder
        </p>
      </div>

      <div className="mb-8">
        {renderForm()}
      </div>

      <div className="flex gap-3">
        <button
          onClick={onBack}
          className="flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-[#141414] border border-white/5 text-gray-400 hover:text-white hover:border-white/10 transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
          Retour
        </button>
        <button
          onClick={onContinue}
          disabled={!canContinue(qrType, data)}
          className="flex-1 py-3.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white font-semibold transition-all disabled:opacity-30 disabled:cursor-not-allowed shadow-[0_0_20px_rgba(124,58,237,0.3)]"
        >
          Personnaliser le design
        </button>
      </div>
    </div>
  );
}
