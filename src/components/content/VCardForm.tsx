"use client";

import { useRef } from "react";
import { Upload } from "lucide-react";
import type { ContentData } from "@/lib/types";

interface Props {
  data: ContentData;
  onChange: (d: Partial<ContentData>) => void;
}

const SOCIALS = [
  "LinkedIn", "X", "Instagram", "YouTube", "TikTok", "Discord",
  "WhatsApp", "Telegram", "Twitch", "GitHub", "Behance", "Dribbble",
  "Pinterest", "Snapchat",
];

const input = "w-full bg-[#141414] border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder-gray-600 focus:outline-none focus:border-[#7C3AED]/50 transition-all";
const label = "text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 block";

export default function VCardForm({ data, onChange }: Props) {
  const photoRef = useRef<HTMLInputElement>(null);

  const handlePhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => onChange({ photo: ev.target?.result as string });
    reader.readAsDataURL(file);
  };

  const setSocial = (network: string, value: string) => {
    onChange({ socials: { ...(data.socials || {}), [network]: value } });
  };

  return (
    <div className="space-y-5">
      {/* Photo */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => photoRef.current?.click()}
          className="w-16 h-16 rounded-2xl bg-[#141414] border border-white/10 flex items-center justify-center overflow-hidden shrink-0"
        >
          {data.photo ? (
            <img src={data.photo} alt="" className="w-full h-full object-cover" />
          ) : (
            <Upload className="w-5 h-5 text-gray-500" />
          )}
        </button>
        <div>
          <p className="text-sm text-white">Photo / Logo</p>
          <p className="text-xs text-gray-600">Apparaitra sur la carte de visite</p>
        </div>
        <input ref={photoRef} type="file" accept="image/*" className="hidden" onChange={handlePhoto} />
      </div>

      {/* Identity */}
      <div>
        <span className={label}>Identite</span>
        <div className="grid grid-cols-2 gap-2">
          <input className={input} placeholder="Prenom" value={data.firstName || ""} onChange={(e) => onChange({ firstName: e.target.value })} />
          <input className={input} placeholder="Nom" value={data.lastName || ""} onChange={(e) => onChange({ lastName: e.target.value })} />
          <input className={input} placeholder="Titre / Poste" value={data.jobTitle || ""} onChange={(e) => onChange({ jobTitle: e.target.value })} />
          <input className={input} placeholder="Entreprise" value={data.company || ""} onChange={(e) => onChange({ company: e.target.value })} />
        </div>
        <input className={`${input} mt-2`} placeholder="Ville / Pays" value={data.location || ""} onChange={(e) => onChange({ location: e.target.value })} />
      </div>

      {/* Contact */}
      <div>
        <span className={label}>Contact</span>
        <div className="space-y-2">
          <input className={input} type="email" placeholder="Email pro" value={data.emailPro || ""} onChange={(e) => onChange({ emailPro: e.target.value })} />
          <input className={input} type="email" placeholder="Email perso" value={data.emailPerso || ""} onChange={(e) => onChange({ emailPerso: e.target.value })} />
          <div className="grid grid-cols-2 gap-2">
            <input className={input} type="tel" placeholder="Mobile" value={data.mobile || ""} onChange={(e) => onChange({ mobile: e.target.value })} />
            <input className={input} type="tel" placeholder="Bureau" value={data.office || ""} onChange={(e) => onChange({ office: e.target.value })} />
          </div>
          <input className={input} type="url" placeholder="Site web" value={data.website || ""} onChange={(e) => onChange({ website: e.target.value })} />
          <input className={input} type="url" placeholder="Calendly / Lien RDV" value={data.calendly || ""} onChange={(e) => onChange({ calendly: e.target.value })} />
        </div>
      </div>

      {/* Socials */}
      <div>
        <span className={label}>Reseaux sociaux</span>
        <div className="flex flex-wrap gap-2 mb-3">
          {SOCIALS.map((s) => {
            const hasValue = !!(data.socials?.[s]);
            return (
              <button
                key={s}
                onClick={() => {
                  if (!hasValue) setSocial(s, "https://");
                }}
                className={`px-3 py-1.5 rounded-lg text-xs border transition-all ${
                  hasValue
                    ? "bg-[#7C3AED]/15 border-[#7C3AED]/50 text-white"
                    : "bg-[#141414] border-white/5 text-gray-500 hover:border-white/10"
                }`}
              >
                {s}
              </button>
            );
          })}
        </div>
        <div className="space-y-2">
          {SOCIALS.filter((s) => data.socials?.[s] !== undefined).map((s) => (
            <div key={s} className="flex gap-2">
              <span className="text-xs text-gray-500 w-20 pt-3 shrink-0">{s}</span>
              <input
                className={`${input} flex-1`}
                placeholder={`Lien ${s}`}
                value={data.socials?.[s] || ""}
                onChange={(e) => setSocial(s, e.target.value)}
              />
              <button
                onClick={() => {
                  const copy = { ...(data.socials || {}) };
                  delete copy[s];
                  onChange({ socials: copy });
                }}
                className="text-xs text-gray-600 hover:text-red-400 pt-3"
              >
                x
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Extra */}
      <div>
        <span className={label}>Informations supplementaires</span>
        <div className="space-y-2">
          <input className={input} placeholder="IBAN" value={data.iban || ""} onChange={(e) => onChange({ iban: e.target.value })} />
          <textarea
            className={`${input} resize-none h-20`}
            placeholder="Bio (160 car. max)"
            maxLength={160}
            value={data.bio || ""}
            onChange={(e) => onChange({ bio: e.target.value })}
          />
          <input className={input} placeholder="Slogan / Tagline" value={data.tagline || ""} onChange={(e) => onChange({ tagline: e.target.value })} />
        </div>
      </div>
    </div>
  );
}
