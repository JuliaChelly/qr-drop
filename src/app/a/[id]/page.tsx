"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { collection, query, where, getDocs, updateDoc, increment } from "firebase/firestore";
import { db } from "@/lib/firebase";

export default function AppRedirectPage() {
  const params = useParams();
  const id = params.id as string;
  const [error, setError] = useState(false);
  const [appData, setAppData] = useState<{ name?: string; appStoreUrl?: string; playStoreUrl?: string } | null>(null);

  useEffect(() => {
    if (!id) return;

    async function redirect() {
      try {
        const q = query(collection(db, "qrcodes"), where("appShortId", "==", id));
        const snap = await getDocs(q);
        if (snap.empty) { setError(true); return; }

        const doc = snap.docs[0];
        const content = doc.data().content || {};
        const appStore = content.appStoreUrl || "";
        const playStore = content.playStoreUrl || "";

        // Increment scans
        await updateDoc(doc.ref, { scans: increment(1) });

        // Smart device detection
        const ua = navigator.userAgent;
        const isIOS = /iPhone|iPad|iPod/i.test(ua);
        const isAndroid = /Android/i.test(ua);

        if (isIOS && appStore) {
          window.location.href = appStore;
        } else if (isAndroid && playStore) {
          window.location.href = playStore;
        } else if (appStore && playStore) {
          // Desktop or unknown — show both options
          setAppData({ name: content.appName, appStoreUrl: appStore, playStoreUrl: playStore });
        } else {
          window.location.href = appStore || playStore;
        }
      } catch {
        setError(true);
      }
    }

    redirect();
  }, [id]);

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "#0A0A0A" }}>
        <div className="text-center">
          <p className="text-2xl font-bold text-white mb-2">App introuvable</p>
          <p className="text-gray-500 text-sm">Ce lien n&apos;existe pas.</p>
        </div>
      </div>
    );
  }

  if (appData) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4" style={{ background: "#0A0A0A" }}>
        <div className="max-w-sm w-full text-center">
          <h1 className="text-xl font-bold text-white mb-2">{appData.name || "Telecharger l'app"}</h1>
          <p className="text-gray-500 text-sm mb-8">Choisissez votre plateforme</p>
          <div className="space-y-3">
            {appData.appStoreUrl && (
              <a href={appData.appStoreUrl}
                className="flex items-center justify-center gap-2 w-full py-4 rounded-2xl bg-[#141414] border border-white/10 text-white font-medium hover:border-white/20 transition-all">
                App Store (iOS)
              </a>
            )}
            {appData.playStoreUrl && (
              <a href={appData.playStoreUrl}
                className="flex items-center justify-center gap-2 w-full py-4 rounded-2xl bg-[#141414] border border-white/10 text-white font-medium hover:border-white/20 transition-all">
                Play Store (Android)
              </a>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: "#0A0A0A" }}>
      <div className="text-center">
        <div className="w-8 h-8 border-2 border-[#7C3AED] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-gray-400 text-sm">Redirection...</p>
      </div>
    </div>
  );
}
