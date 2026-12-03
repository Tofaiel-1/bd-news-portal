import React, { useState, useMemo } from 'react';
import { Calendar, History, RotateCcw, Search, ChevronDown, SlidersHorizontal } from 'lucide-react';
import {
  getPastDaysList,
  formatDateKey,
  formatBanglaDateLabel,
  getAvailableArchiveSummary,
  BANGLA_MONTHS,
  toBanglaDigit
} from '../services/districtNewsCoverageService';

export default function DateArchiveBar({
  selectedDateKey,
  onSelectDateKey,
  totalEventsForDate = 0,
  todayLiveCount = 0
}) {
  const now = new Date();
  const todayKey = formatDateKey(now);
  const isViewingPastDate = selectedDateKey && selectedDateKey !== todayKey;

  const daysList = useMemo(() => getPastDaysList(7), []);
  const archiveSummary = useMemo(() => getAvailableArchiveSummary(), []);

  const [isExpanded, setIsExpanded] = useState(false);
  const [selectedYear, setSelectedYear] = useState(String(now.getFullYear()));
  const [selectedMonth, setSelectedMonth] = useState(String(now.getMonth() + 1).padStart(2, '0'));
  const [selectedDay, setSelectedDay] = useState('all');
  const [customCalendarDate, setCustomCalendarDate] = useState('');

  const handleCalendarChange = (e) => {
    const val = e.target.value;
    if (val) {
      setCustomCalendarDate(val);
      onSelectDateKey(val);
    }
  };

  const handleApplyDropdownFilter = () => {
    if (selectedDay !== 'all') {
      const formattedKey = `${selectedYear}-${selectedMonth.padStart(2, '0')}-${selectedDay.padStart(2, '0')}`;
      onSelectDateKey(formattedKey);
    } else {
      const monthKey = `${selectedYear}-${selectedMonth.padStart(2, '0')}`;
      onSelectDateKey(monthKey);
    }
  };

  return (
    <div className="bg-white/95 dark:bg-stone-900/95 backdrop-blur-md rounded-2xl border border-stone-200/90 dark:border-stone-800 px-3 py-2 shadow-2xs space-y-2 transition-all">
      {/* ১. মিনিমাল এক-লাইনের কুইক আর্কাইভ বার */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-amber-800 dark:text-amber-300 font-bold text-xs shrink-0 pr-2 border-r border-stone-200 dark:border-stone-800">
          <History className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
          <span className="hidden sm:inline whitespace-nowrap">আর্কাইভ:</span>
        </div>

        {/* দ্রুত দিন পিলস */}
        <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none flex-1 py-0.5">
          {daysList.map((day) => {
            const isSelected = selectedDateKey === day.dateKey;
            const displayCount = day.isToday && todayLiveCount > 0 ? todayLiveCount : day.count;

            return (
              <button
                key={day.dateKey}
                onClick={() => onSelectDateKey(day.dateKey)}
                className={`px-2.5 py-1 rounded-full text-xs font-bold whitespace-nowrap transition-all duration-150 flex items-center gap-1 border cursor-pointer shrink-0 ${
                  isSelected
                    ? 'bg-stone-900 dark:bg-emerald-700 text-white border-stone-950 dark:border-emerald-600 shadow-xs'
                    : 'bg-stone-50 dark:bg-stone-800/80 hover:bg-stone-100 dark:hover:bg-stone-700 text-stone-700 dark:text-stone-200 border-stone-200 dark:border-stone-700'
                }`}
              >
                <span>{day.shortLabel}</span>
                {displayCount > 0 && (
                  <span className={`px-1.5 rounded-full text-[10px] font-mono font-bold ${
                    isSelected ? 'bg-white/20 text-white' : 'bg-stone-200 dark:bg-stone-700 text-stone-700 dark:text-stone-300'
                  }`}>
                    {toBanglaDigit(displayCount)}
                  </span>
                )}
              </button>
            );
          })}

          <button
            onClick={() => onSelectDateKey('all')}
            className={`px-2.5 py-1 rounded-full text-xs font-bold whitespace-nowrap transition-all duration-150 flex items-center gap-1 border cursor-pointer shrink-0 ${
              selectedDateKey === 'all'
                ? 'bg-stone-900 dark:bg-emerald-700 text-white border-stone-950 shadow-xs'
                : 'bg-stone-50 dark:bg-stone-800/80 hover:bg-stone-100 dark:hover:bg-stone-700 text-stone-700 dark:text-stone-200 border-stone-200 dark:border-stone-700'
            }`}
          >
            <span>সব ({toBanglaDigit(archiveSummary.totalStories || 383)})</span>
          </button>
        </div>

        {/* ডান পাশ: লাইভে ফেরার বাটন + দিন/মাস/বছর ড্রয়ার টগল */}
        <div className="flex items-center gap-1.5 shrink-0">
          {isViewingPastDate && (
            <button
              onClick={() => onSelectDateKey(todayKey)}
              className="px-2.5 py-1 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold transition-all flex items-center gap-1 shadow-xs cursor-pointer"
              title="আজকের তাজা খবরে ফিরুন"
            >
              <RotateCcw className="w-3 h-3" />
              <span className="hidden md:inline">আজকের লাইভ</span>
            </button>
          )}

          <button
            onClick={() => setIsExpanded(prev => !prev)}
            className={`px-2.5 py-1 rounded-full text-xs font-bold flex items-center gap-1 border transition-all cursor-pointer ${
              isExpanded
                ? 'bg-emerald-50 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 border-emerald-400 dark:border-emerald-700'
                : 'bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-700 dark:text-stone-200 border-stone-200 dark:border-stone-700'
            }`}
            title="দিন, মাস ও বছর দিয়ে পুরোনো খবর খুঁজুন"
          >
            <SlidersHorizontal className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
            <span className="hidden sm:inline">দিন/মাস/বছর</span>
            <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`} />
          </button>
        </div>
      </div>

      {/* ২. সম্প্রসারণযোগ্য দিন, মাস ও বছর ফিল্টার প্যানেল */}
      {isExpanded && (
        <div className="pt-2.5 pb-0.5 border-t border-stone-100 dark:border-stone-800 flex flex-wrap items-center gap-2 text-xs animate-fadeIn">
          <span className="text-stone-500 dark:text-stone-400 font-bold text-[11px] whitespace-nowrap">
            নির্বাচিত: <strong className="text-emerald-700 dark:text-emerald-400">{selectedDateKey === 'all' ? 'সকল আর্কাইভ' : formatBanglaDateLabel(selectedDateKey)}</strong> ({toBanglaDigit(totalEventsForDate)}টি)
          </span>

          <div className="flex flex-wrap items-center gap-1.5 ml-auto">
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="px-2.5 py-1 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-800 dark:text-stone-200 font-bold outline-none cursor-pointer hover:border-emerald-500 transition-colors"
            >
              {archiveSummary.years.map(yr => (
                <option key={yr} value={yr}>বছর: {toBanglaDigit(yr)}</option>
              ))}
            </select>

            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="px-2.5 py-1 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-800 dark:text-stone-200 font-bold outline-none cursor-pointer hover:border-emerald-500 transition-colors"
            >
              {BANGLA_MONTHS.map((mName, idx) => {
                const mVal = String(idx + 1).padStart(2, '0');
                return (
                  <option key={mVal} value={mVal}>
                    {mName}
                  </option>
                );
              })}
            </select>

            <select
              value={selectedDay}
              onChange={(e) => setSelectedDay(e.target.value)}
              className="px-2.5 py-1 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-800 dark:text-stone-200 font-bold outline-none cursor-pointer hover:border-emerald-500 transition-colors"
            >
              <option value="all">সকল দিন</option>
              {Array.from({ length: 31 }, (_, i) => String(i + 1).padStart(2, '0')).map(d => (
                <option key={d} value={d}>
                  {toBanglaDigit(d)} তারিখ
                </option>
              ))}
            </select>

            <button
              onClick={handleApplyDropdownFilter}
              className="px-3 py-1 rounded-xl bg-stone-900 hover:bg-stone-800 dark:bg-emerald-600 dark:hover:bg-emerald-700 text-white font-bold transition-all flex items-center gap-1 shadow-2xs cursor-pointer"
            >
              <Search className="w-3 h-3" />
              <span>খুঁজুন</span>
            </button>

            <label className="px-2.5 py-1 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-700 dark:text-stone-300 font-bold flex items-center gap-1 cursor-pointer hover:border-emerald-400 transition-colors">
              <Calendar className="w-3 h-3 text-stone-500 dark:text-stone-400" />
              <input
                type="date"
                max={todayKey}
                value={customCalendarDate || (selectedDateKey.length === 10 ? selectedDateKey : '')}
                onChange={handleCalendarChange}
                className="text-xs bg-transparent border-none outline-none font-sans font-bold cursor-pointer text-stone-800 dark:text-stone-200"
              />
            </label>
          </div>
        </div>
      )}
    </div>
  );
}
