import React from 'react';
import { Flame, Hash, X } from 'lucide-react';

const TRENDING_TAGS = [
  { id: 'bd', label: 'বাংলাদেশ', query: 'বাংলাদেশ' },
  { id: 'court', label: 'আদালত ও আইন', query: 'আদালত' },
  { id: 'wage', label: 'পোশাক মজুরি', query: 'মজুরি' },
  { id: 'cricket', label: 'ক্রিকেট', query: 'ক্রিকেট' },
  { id: 'football', label: 'ফুটবল', query: 'ফুটবল' },
  { id: 'economy', label: 'অর্থনীতি', query: 'অর্থনীতি' },
  { id: 'world', label: 'বিশ্ব সংবাদ', query: 'ইসরায়েল' },
  { id: 'dhaka', label: 'ঢাকা', query: 'ঢাকা' }
];

export default function TrendingBar({ selectedTag, onSelectTag }) {
  return (
    <div className="bg-white/90 dark:bg-stone-900/90 backdrop-blur-md rounded-2xl border border-stone-200/90 dark:border-stone-800 px-3 py-2 shadow-2xs flex items-center gap-2 transition-all">
      {/* ট্রেন্ডিং লেবেল */}
      <div className="flex items-center gap-1.5 text-rose-700 dark:text-rose-400 font-bold shrink-0 pr-2 border-r border-stone-200 dark:border-stone-800">
        <span className="w-6 h-6 rounded-lg bg-rose-50 dark:bg-rose-950/70 border border-rose-200/80 dark:border-rose-800/70 flex items-center justify-center">
          <Flame className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
        </span>
        <span className="text-xs font-extrabold whitespace-nowrap text-stone-900 dark:text-stone-100">
          ট্রেন্ডিং:
        </span>
      </div>

      {/* এক লাইনে স্ক্রলযোগ্য টপিক চিপস */}
      <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none flex-1 py-0.5">
        {TRENDING_TAGS.map((tag) => {
          const isSelected = selectedTag === tag.query;
          return (
            <button
              key={tag.id}
              onClick={() => onSelectTag(isSelected ? null : tag.query)}
              className={`px-2.5 py-1 rounded-full text-xs font-bold whitespace-nowrap transition-all duration-200 cursor-pointer flex items-center gap-1 shrink-0 border ${
                isSelected
                  ? 'bg-gradient-to-r from-red-600 to-rose-600 text-white border-rose-500 shadow-sm ring-2 ring-red-400/30'
                  : 'bg-stone-50 dark:bg-stone-800/80 hover:bg-stone-100 dark:hover:bg-stone-700 text-stone-700 dark:text-stone-200 border-stone-200 dark:border-stone-700'
              }`}
            >
              <Hash className={`w-3 h-3 ${isSelected ? 'text-white' : 'text-emerald-600 dark:text-emerald-400'}`} />
              <span>{tag.label}</span>
            </button>
          );
        })}
      </div>

      {/* সক্রিয় থাকলে রিসেট বাটন */}
      {selectedTag && (
        <button
          onClick={() => onSelectTag(null)}
          className="px-2 py-1 rounded-full bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 text-[11px] font-bold flex items-center gap-0.5 shrink-0 hover:bg-rose-100 cursor-pointer transition-colors"
          title="ট্রেন্ডিং ফিল্টার সরান"
        >
          <X className="w-3 h-3" />
          <span className="hidden sm:inline">মুছুন</span>
        </button>
      )}
    </div>
  );
}
