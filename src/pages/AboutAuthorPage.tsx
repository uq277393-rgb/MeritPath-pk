import React, { useState } from 'react';
import { ArrowLeft, Calendar, MapPin, Settings, ShieldCheck, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { PageView } from '../types/exam';

interface AboutAuthorPageProps {
  onNavigate: (page: PageView) => void;
}

export const AboutAuthorPage: React.FC<AboutAuthorPageProps> = ({ onNavigate }) => {
  const { authorProfile, isAdmin } = useAuth();
  const [imgError, setImgError] = useState(false);

  const initials = authorProfile.name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-8 pb-24">
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-[#08182e] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </button>

        {isAdmin && (
          <button
            type="button"
            onClick={() => onNavigate('admin')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#08182e] hover:bg-[#0f2747] text-white text-xs font-semibold cursor-pointer"
          >
            <Settings className="w-3.5 h-3.5" />
            Edit Photo & Bio in Admin Panel
          </button>
        )}
      </div>

      {/* Author Hero Card */}
      <div className="bg-merit-hero text-white rounded-2xl p-6 sm:p-10 border border-slate-700/60">
        <div className="flex flex-col md:flex-row items-start md:items-center gap-6 sm:gap-8">
          <div className="w-28 h-28 sm:w-36 sm:h-36 rounded-2xl overflow-hidden border-2 border-emerald-400/60 bg-[#0f2747] shrink-0 flex items-center justify-center shadow-md">
            {authorProfile.photoUrl && !imgError ? (
              <img
                src={authorProfile.photoUrl}
                alt={`${authorProfile.name} — Founder of MeritPath PK`}
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-emerald-700/40 to-[#08182e] text-white">
                <span className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
                  {initials || 'ZQ'}
                </span>
                <span className="text-[11px] text-emerald-300 mt-1">Founder</span>
              </div>
            )}
          </div>

          <div className="space-y-2.5 flex-1">
            <div className="text-xs font-semibold text-emerald-400 tracking-wide">
              About Us · MeritPath PK Creator
            </div>
            <h1 className="font-display text-2xl sm:text-4xl font-bold text-white">
              {authorProfile.name}
            </h1>
            <p className="text-sm sm:text-base text-slate-200 font-medium">
              {authorProfile.role}
            </p>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-xs sm:text-sm text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-emerald-400 shrink-0" />
                {authorProfile.location}
              </span>
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <Calendar className="w-4 h-4 text-amber-400 shrink-0" />
                Platform Built: {authorProfile.launchedDate}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Author Story & Platform Purpose */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        <div className="md:col-span-8 merit-card rounded-2xl p-6 sm:p-8 space-y-5">
          <div className="flex items-center gap-2">
            <User className="w-5 h-5 text-emerald-700" />
            <h2 className="font-display text-xl font-bold text-[#08182e]">
              Message & Mission
            </h2>
          </div>
          <p className="text-sm sm:text-base text-slate-700 leading-relaxed whitespace-pre-line">
            {authorProfile.bio}
          </p>

          <div
            dir="rtl"
            className="bg-slate-50 border border-slate-200 rounded-xl p-5 text-right space-y-1.5"
          >
            <div className="text-xs font-semibold text-emerald-700">تعارف مصنف</div>
            <p className="text-sm sm:text-base text-slate-800 leading-loose">
              میرا نام <strong>{authorProfile.name}</strong> ہے اور میرا تعلق وادی نیلم، آزاد جموں و کشمیر ({authorProfile.location}) سے ہے۔ یہ پلیٹ فارم ({authorProfile.launchedDate}) پاکستان اور آزاد کشمیر کے تمام طلبہ و طالبات کی مسابقتی امتحانات کی معیاری تیاری کے لیے تیار کیا گیا ہے تاکہ ہر طالب علم گھر بیٹھے منظم نصاب، 5,000 ایم سی کیوز اور ماک ٹیسٹ سے تیاری کر سکے۔
            </p>
          </div>
        </div>

        <div className="md:col-span-4 merit-card rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-700" />
            <h2 className="font-display text-lg font-bold text-[#08182e]">
              Platform Details
            </h2>
          </div>
          <div className="space-y-3 text-sm">
            <div className="bg-slate-50 border border-slate-200/80 rounded-lg p-3">
              <div className="text-xs text-slate-500">Creator</div>
              <div className="font-semibold text-[#08182e] mt-0.5">{authorProfile.name}</div>
            </div>
            <div className="bg-slate-50 border border-slate-200/80 rounded-lg p-3">
              <div className="text-xs text-slate-500">Region</div>
              <div className="font-semibold text-[#08182e] mt-0.5">{authorProfile.location}</div>
            </div>
            <div className="bg-slate-50 border border-slate-200/80 rounded-lg p-3">
              <div className="text-xs text-slate-500">Website Created</div>
              <div className="font-mono font-semibold text-emerald-700 mt-0.5 tabular-nums">
                {authorProfile.launchedDate}
              </div>
            </div>
          </div>
          <div className="space-y-2">
            <button
              type="button"
              onClick={() => onNavigate('explore')}
              className="w-full py-2.5 px-4 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-semibold cursor-pointer"
            >
              Explore All Exams
            </button>
            <button
              type="button"
              onClick={() => onNavigate('contact')}
              className="w-full py-2.5 px-4 rounded-lg border border-slate-300 hover:border-emerald-700 text-[#08182e] text-xs sm:text-sm font-semibold cursor-pointer"
            >
              Contact Us
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
