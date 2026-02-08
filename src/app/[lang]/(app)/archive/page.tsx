"use client";

import { useDictionary, useLang } from "@/components/dictionary-provider";
import { FileText } from "lucide-react";
import React from "react";

const ArchiveModule = () => {
  const dict = useDictionary();
  const lang = useLang();
  return (
    <div className="animate-in slide-in-from-bottom-12 duration-500">
      <div className="flex justify-between items-center mb-10">
        <h2 className="text-3xl font-black text-slate-900">{dict.nav.archive}</h2>
        <button className="bg-primary text-primary-foreground px-8 py-3.5 rounded-2xl font-bold shadow-lg shadow-primary/30 hover:bg-primary/90 transition-all flex items-center gap-3">
          <FileText size={20} />
          <span>{dict.common.add}</span>
        </button>
      </div>
      <div className="bg-slate-50 p-12 rounded-3xl text-center text-slate-400 font-medium min-h-[400px] flex items-center justify-center">
        <p>{lang === 'ar' ? 'قائمة المراسلات الرسمية (الصادر والوارد)' : 'Official Correspondence List (In/Out)'}</p>
      </div>
    </div>
  );
};

export default function ArchivePage() {
    return <ArchiveModule />;
}
