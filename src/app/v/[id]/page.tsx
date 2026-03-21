"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { collection, query, where, getDocs, updateDoc, increment } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { generateVCard } from "@/lib/qr-content";
import type { ContentData } from "@/lib/types";
import { Download, Mail, Phone, Globe, MapPin, Calendar } from "lucide-react";

const SOCIAL_URLS: Record<string, string> = {
  LinkedIn: "https://linkedin.com/in/",
  X: "https://x.com/",
  Instagram: "https://instagram.com/",
  YouTube: "https://youtube.com/@",
  TikTok: "https://tiktok.com/@",
  GitHub: "https://github.com/",
  WhatsApp: "https://wa.me/",
  Telegram: "https://t.me/",
};

export default function VCardPage() {
  const params = useParams();
  const id = params.id as string;
  const [data, setData] = useState<ContentData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!id) return;
    async function load() {
      try {
        const q = query(collection(db, "qrcodes"), where("vcardShortId", "==", id));
        const snap = await getDocs(q);
        if (snap.empty) { setError(true); setLoading(false); return; }
        const doc = snap.docs[0];
        setData(doc.data().content as ContentData);
        // Increment scans
        await updateDoc(doc.ref, { scans: increment(1) });
      } catch {
        setError(true);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  const handleDownloadVCF = () => {
    if (!data) return;
    const vcf = generateVCard(data);
    const blob = new Blob([vcf], { type: "text/vcard;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${[data.firstName, data.lastName].filter(Boolean).join("-") || "contact"}.vcf`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "#0A0A0A" }}>
        <div className="w-8 h-8 border-2 border-[#7C3AED] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "#0A0A0A" }}>
        <div className="text-center">
          <p className="text-2xl font-bold text-white mb-2">Contact introuvable</p>
          <p className="text-gray-500 text-sm">Cette carte de visite n&apos;existe pas.</p>
        </div>
      </div>
    );
  }

  const fullName = [data.firstName, data.lastName].filter(Boolean).join(" ");
  const socials = data.socials ? Object.entries(data.socials).filter(([, v]) => v) : [];

  return (
    <div className="min-h-screen px-4 py-8" style={{ background: "#0A0A0A" }}>
      <div className="max-w-md mx-auto">
        {/* Header card */}
        <div className="rounded-3xl overflow-hidden mb-6" style={{
          background: "linear-gradient(145deg, rgba(124,58,237,0.15) 0%, rgba(20,20,20,0.95) 100%)",
          border: "1px solid rgba(124,58,237,0.15)",
        }}>
          <div className="p-8 text-center">
            {data.photo ? (
              <img src={data.photo} alt="" className="w-24 h-24 rounded-full mx-auto mb-4 object-cover border-2 border-white/10" />
            ) : (
              <div className="w-24 h-24 rounded-full mx-auto mb-4 bg-[#7C3AED]/20 flex items-center justify-center text-3xl font-bold text-[#7C3AED]">
                {(data.firstName?.[0] || "").toUpperCase()}{(data.lastName?.[0] || "").toUpperCase()}
              </div>
            )}
            <h1 className="text-2xl font-bold text-white">{fullName}</h1>
            {data.jobTitle && <p className="text-[#A78BFA] text-sm mt-1">{data.jobTitle}</p>}
            {data.company && <p className="text-gray-400 text-sm">{data.company}</p>}
            {data.tagline && <p className="text-gray-500 text-xs mt-2 italic">{data.tagline}</p>}
          </div>

          {/* Add to contacts button */}
          <button
            onClick={handleDownloadVCF}
            className="w-full flex items-center justify-center gap-2 py-4 bg-[#7C3AED] hover:bg-[#6D28D9] text-white font-semibold transition-all"
          >
            <Download className="w-5 h-5" />
            Ajouter aux contacts
          </button>
        </div>

        {/* Contact info */}
        <div className="space-y-2 mb-6">
          {data.mobile && (
            <a href={`tel:${data.mobile}`} className="flex items-center gap-3 p-4 rounded-2xl bg-[#141414] border border-white/5 text-white hover:border-white/10 transition-all">
              <Phone className="w-5 h-5 text-[#7C3AED]" /><span className="text-sm">{data.mobile}</span>
            </a>
          )}
          {data.office && (
            <a href={`tel:${data.office}`} className="flex items-center gap-3 p-4 rounded-2xl bg-[#141414] border border-white/5 text-white hover:border-white/10 transition-all">
              <Phone className="w-5 h-5 text-gray-500" /><span className="text-sm">{data.office}</span><span className="text-xs text-gray-600 ml-auto">Bureau</span>
            </a>
          )}
          {data.emailPro && (
            <a href={`mailto:${data.emailPro}`} className="flex items-center gap-3 p-4 rounded-2xl bg-[#141414] border border-white/5 text-white hover:border-white/10 transition-all">
              <Mail className="w-5 h-5 text-[#7C3AED]" /><span className="text-sm truncate">{data.emailPro}</span>
            </a>
          )}
          {data.emailPerso && (
            <a href={`mailto:${data.emailPerso}`} className="flex items-center gap-3 p-4 rounded-2xl bg-[#141414] border border-white/5 text-white hover:border-white/10 transition-all">
              <Mail className="w-5 h-5 text-gray-500" /><span className="text-sm truncate">{data.emailPerso}</span>
            </a>
          )}
          {data.website && (
            <a href={data.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 p-4 rounded-2xl bg-[#141414] border border-white/5 text-white hover:border-white/10 transition-all">
              <Globe className="w-5 h-5 text-[#7C3AED]" /><span className="text-sm truncate">{data.website.replace(/^https?:\/\//, "")}</span>
            </a>
          )}
          {data.location && (
            <div className="flex items-center gap-3 p-4 rounded-2xl bg-[#141414] border border-white/5 text-white">
              <MapPin className="w-5 h-5 text-gray-500" /><span className="text-sm">{data.location}</span>
            </div>
          )}
          {data.calendly && (
            <a href={data.calendly} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 p-4 rounded-2xl bg-[#141414] border border-white/5 text-white hover:border-white/10 transition-all">
              <Calendar className="w-5 h-5 text-[#7C3AED]" /><span className="text-sm">Prendre rendez-vous</span>
            </a>
          )}
        </div>

        {/* Bio */}
        {data.bio && (
          <div className="p-4 rounded-2xl bg-[#141414] border border-white/5 mb-6">
            <p className="text-sm text-gray-300 leading-relaxed">{data.bio}</p>
          </div>
        )}

        {/* Social networks */}
        {socials.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-6">
            {socials.map(([network, handle]) => {
              const baseUrl = SOCIAL_URLS[network];
              const href = handle.startsWith("http") ? handle : baseUrl ? baseUrl + handle : handle;
              return (
                <a key={network} href={href} target="_blank" rel="noopener noreferrer"
                  className="px-4 py-2.5 rounded-xl bg-[#141414] border border-white/5 text-sm text-gray-300 hover:text-white hover:border-[#7C3AED]/30 transition-all">
                  {network}
                </a>
              );
            })}
          </div>
        )}

        <p className="text-center text-xs text-gray-700 mt-8">Powered by QR Drop</p>
      </div>
    </div>
  );
}
