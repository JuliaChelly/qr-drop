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
import type { EyeStyle, GradientType } from "@/components/QRRenderer";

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
  const [fgColor2, setFgColor2] = useState("#EC4899");
  const [gradientType, setGradientType] = useState<GradientType>("none");
  const [moduleStyle, setModuleStyle] = useState("square");
  const [eyeStyle, setEyeStyle] = useState<EyeStyle>("square");
  const [eyeColor, setEyeColor] = useState("");
  const [centerEmoji, setCenterEmoji] = useState("");
  const [centerImage, setCenterImage] = useState<string | null>(null);
  const [bgImage, setBgImage] = useState<string | null>(null);
  const [bgImageOpacity, setBgImageOpacity] = useState(0.2);
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");

  // Result
  const [animation, setAnimation] = useState<"none" | "shimmer" | "pulse" | "glow">("none");
  const [saved, setSaved] = useState(false);

  const handleNew = () => {
    setStep(0);
    setUsage("");
    setContentType("");
    setLink("");
    setFile(null);
    setFgColor("#7C3AED");
    setFgColor2("#EC4899");
    setGradientType("none");
    setModuleStyle("square");
    setEyeStyle("square");
    setEyeColor("");
    setCenterEmoji("");
    setCenterImage(null);
    setBgImage(null);
    setBgImageOpacity(0.2);
    setTitle("");
    setSubtitle("");
    setAnimation("none");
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

  const handlePreview = async () => {
    setStep(4);
    if (user && !saved) {
      try {
        await addDoc(collection(db, "qrcodes"), {
          userId: user.uid,
          url: qrValue,
          design: {
            fgColor,
            fgColor2,
            gradientType,
            moduleStyle,
            eyeStyle,
            eyeColor,
            centerEmoji,
            title,
            subtitle,
          },
          scans: 0,
          createdAt: Date.now(),
        });
        setSaved(true);
      } catch {
        // Silent fail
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
          fgColor2={fgColor2}
          onFgColor2Change={setFgColor2}
          gradientType={gradientType}
          onGradientTypeChange={setGradientType}
          moduleStyle={moduleStyle}
          onModuleStyleChange={setModuleStyle}
          eyeStyle={eyeStyle}
          onEyeStyleChange={setEyeStyle}
          eyeColor={eyeColor}
          onEyeColorChange={setEyeColor}
          centerEmoji={centerEmoji}
          onCenterEmojiChange={setCenterEmoji}
          centerImage={centerImage}
          onCenterImageChange={setCenterImage}
          bgImage={bgImage}
          onBgImageChange={setBgImage}
          bgImageOpacity={bgImageOpacity}
          onBgImageOpacityChange={setBgImageOpacity}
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
          fgColor2={fgColor2}
          gradientType={gradientType}
          moduleStyle={moduleStyle}
          eyeStyle={eyeStyle}
          eyeColor={eyeColor}
          centerEmoji={centerEmoji}
          centerImage={centerImage}
          bgImage={bgImage}
          bgImageOpacity={bgImageOpacity}
          title={title}
          subtitle={subtitle}
          credits={credits}
          animation={animation}
          onAnimationChange={setAnimation}
          onDownload={handleDownload}
          onEdit={() => setStep(3)}
          onNew={handleNew}
        />
      )}

      {step === 5 && <Dashboard onNew={handleNew} />}
    </main>
  );
}
