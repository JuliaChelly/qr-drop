"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { collection, query, where, getDocs, updateDoc, increment } from "firebase/firestore";
import { db } from "@/lib/firebase";

export default function RedirectPage() {
  const params = useParams();
  const code = params.code as string;
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!code) return;

    async function redirect() {
      try {
        const q = query(collection(db, "redirects"), where("shortCode", "==", code));
        const snap = await getDocs(q);
        if (snap.empty) {
          setError(true);
          return;
        }
        const doc = snap.docs[0];
        const data = doc.data();

        // Increment scan count
        await updateDoc(doc.ref, { scans: increment(1) });

        // Also increment on the qrcodes collection
        const qrQuery = query(collection(db, "qrcodes"), where("shortCode", "==", code));
        const qrSnap = await getDocs(qrQuery);
        if (!qrSnap.empty) {
          await updateDoc(qrSnap.docs[0].ref, { scans: increment(1) });
        }

        // Smart redirect for app downloads
        if (data.appStoreUrl && data.playStoreUrl) {
          const isIOS = /iPhone|iPad|iPod/i.test(navigator.userAgent);
          window.location.href = isIOS ? data.appStoreUrl : data.playStoreUrl;
          return;
        }

        window.location.href = data.targetUrl;
      } catch {
        setError(true);
      }
    }

    redirect();
  }, [code]);

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "#0A0A0A" }}>
        <div className="text-center">
          <p className="text-2xl font-bold text-white mb-2">QR introuvable</p>
          <p className="text-gray-500 text-sm">Ce lien n&apos;existe pas ou a expire.</p>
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
