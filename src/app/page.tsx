"use client";

import { useState } from "react";
import { collection, addDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/lib/AuthContext";
import Header from "@/components/Header";
import Landing from "@/components/steps/Landing";
import Usage from "@/components/steps/Usage";
import Content from "@/components/steps/Content";
import Design from "@/components/steps/Design";
import Result from "@/components/steps/Result";
import Dashboard from "@/components/steps/Dashboard";

export default function Home() {
  const { user } = useAuth();
  const [step, setStep] = useState(0);
  const [credits, setCredits] = useState(3);

  // Step 1 - Usage
  const [usage, setUsage] = useState("");

  // Step 2 - Content
  const [contentType, setContentType] = useState("");
  const [link, setLink] = useState("");
  const [file, setFile] = useState<File | null>(null);

  // Step 3 - Design
  const [fgColor, setFgColor] = useState("#7C3AED");
  const [moduleStyle, setModuleStyle] = useState("square");
  const [centerEmoji, setCenterEmoji] = useState("");
  const [centerImage, setCenterImage] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");

  // Firestore save status
  const [saved, setSaved] = useState(false);

  const handleNew = () => {
    setStep(0);
    setUsage("");
    setContentType("");
    setLink("");
    setFile(null);
    setFgColor("#7C3AED");
    setModuleStyle("square");
    setCenterEmoji("");
    setCenterImage(null);
    setTitle("");
    setSubtitle("");
    setSaved(false);
  };

  const handleDownload = () => {
    if (credits > 0) {
      setCredits((c) => c - 1);
    }
  };

  const handleGenerate = (fileUrl?: string) => {
    if (fileUrl) {
      setLink(fileUrl);
    }
    setStep(3);
  };

  const qrValue = link || (file ? file.name : "https://qr-drop.com");

  // Save QR code to Firestore
  const handlePreview = async () => {
    setStep(4);
    if (user && !saved) {
      try {
        await addDoc(collection(db, "qrcodes"), {
          userId: user.uid,
          url: qrValue,
          design: {
            fgColor,
            moduleStyle,
            centerEmoji,
            title,
            subtitle,
          },
          scans: 0,
          createdAt: Date.now(),
        });
        setSaved(true);
      } catch {
        // Silent fail — QR is still shown
      }
    }
  };

  return (
    <main className="min-h-screen" style={{ background: "#0A0A0A" }}>
      <Header step={step} totalSteps={4} credits={credits} />

      {step === 0 && (
        <Landing onStart={() => setStep(1)} onDashboard={() => setStep(5)} />
      )}

      {step === 1 && (
        <Usage
          selected={usage}
          onSelect={setUsage}
          onContinue={() => setStep(2)}
        />
      )}

      {step === 2 && (
        <Content
          contentType={contentType}
          onSelectType={setContentType}
          link={link}
          onLinkChange={setLink}
          file={file}
          onFileChange={setFile}
          onBack={() => setStep(1)}
          onGenerate={handleGenerate}
        />
      )}

      {step === 3 && (
        <Design
          link={qrValue}
          fgColor={fgColor}
          onFgColorChange={setFgColor}
          moduleStyle={moduleStyle}
          onModuleStyleChange={setModuleStyle}
          centerEmoji={centerEmoji}
          onCenterEmojiChange={setCenterEmoji}
          centerImage={centerImage}
          onCenterImageChange={setCenterImage}
          title={title}
          onTitleChange={setTitle}
          subtitle={subtitle}
          onSubtitleChange={setSubtitle}
          onBack={() => setStep(2)}
          onPreview={handlePreview}
        />
      )}

      {step === 4 && (
        <Result
          link={qrValue}
          fgColor={fgColor}
          moduleStyle={moduleStyle}
          centerEmoji={centerEmoji}
          centerImage={centerImage}
          title={title}
          subtitle={subtitle}
          credits={credits}
          onDownload={handleDownload}
          onEdit={() => setStep(3)}
          onNew={handleNew}
        />
      )}

      {step === 5 && <Dashboard onNew={handleNew} />}
    </main>
  );
}
