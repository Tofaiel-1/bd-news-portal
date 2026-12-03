import React, { useState } from 'react';
import {
  X,
  Printer,
  Mail,
  CheckCircle2,
  FileText,
  Sunrise,
  Sunset,
  ChevronRight
} from 'lucide-react';
import { getAccurateTimeAgo, getBanglaTodayDateString, toBanglaNumber } from '../utils/dateUtils';

export default function BriefingModal({
  events = [],
  onClose,
  onOpenDetail
}) {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [briefingType, setBriefingType] = useState('morning');
  const todayDateBn = getBanglaTodayDateString(new Date());

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email) return;
    setSubscribed(true);
    setTimeout(() => {
      setEmail('');
    }, 3000);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto bg-stone-900/75 backdrop-blur-sm animate-fadeIn"
    >
      <div
        className="bg-white dark:bg-stone-900 w-full max-w-3xl rounded-3xl shadow-2xl border border-stone-200 dark:border-stone-800 overflow-hidden flex flex-col max-h-[90vh] my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* হেডার */}
        <div className="p-4 sm:p-5 border-b border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-950 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 flex items-center justify-center shadow-2xs">
              <FileText className="w-4 h-4" />
            </span>
            <div>
              <h2 className="font-serif text-base sm:text-lg font-bold text-stone-900 dark:text-stone-100">
                দৈনিক সংবাদ বুলেটিন
              </h2>
              <p className="text-xs text-stone-500 dark:text-stone-400 font-sans">
                {todayDateBn} • প্রধান সংবাদের এক নজরে সংক্ষিপ্ত সংস্করণ
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-3 py-1.5 rounded-xl bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-700 text-xs font-semibold flex items-center gap-1.5 shadow-2xs cursor-pointer"
              title="প্রিন্ট অথবা পিডিএফ সংরক্ষণ করুন"
            >
              <Printer className="w-3.5 h-3.5 text-stone-600 dark:text-stone-300" />
              <span className="hidden sm:inline">প্রিন্ট / PDF</span>
            </button>

            <button
              onClick={onClose}
              className="p-1.5 rounded-xl bg-stone-200/70 dark:bg-stone-800 hover:bg-stone-300 dark:hover:bg-stone-700 text-stone-700 dark:text-stone-200 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* সকাল ও সন্ধ্যার বুলেটিন ট্যাব */}
        <div className="px-4 sm:px-5 py-2.5 border-b border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setBriefingType('morning')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                briefingType === 'morning'
                  ? 'bg-amber-100 dark:bg-amber-950 text-amber-900 dark:text-amber-200 border border-amber-300 dark:border-amber-700'
                  : 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 hover:bg-stone-200 dark:hover:bg-stone-700'
              }`}
            >
              <Sunrise className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
              <span>সকালের বুলেটিন</span>
            </button>

            <button
              onClick={() => setBriefingType('evening')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                briefingType === 'evening'
                  ? 'bg-indigo-100 dark:bg-indigo-950 text-indigo-900 dark:text-indigo-200 border border-indigo-300 dark:border-indigo-700'
                  : 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 hover:bg-stone-200 dark:hover:bg-stone-700'
              }`}
            >
              <Sunset className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
              <span>বিকেল ও সন্ধ্যা</span>
            </button>
          </div>

          <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2.5 py-1 rounded-lg border border-emerald-200/70 dark:border-emerald-800">
            শীর্ষ {toBanglaNumber(Math.min(5, events.length))}টি শিরোনাম
          </span>
        </div>

        {/* বুলেটিন কনটেন্ট */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-5 text-stone-800 dark:text-stone-200 print:p-0">
          <div className="space-y-3">
            {events.slice(0, 5).map((evt, idx) => (
              <div
                key={evt.id || idx}
                onClick={() => {
                  if (onOpenDetail) {
                    onClose();
                    onOpenDetail(evt);
                  }
                }}
                className="p-3.5 rounded-2xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-950/60 hover:border-emerald-400 dark:hover:border-emerald-700 transition-all cursor-pointer group space-y-1.5"
              >
                <div className="flex items-center justify-between text-[11px] text-stone-500 dark:text-stone-400">
                  <div className="flex items-center gap-1.5">
                    <span className="w-5 h-5 rounded-md bg-emerald-600 text-white font-mono font-bold flex items-center justify-center text-[10px]">
                      {toBanglaNumber(idx + 1)}
                    </span>
                    <span className="font-bold text-emerald-800 dark:text-emerald-400">
                      {evt.scope === 'international' ? '🌍 আন্তর্জাতিক' : '🇧🇩 সারাদেশ'}
                    </span>
                    <span>•</span>
                    <span className="font-semibold text-stone-700 dark:text-stone-300">
                      {evt.primarySource?.nameBn || 'জাতীয় গণমাধ্যম'}
                    </span>
                  </div>
                  <span className="font-mono text-[11px]">{getAccurateTimeAgo(evt.published_at, evt.time_ago)}</span>
                </div>

                <h4 className="font-serif text-sm sm:text-base font-bold text-stone-900 dark:text-stone-100 group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors">
                  {evt.canonical_bangla_title}
                </h4>

                <p className="text-xs text-stone-600 dark:text-stone-300 leading-relaxed line-clamp-2">
                  {evt.summary_bangla}
                </p>

                {onOpenDetail && (
                  <div className="pt-1 flex items-center justify-end text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                    <span>বিস্তারিত পড়ুন</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-stone-900 to-stone-800 text-white space-y-2.5 print:hidden">
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-emerald-400" />
              <h4 className="font-serif text-sm sm:text-base font-bold text-white">
                প্রতিদিন সকালে ইমেইলে বুলেটিন পান
              </h4>
            </div>

            {subscribed ? (
              <div className="p-2.5 bg-emerald-950/80 border border-emerald-500 text-emerald-300 rounded-xl text-xs font-semibold flex items-center gap-2 animate-fadeIn">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                ধন্যবাদ! আপনার ইমেইল নিবন্ধিত হয়েছে।
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="flex gap-2">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="আপনার ইমেইল ঠিকানা..."
                  className="flex-1 px-3 py-2 rounded-xl bg-stone-800 border border-stone-700 text-white placeholder:text-stone-400 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-400"
                  required
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors shadow-sm cursor-pointer"
                >
                  সাবস্ক্রাইব
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
