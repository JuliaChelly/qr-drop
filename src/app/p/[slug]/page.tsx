"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { LinkItem } from "@/lib/types";

interface PageData {
  links: LinkItem[];
  style: string;
  title?: string;
  subtitle?: string;
  photo?: string;
}

export default function LinksPage() {
  const params = useParams();
  const slug = params.slug as string;
  const [pageData, setPageData] = useState<PageData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!slug) return;

    async function loadPage() {
      try {
        const q = query(collection(db, "qrcodes"), where("content.linksSlug", "==", slug));
        const snap = await getDocs(q);
        if (snap.empty) {
          setError(true);
          setLoading(false);
          return;
        }
        const data = snap.docs[0].data();
        setPageData({
          links: data.content?.links || [],
          style: data.content?.linksStyle || "dark",
          title: data.design?.title,
          subtitle: data.design?.subtitle,
          photo: data.content?.photo,
        });
      } catch {
        setError(true);
      } finally {
        setLoading(false);
      }
    }

    loadPage();
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "#0A0A0A" }}>
        <div className="w-8 h-8 border-2 border-[#7C3AED] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !pageData) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "#0A0A0A" }}>
        <div className="text-center">
          <p className="text-2xl font-bold text-white mb-2">Page introuvable</p>
          <p className="text-gray-500 text-sm">Cette page n&apos;existe pas.</p>
        </div>
      </div>
    );
  }

  const isDark = pageData.style === "dark" || pageData.style === "gradient" || pageData.style === "photo";
  const textColor = isDark ? "#fff" : "#000";
  const bgStyle =
    pageData.style === "light" ? { background: "#F5F5F5" } :
    pageData.style === "gradient" ? { background: "linear-gradient(135deg, #7C3AED, #EC4899)" } :
    { background: "#0A0A0A" };

  return (
    <div className="min-h-screen flex flex-col items-center px-4 py-12" style={bgStyle}>
      {pageData.photo && (
        <img src={pageData.photo} alt="" className="w-20 h-20 rounded-full mb-4 border-2 border-white/20 object-cover" />
      )}

      {pageData.title && (
        <h1 className="text-xl font-bold mb-1" style={{ color: textColor }}>{pageData.title}</h1>
      )}
      {pageData.subtitle && (
        <p className="text-sm mb-8 opacity-60" style={{ color: textColor }}>{pageData.subtitle}</p>
      )}

      <div className="w-full max-w-md space-y-3">
        {pageData.links.filter((l) => l.url).map((link, i) => (
          <a
            key={i}
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 w-full px-5 py-3.5 rounded-2xl transition-all hover:scale-[1.02] active:scale-[0.98]"
            style={{
              background: isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.05)",
              backdropFilter: "blur(10px)",
              border: `1px solid ${isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.05)"}`,
              color: textColor,
            }}
          >
            <span className="text-lg">{link.emoji}</span>
            <span className="font-medium text-sm">{link.title || link.url}</span>
          </a>
        ))}
      </div>

      <p className="mt-12 text-xs opacity-30" style={{ color: textColor }}>
        Powered by QR Drop
      </p>
    </div>
  );
}
