import React from 'react';
import { Award, Printer, ShieldCheck, X } from 'lucide-react';

export interface CertificateData {
  studentName: string;
  testTitle: string;
  category: string;
  score: number;
  totalMarks: number;
  percentage: number;
  dateLabel: string;
  certificateId: string;
}

interface CertificateModalProps {
  certificate: CertificateData | null;
  onClose: () => void;
}

export const CertificateModal: React.FC<CertificateModalProps> = ({ certificate, onClose }) => {
  if (!certificate) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-3xl w-full shadow-2xl border border-slate-200 overflow-hidden my-6">
        {/* Top Action Bar (Hidden when printing) */}
        <div className="print:hidden px-5 py-3.5 bg-[#08182e] text-white flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <Award className="w-4 h-4 text-amber-400" />
            MeritPath PK Official Practice Certificate
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              Print / Save PDF
            </button>
            <button
              type="button"
              aria-label="Close certificate"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Printable Certificate Frame */}
        <div className="p-6 sm:p-10 bg-white">
          <div className="border-4 border-[#08182e] rounded-xl p-2 bg-gradient-to-br from-amber-50/40 via-white to-emerald-50/40">
            <div className="border-2 border-emerald-700/70 rounded-lg p-6 sm:p-10 text-center space-y-6">
              <div className="space-y-1">
                <div className="text-xs font-mono uppercase tracking-[0.2em] text-emerald-700 font-semibold">
                  Pakistan & AJK Competitive Exams Preparation
                </div>
                <div className="font-display text-2xl sm:text-3xl font-extrabold text-[#08182e]">
                  MeritPath <span className="text-emerald-600">PK</span>
                </div>
                <div className="text-xs text-slate-500">Prepare Today, Succeed Tomorrow</div>
              </div>

              <div className="py-2 border-y border-slate-200">
                <div className="text-xs uppercase tracking-widest text-slate-500">
                  Certificate of Academic Merit
                </div>
                <div className="text-xs text-slate-500 mt-1">This is proudly awarded to</div>
                <h2 className="font-display text-2xl sm:text-4xl font-bold text-[#08182e] mt-2">
                  {certificate.studentName}
                </h2>
              </div>

              <p className="text-sm text-slate-600 max-w-xl mx-auto leading-relaxed">
                For successfully qualifying the{' '}
                <strong className="text-[#08182e]">{certificate.testTitle}</strong> (
                {certificate.category}) with distinction on the MeritPath PK assessment portal.
              </p>

              <div className="grid grid-cols-3 gap-4 max-w-lg mx-auto py-4 px-4 rounded-xl bg-slate-50 border border-slate-200">
                <div>
                  <div className="text-[11px] text-slate-500">Marks Obtained</div>
                  <div className="font-mono text-lg font-bold text-[#08182e] tabular-nums">
                    {certificate.score} / {certificate.totalMarks}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-500">Percentage</div>
                  <div className="font-mono text-lg font-bold text-emerald-700 tabular-nums">
                    {certificate.percentage}%
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-500">Date Awarded</div>
                  <div className="font-mono text-sm font-bold text-[#08182e] tabular-nums mt-0.5">
                    {certificate.dateLabel}
                  </div>
                </div>
              </div>

              <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 border-t border-slate-200">
                <div className="text-left">
                  <div className="font-display font-bold text-[#08182e]">Zohaib Qureshi</div>
                  <div>Founder · MeritPath PK (Neelum Valley, AJK)</div>
                </div>

                <div className="inline-flex items-center gap-1.5 text-emerald-700 font-semibold">
                  <ShieldCheck className="w-4 h-4" />
                  Verified Practice Merit · ID #{certificate.certificateId}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
