import React from "react";

export const SWAPEX_LOGO_URL = "https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/68e443a9dbb9a4880a317e0a/714cc57e7_file_000000007494722f896cb3df786a146e.png";

export const BRAND_NAME = "SWAPEX";
export const BRAND_TAGLINE = "Premier Car Exchange and Marketplace";

export default function Logo({ size = "md", showText = true, className = "" }) {
  const sizeClasses = {
    xs: "w-6 h-6",
    sm: "w-8 h-8",
    md: "w-12 h-12",
    lg: "w-16 h-16",
    xl: "w-24 h-24",
    "2xl": "w-32 h-32",
  };

  const textSizes = {
    xs: "text-sm",
    sm: "text-base",
    md: "text-lg",
    lg: "text-xl",
    xl: "text-2xl",
    "2xl": "text-3xl",
  };

  const taglineSizes = {
    xs: "text-[10px]",
    sm: "text-xs",
    md: "text-xs",
    lg: "text-sm",
    xl: "text-base",
    "2xl": "text-lg",
  };

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <img 
        src={SWAPEX_LOGO_URL}
        alt="SWAPEX Logo"
        className={`${sizeClasses[size]} object-contain`}
      />
      {showText && (
        <div>
          <h2 className={`font-bold text-slate-900 ${textSizes[size]}`}>
            {BRAND_NAME}
          </h2>
          <p className={`text-slate-500 ${taglineSizes[size]}`}>
            {BRAND_TAGLINE}
          </p>
        </div>
      )}
    </div>
  );
}

export function LogoIcon({ size = "md", className = "" }) {
  const sizeClasses = {
    xs: "w-6 h-6",
    sm: "w-8 h-8",
    md: "w-12 h-12",
    lg: "w-16 h-16",
    xl: "w-24 h-24",
    "2xl": "w-32 h-32",
  };

  return (
    <img 
      src={SWAPEX_LOGO_URL}
      alt="SWAPEX"
      className={`${sizeClasses[size]} object-contain ${className}`}
    />
  );
}