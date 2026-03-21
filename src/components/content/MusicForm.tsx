"use client";

import { useState, useRef } from "react";
import { Upload, Loader2 } from "lucide-react";
import { ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";
import { storage } from "@/lib/firebase";
import { useAuth } from "@/lib/AuthContext";
import type { ContentData } from "@/lib/types";

interface Props {
  data: ContentData;
  onChange: (d: Partial<ContentData>) => void;
}

const platforms = [
  { id: "spotify", label: "Spotify", color: "#1DB954" },
  { id: "apple", label: "Apple Music", color: "#FC3C44" },
  { id: "youtube", label: "YouTube", color: "#FF0000" },
  { id: "deezer", label: "Deezer", color: "#A238FF" },
  { id: "soundcloud", label: "SoundCloud", color: "#FF5500" },
  { id: "podcast", label: "Podcast", color: "#8B5CF6" },
];

const input = "w-full bg-[#141414] border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder-gray-600 focus:outline-none focus:border-[#7C3AED]/50 transition-all";

export default function MusicForm({ data, onChange }: Props) {
  const { user } = useAuth();
  const [tab, setTab] = useState<"link" | "upload">("link");
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const handleUpload = async (file: File) => {
    if (file.size > 50 * 1024 * 1024) {
      setError("Fichier trop volumineux. Maximum : 50 MB.");
      return;
    }
    setUploading(true);
    setProgress(0);
    setError("");
    try {
      const userId = user?.uid || "anonymous";
      const path = `music/${userId}/${Date.now()}_${file.name}`;
      const storageRef = ref(storage, path);
      const task = uploadBytesResumable(storageRef, file, { contentType: file.type });
      await new Promise<void>((resolve, reject) => {
        task.on("state_changed",
          (s) => setProgress(Math.round((s.bytesTransferred / s.totalBytes) * 100)),
          reject, resolve
        );
      });
      const url = await getDownloadURL(storageRef);
      onChange({ musicFileUrl: url });
    } catch {
      setError("Erreur lors de l'upload.");
    } finally {
      setUploading(false);
    }
  };

  const tabBtn = (id: string, label: string) => (
    <button
      onClick={() => setTab(id as "link" | "upload")}
      className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all ${
        tab === id ? "bg-[#7C3AED] text-white" : "text-gray-400 hover:text-gray-300"
      }`}
    >
      {label}
    </button>
  );

  return (
    <div className="space-y-5">
      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-[#141414] rounded-xl">
        {tabBtn("link", "Lien plateforme")}
        {tabBtn("upload", "Upload audio")}
      </div>

      {tab === "link" ? (
        <>
          {/* Platform select */}
          <div className="flex flex-wrap gap-2">
            {platforms.map((p) => (
              <button
                key={p.id}
                onClick={() => onChange({ musicPlatform: p.id })}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                  data.musicPlatform === p.id
                    ? "border-[#7C3AED]/50 text-white"
                    : "bg-[#141414] border-white/5 text-gray-500 hover:border-white/10"
                }`}
                style={data.musicPlatform === p.id ? { backgroundColor: p.color + "20" } : {}}
              >
                {p.label}
              </button>
            ))}
          </div>
          <input
            className={input}
            type="url"
            placeholder="Lien Spotify, Apple Music, YouTube..."
            value={data.musicUrl || ""}
            onChange={(e) => onChange({ musicUrl: e.target.value })}
          />
        </>
      ) : (
        <>
          <div
            onClick={() => !uploading && fileRef.current?.click()}
            className="flex flex-col items-center gap-3 p-6 rounded-xl border-2 border-dashed border-white/10 bg-[#141414] cursor-pointer hover:border-white/20 transition-all"
          >
            {uploading ? (
              <Loader2 className="w-6 h-6 text-[#7C3AED] animate-spin" />
            ) : (
              <Upload className="w-6 h-6 text-gray-500" />
            )}
            {data.musicFileUrl ? (
              <p className="text-xs text-emerald-400">Audio uploade avec succes</p>
            ) : uploading ? (
              <p className="text-xs text-[#7C3AED]">Upload {progress}%</p>
            ) : (
              <p className="text-xs text-gray-500">MP3, WAV, AAC, FLAC — max 50 MB</p>
            )}
          </div>
          {uploading && (
            <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
              <div className="h-full bg-[#7C3AED] rounded-full transition-all" style={{ width: `${progress}%` }} />
            </div>
          )}
          <input
            ref={fileRef}
            type="file"
            accept="audio/*,.mp3,.wav,.aac,.flac"
            className="hidden"
            onChange={(e) => e.target.files?.[0] && handleUpload(e.target.files[0])}
          />
          {error && <p className="text-xs text-red-400">{error}</p>}
        </>
      )}

      {/* Title / Artist */}
      <div className="grid grid-cols-2 gap-2">
        <input className={input} placeholder="Titre" value={data.musicTitle || ""} onChange={(e) => onChange({ musicTitle: e.target.value })} />
        <input className={input} placeholder="Artiste" value={data.musicArtist || ""} onChange={(e) => onChange({ musicArtist: e.target.value })} />
      </div>
    </div>
  );
}
