"use client";

import { useEffect, useState } from "react";
import { collection, query, where, orderBy, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/lib/AuthContext";
import { Plus, QrCode, ExternalLink } from "lucide-react";

interface QRDoc {
  id: string;
  url: string;
  design: {
    fgColor: string;
    moduleStyle: string;
    centerEmoji: string;
    title: string;
    subtitle: string;
  };
  scans: number;
  createdAt: number;
}

interface DashboardProps {
  onNew: () => void;
}

export default function Dashboard({ onNew }: DashboardProps) {
  const { user } = useAuth();
  const [qrcodes, setQrcodes] = useState<QRDoc[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const q = query(
      collection(db, "qrcodes"),
      where("userId", "==", user.uid),
      orderBy("createdAt", "desc")
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as QRDoc[];
      setQrcodes(docs);
      setLoading(false);
    });
    return unsubscribe;
  }, [user]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-56px)]">
        <div className="w-8 h-8 border-2 border-[#7C3AED] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto px-4 py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-xl font-bold text-white">Mes QR codes</h2>
          <p className="text-sm text-gray-500">{qrcodes.length} QR code{qrcodes.length > 1 ? "s" : ""}</p>
        </div>
        <button
          onClick={onNew}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-sm font-semibold transition-all"
        >
          <Plus className="w-4 h-4" />
          Nouveau
        </button>
      </div>

      {qrcodes.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mb-4">
            <QrCode className="w-8 h-8 text-gray-600" />
          </div>
          <p className="text-gray-400 mb-1">Aucun QR code</p>
          <p className="text-sm text-gray-600">Creez votre premier QR code pour le retrouver ici</p>
        </div>
      ) : (
        <div className="space-y-3">
          {qrcodes.map((qr) => (
            <div
              key={qr.id}
              className="flex items-center gap-4 p-4 rounded-2xl bg-[#141414] border border-white/5"
            >
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
                style={{ backgroundColor: qr.design.fgColor + "20" }}
              >
                <QrCode className="w-6 h-6" style={{ color: qr.design.fgColor }} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-white truncate">
                  {qr.design.title || qr.url}
                </p>
                <p className="text-xs text-gray-500">
                  {qr.scans} scan{qr.scans !== 1 ? "s" : ""} &middot;{" "}
                  {new Date(qr.createdAt).toLocaleDateString("fr-FR")}
                </p>
              </div>
              <a
                href={qr.url}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 rounded-lg hover:bg-white/5 transition-all"
              >
                <ExternalLink className="w-4 h-4 text-gray-500" />
              </a>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
