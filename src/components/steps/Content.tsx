"use client";

import { useState, useRef } from "react";
import { Upload, ArrowLeft, Loader2 } from "lucide-react";
import { ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";
import { storage } from "@/lib/firebase";
import { useAuth } from "@/lib/AuthContext";

interface ContentProps {
  contentType: string;
  onSelectType: (type: string) => void;
  link: string;
  onLinkChange: (link: string) => void;
  file: File | null;
  onFileChange: (file: File | null) => void;
  onBack: () => void;
  onGenerate: (fileUrl?: string) => void;
}

const MAX_FILE_SIZE = 100 * 1024 * 1024; // 100 MB

const ACCEPTED_TYPES = [
  "image/*",
  "video/mp4",
  "video/quicktime",
  "video/x-msvideo",
  "video/webm",
  "audio/*",
  "application/pdf",
  ".mp4,.mov,.avi,.webm",
].join(",");

const contentTypes = [
  { id: "photos", emoji: "\uD83D\uDCF7", label: "Photos" },
  { id: "videos", emoji: "\uD83C\uDFA5", label: "Videos" },
  { id: "musique", emoji: "\uD83C\uDFB6", label: "Musique" },
  { id: "textes", emoji: "\uD83D\uDCDD", label: "Textes" },
  { id: "fichiers", emoji: "\uD83D\uDCC1", label: "Fichiers" },
  { id: "lien", emoji: "\uD83D\uDD17", label: "Lien" },
];

function formatSize(bytes: number): string {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function Content({
  contentType,
  onSelectType,
  link,
  onLinkChange,
  file,
  onFileChange,
  onBack,
  onGenerate,
}: ContentProps) {
  const { user } = useAuth();
  const [tab, setTab] = useState<"link" | "upload">("link");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadError, setUploadError] = useState("");

  const validateFile = (f: File): string | null => {
    if (f.size > MAX_FILE_SIZE) {
      return `Fichier trop volumineux (${formatSize(f.size)}). Maximum : 100 MB.`;
    }
    return null;
  };

  const handleFileSelect = (f: File | null) => {
    setUploadError("");
    if (f) {
      const err = validateFile(f);
      if (err) {
        setUploadError(err);
        return;
      }
    }
    onFileChange(f);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile) handleFileSelect(droppedFile);
  };

  const canGenerate = tab === "link" ? link.trim().length > 0 : file !== null;

  const handleGenerate = async () => {
    if (tab === "link") {
      onGenerate();
      return;
    }
    if (!file) return;

    const err = validateFile(file);
    if (err) { setUploadError(err); return; }

    setUploading(true);
    setUploadProgress(0);
    setUploadError("");

    try {
      const userId = user?.uid || "anonymous";
      const filePath = `uploads/${userId}/${Date.now()}_${file.name}`;
      const storageRef = ref(storage, filePath);

      // Determine content type for proper browser playback
      const metadata: { contentType?: string } = {};
      if (file.type) metadata.contentType = file.type;

      const uploadTask = uploadBytesResumable(storageRef, file, metadata);

      await new Promise<void>((resolve, reject) => {
        uploadTask.on(
          "state_changed",
          (snapshot) => {
            const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
            setUploadProgress(Math.round(progress));
          },
          (error) => reject(error),
          () => resolve()
        );
      });

      const downloadURL = await getDownloadURL(storageRef);
      onGenerate(downloadURL);
    } catch {
      setUploadError("Erreur lors de l'upload. Reessayez.");
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  const isVideo = file?.type?.startsWith("video/");

  return (
    <div className="max-w-lg mx-auto px-4 py-10">
      <div className="text-center mb-8">
        <h2 className="text-xl font-bold text-white mb-2">
          Quel contenu voulez-vous partager ?
        </h2>
        <p className="text-sm text-gray-500">
          Selectionnez le type puis ajoutez votre contenu
        </p>
      </div>

      {/* Content type grid */}
      <div className="grid grid-cols-3 gap-2.5 mb-8">
        {contentTypes.map((ct) => (
          <button
            key={ct.id}
            onClick={() => onSelectType(ct.id)}
            className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border transition-all ${
              contentType === ct.id
                ? "bg-[#7C3AED]/15 border-[#7C3AED]/50"
                : "bg-[#141414] border-white/5 hover:border-white/10"
            }`}
          >
            <span className="text-xl">{ct.emoji}</span>
            <span className="text-xs text-gray-400">{ct.label}</span>
          </button>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-[#141414] rounded-xl mb-5">
        <button
          onClick={() => setTab("link")}
          className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all ${
            tab === "link"
              ? "bg-[#7C3AED] text-white"
              : "text-gray-400 hover:text-gray-300"
          }`}
        >
          Coller un lien
        </button>
        <button
          onClick={() => setTab("upload")}
          className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all ${
            tab === "upload"
              ? "bg-[#7C3AED] text-white"
              : "text-gray-400 hover:text-gray-300"
          }`}
        >
          Uploader
        </button>
      </div>

      {/* Tab content */}
      {tab === "link" ? (
        <input
          type="text"
          value={link}
          onChange={(e) => onLinkChange(e.target.value)}
          placeholder="Google Photos, YouTube, Google Drive, Spotify..."
          className="w-full bg-[#141414] border border-white/10 rounded-xl px-4 py-3.5 text-white text-sm placeholder-gray-600 focus:outline-none focus:border-[#7C3AED]/50 transition-all mb-5"
        />
      ) : (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          onClick={() => !uploading && fileInputRef.current?.click()}
          className={`flex flex-col items-center justify-center gap-3 p-8 rounded-xl border-2 border-dashed cursor-pointer transition-all mb-5 ${
            isDragging
              ? "border-[#7C3AED] bg-[#7C3AED]/10"
              : "border-white/10 bg-[#141414] hover:border-white/20"
          }`}
        >
          <Upload className="w-8 h-8 text-gray-500" />
          {file ? (
            <div className="text-center">
              <p className="text-sm text-white">{file.name}</p>
              <p className="text-xs text-gray-500 mt-1">
                {formatSize(file.size)}
                {isVideo && " — Video"}
              </p>
            </div>
          ) : (
            <>
              <p className="text-sm text-gray-400">
                Glissez votre fichier ici
              </p>
              <p className="text-xs text-gray-600">
                Photos, videos (mp4, mov, avi, webm), musique, fichiers
              </p>
              <p className="text-xs text-gray-600">Max 100 MB</p>
            </>
          )}
          <input
            ref={fileInputRef}
            type="file"
            accept={ACCEPTED_TYPES}
            className="hidden"
            onChange={(e) => handleFileSelect(e.target.files?.[0] || null)}
          />
        </div>
      )}

      {/* Upload progress bar */}
      {uploading && (
        <div className="mb-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-gray-400">Upload en cours...</span>
            <span className="text-xs font-medium text-[#7C3AED]">{uploadProgress}%</span>
          </div>
          <div className="h-2 bg-white/5 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#7C3AED] rounded-full transition-all duration-300 ease-out"
              style={{ width: `${uploadProgress}%` }}
            />
          </div>
          {file && (
            <p className="text-xs text-gray-600 mt-1.5">
              {formatSize(file.size * uploadProgress / 100)} / {formatSize(file.size)}
            </p>
          )}
        </div>
      )}

      {/* Upload error */}
      {uploadError && (
        <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 mb-5">
          <p className="text-xs text-red-400">{uploadError}</p>
        </div>
      )}

      {/* Tip */}
      <div className="p-3 rounded-xl bg-[#7C3AED]/5 border border-[#7C3AED]/10 mb-8">
        <p className="text-xs text-gray-400">
          <span className="text-[#7C3AED] font-medium">Astuce :</span>{" "}
          {tab === "upload"
            ? "Les videos uploadees seront lisibles directement dans le navigateur via le QR code."
            : "Utilisez un lien public pour que tout le monde puisse y acceder via le QR code."
          }
        </p>
      </div>

      {/* Buttons */}
      <div className="flex gap-3">
        <button
          onClick={onBack}
          disabled={uploading}
          className="flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-[#141414] border border-white/5 text-gray-400 hover:text-white hover:border-white/10 transition-all disabled:opacity-30"
        >
          <ArrowLeft className="w-4 h-4" />
          Retour
        </button>
        <button
          onClick={handleGenerate}
          disabled={!canGenerate || uploading}
          className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white font-semibold transition-all disabled:opacity-30 disabled:cursor-not-allowed shadow-[0_0_20px_rgba(124,58,237,0.3)]"
        >
          {uploading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Upload {uploadProgress}%
            </>
          ) : (
            "Generer le QR code"
          )}
        </button>
      </div>
    </div>
  );
}
