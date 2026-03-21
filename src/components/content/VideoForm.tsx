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

const platforms = ["YouTube", "Vimeo", "TikTok", "Instagram", "Drive", "Autre"];
const input = "w-full bg-[#141414] border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder-gray-600 focus:outline-none focus:border-[#7C3AED]/50 transition-all";

export default function VideoForm({ data, onChange }: Props) {
  const { user } = useAuth();
  const [tab, setTab] = useState<"link" | "upload">("link");
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const handleUpload = async (file: File) => {
    if (file.size > 100 * 1024 * 1024) {
      setError("Fichier trop volumineux. Maximum : 100 MB.");
      return;
    }
    setUploading(true);
    setProgress(0);
    setError("");
    try {
      const userId = user?.uid || "anonymous";
      const path = `videos/${userId}/${Date.now()}_${file.name}`;
      const storageRef = ref(storage, path);
      const task = uploadBytesResumable(storageRef, file, { contentType: file.type });
      await new Promise<void>((resolve, reject) => {
        task.on("state_changed",
          (s) => setProgress(Math.round((s.bytesTransferred / s.totalBytes) * 100)),
          reject, resolve
        );
      });
      const url = await getDownloadURL(storageRef);
      onChange({ videoFileUrl: url });
    } catch {
      setError("Erreur lors de l'upload.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex gap-1 p-1 bg-[#141414] rounded-xl">
        {(["link", "upload"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all ${
              tab === t ? "bg-[#7C3AED] text-white" : "text-gray-400"
            }`}
          >
            {t === "link" ? "Lien video" : "Upload"}
          </button>
        ))}
      </div>

      {tab === "link" ? (
        <>
          <div className="flex flex-wrap gap-2">
            {platforms.map((p) => (
              <span key={p} className="px-3 py-1.5 rounded-lg text-xs bg-[#141414] border border-white/5 text-gray-500">
                {p}
              </span>
            ))}
          </div>
          <input
            className={input}
            type="url"
            placeholder="https://youtube.com/watch?v=..."
            value={data.videoUrl || ""}
            onChange={(e) => onChange({ videoUrl: e.target.value })}
          />
        </>
      ) : (
        <>
          <div
            onClick={() => !uploading && fileRef.current?.click()}
            className="flex flex-col items-center gap-3 p-6 rounded-xl border-2 border-dashed border-white/10 bg-[#141414] cursor-pointer hover:border-white/20 transition-all"
          >
            {uploading ? <Loader2 className="w-6 h-6 text-[#7C3AED] animate-spin" /> : <Upload className="w-6 h-6 text-gray-500" />}
            {data.videoFileUrl ? (
              <p className="text-xs text-emerald-400">Video uploadee</p>
            ) : uploading ? (
              <p className="text-xs text-[#7C3AED]">Upload {progress}%</p>
            ) : (
              <p className="text-xs text-gray-500">MP4, MOV, AVI, WebM — max 100 MB</p>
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
            accept="video/mp4,video/quicktime,video/x-msvideo,video/webm,.mp4,.mov,.avi,.webm"
            className="hidden"
            onChange={(e) => e.target.files?.[0] && handleUpload(e.target.files[0])}
          />
          {error && <p className="text-xs text-red-400">{error}</p>}
        </>
      )}
    </div>
  );
}
