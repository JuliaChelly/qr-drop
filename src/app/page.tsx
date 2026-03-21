"use client";

import { useState, useCallback } from "react";
import { collection, addDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/lib/AuthContext";
import { generateQRValue } from "@/lib/qr-content";
import type { QRMode, UsageId, QRTypeId, ContentData } from "@/lib/types";
import type { EyeStyle, GradientType } from "@/components/QRRenderer";
import Header from "@/components/Header";
import Landing from "@/components/steps/Landing";
import QRModeStep from "@/components/steps/QRMode";
import Usage from "@/components/steps/Usage";
import QRType from "@/components/steps/QRType";
import Content from "@/components/steps/Content";
import Design from "@/components/steps/Design";
import Result from "@/components/steps/Result";
import Dashboard from "@/components/steps/Dashboard";

// Import the map value
import { USAGE_TYPE_MAP as usageTypeMap } from "@/lib/types";

function randomCode() {
  return Math.random().toString(36).substring(2, 8);
}

interface DesignState {
  fgColor: string;
  fgColor2: string;
  gradientType: GradientType;
  moduleStyle: string;
  eyeStyle: EyeStyle;
  eyeColor: string;
  centerEmoji: string;
  centerImage: string | null;
  bgImage: string | null;
  bgImageOpacity: number;
  title: string;
  subtitle: string;
}

const INITIAL_DESIGN: DesignState = {
  fgColor: "#7C3AED",
  fgColor2: "#EC4899",
  gradientType: "none",
  moduleStyle: "square",
  eyeStyle: "square",
  eyeColor: "",
  centerEmoji: "",
  centerImage: null,
  bgImage: null,
  bgImageOpacity: 0.2,
  title: "",
  subtitle: "",
};

export default function Home() {
  const { user } = useAuth();
  const [step, setStep] = useState(-1); // -1=landing, 0=mode, 1=usage, 2=type, 3=content, 4=design, 5=result, 6=dashboard
  const [credits, setCredits] = useState(3);

  // Step 0
  const [qrMode, setQrMode] = useState<QRMode | "">("");
  const [shortCode] = useState(() => randomCode());

  // Step 1
  const [usage, setUsage] = useState<UsageId | "">("");

  // Step 2
  const [qrType, setQrType] = useState<QRTypeId>("link");

  // Step 3
  const [contentData, setContentData] = useState<ContentData>({});

  // Step 4
  const [design, setDesign] = useState<DesignState>(INITIAL_DESIGN);

  // Step 5
  const [animation, setAnimation] = useState<"none" | "shimmer" | "pulse" | "glow">("none");
  const [saved, setSaved] = useState(false);

  const updateContent = useCallback((d: Partial<ContentData>) => {
    setContentData((prev) => ({ ...prev, ...d }));
  }, []);

  const updateDesign = useCallback((d: Partial<DesignState>) => {
    setDesign((prev) => ({ ...prev, ...d }));
  }, []);

  const handleNew = () => {
    setStep(-1);
    setQrMode("");
    setUsage("");
    setQrType("link");
    setContentData({});
    setDesign(INITIAL_DESIGN);
    setAnimation("none");
    setSaved(false);
  };

  // When usage is selected, pre-select QR type
  const handleUsageSelect = (u: UsageId) => {
    setUsage(u);
    setQrType(usageTypeMap[u]);
  };

  const dynamicUrl = qrMode === "dynamic" ? `https://dropmyqr.com/r/${shortCode}` : undefined;
  const qrValue = generateQRValue(qrType, contentData, dynamicUrl);

  // Save to Firestore on preview
  const handlePreview = async () => {
    setStep(5);
    if (user && !saved) {
      try {
        const docData: Record<string, unknown> = {
          userId: user.uid,
          type: qrType,
          mode: qrMode,
          usage,
          content: contentData,
          design,
          url: qrValue,
          scans: 0,
          createdAt: Date.now(),
        };
        if (qrMode === "dynamic") {
          docData.shortCode = shortCode;
        }
        await addDoc(collection(db, "qrcodes"), docData);

        // If dynamic, also create redirect doc
        if (qrMode === "dynamic") {
          const targetUrl = generateQRValue(qrType, contentData);
          await addDoc(collection(db, "redirects"), {
            shortCode,
            targetUrl,
            userId: user.uid,
            createdAt: Date.now(),
          });
        }
        setSaved(true);
      } catch {
        // Silent fail
      }
    }
  };

  const handleDownload = () => {
    if (credits > 0) setCredits((c) => c - 1);
  };

  const totalSteps = 6;
  const displayStep = step < 0 ? 0 : step;

  return (
    <main className="min-h-screen" style={{ background: "#0A0A0A" }}>
      <Header step={displayStep} totalSteps={totalSteps} credits={credits} />

      {step === -1 && (
        <Landing onStart={() => setStep(0)} onDashboard={() => setStep(6)} />
      )}

      {step === 0 && (
        <QRModeStep
          selected={qrMode}
          onSelect={setQrMode}
          shortCode={shortCode}
          onContinue={() => setStep(1)}
        />
      )}

      {step === 1 && (
        <Usage
          selected={usage}
          onSelect={handleUsageSelect}
          onContinue={() => setStep(2)}
        />
      )}

      {step === 2 && (
        <QRType
          selected={qrType}
          onSelect={setQrType}
          onBack={() => setStep(1)}
          onContinue={() => setStep(3)}
        />
      )}

      {step === 3 && (
        <Content
          qrType={qrType}
          data={contentData}
          onChange={updateContent}
          onBack={() => setStep(2)}
          onContinue={() => setStep(4)}
        />
      )}

      {step === 4 && (
        <Design
          qrValue={qrValue}
          usage={usage}
          design={design}
          onChange={updateDesign}
          onBack={() => setStep(3)}
          onPreview={handlePreview}
        />
      )}

      {step === 5 && (
        <Result
          qrValue={qrValue}
          qrMode={qrMode as QRMode}
          dynamicUrl={dynamicUrl}
          design={design}
          credits={credits}
          animation={animation}
          onAnimationChange={setAnimation}
          onDownload={handleDownload}
          onEdit={() => setStep(4)}
          onNew={handleNew}
        />
      )}

      {step === 6 && <Dashboard onNew={handleNew} />}
    </main>
  );
}
