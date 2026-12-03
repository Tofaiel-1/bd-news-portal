import React from 'react';
import {
  CloudSun,
  Sun,
  Clock,
  MapPin,
  Activity
} from 'lucide-react';
import { getWeatherPrayerForLocation } from '../data/weatherPrayerData';
import { toBanglaNumber } from '../utils/dateUtils';

function computeCurrentNextPrayer(prayers) {
  try {
    const bdStr = new Date().toLocaleString('en-US', { timeZone: 'Asia/Dhaka' });
    const bd = new Date(bdStr);
    const totalMins = bd.getHours() * 60 + bd.getMinutes();

    const schedule = [
      { name: 'ফজর', time: prayers.fajr, mins: 5 * 60 + 4 },
      { name: 'যোহর', time: prayers.dhuhr, mins: 11 * 60 + 53 },
      { name: 'আসর', time: prayers.asr, mins: 15 * 60 + 56 },
      { name: 'মাগরিব', time: prayers.maghrib, mins: 17 * 60 + 14 },
      { name: 'এশা', time: prayers.isha, mins: 18 * 60 + 32 }
    ];

    for (const s of schedule) {
      if (totalMins < s.mins) {
        return { name: s.name, time: s.time };
      }
    }
    return { name: 'ফজর', time: prayers.fajr };
  } catch {
    return prayers.currentNext;
  }
}

export default function WeatherPrayerWidget({
  divisionId = 'dhaka',
  districtBn = 'ঢাকা',
  compact = true
}) {
  const data = getWeatherPrayerForLocation(divisionId);
  const nextPrayer = computeCurrentNextPrayer(data.prayers);

  const getWeatherIcon = (cond) => {
    switch (cond) {
      case 'sunny':
      case 'clear':
        return <Sun className="w-4 h-4 text-amber-500" />;
      case 'cloudy':
      case 'partly_cloudy':
        return <CloudSun className="w-4 h-4 text-sky-500" />;
      default:
        return <CloudSun className="w-4 h-4 text-amber-500" />;
    }
  };

  if (!compact) return null;

  return (
    <div className="bg-gradient-to-br from-sky-50/80 via-white to-emerald-50/50 dark:from-stone-900 dark:via-stone-900 dark:to-emerald-950/30 border border-sky-200/80 dark:border-stone-800 rounded-2xl p-3.5 shadow-2xs flex flex-col justify-between gap-2.5 transition-colors">
      {/* টপ রো: তাপমাত্রা, AQI ও জেলা */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-white dark:bg-stone-800 shadow-2xs border border-sky-100 dark:border-stone-700 flex items-center justify-center shrink-0">
            {getWeatherIcon(data.conditionIcon)}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="font-serif text-lg font-black text-stone-900 dark:text-stone-100 leading-none">
                {toBanglaNumber(data.temp)}°C
              </span>
              <span className="text-[11px] font-bold text-sky-800 dark:text-sky-400 truncate">
                {data.condition}
              </span>
            </div>
            <div className="text-[10px] text-stone-500 dark:text-stone-400 flex items-center gap-1 mt-0.5">
              <Activity className="w-2.5 h-2.5 text-emerald-600 dark:text-emerald-400" />
              <span>AQI {data.aqi}</span>
              <span>•</span>
              <span>আর্দ্রতা {data.humidity}</span>
            </div>
          </div>
        </div>

        <span className="px-2 py-0.5 rounded-lg bg-white dark:bg-stone-800 text-stone-700 dark:text-stone-200 border border-stone-200 dark:border-stone-700 font-bold text-[11px] flex items-center gap-1 shrink-0">
          <MapPin className="w-2.5 h-2.5 text-emerald-600 dark:text-emerald-400" />
          <span>{districtBn || data.districtBn}</span>
        </span>
      </div>

      {/* বটম রো: পরবর্তী নামাজ ও সংক্ষিপ্ত ওয়াক্ত */}
      <div className="pt-2 border-t border-sky-100 dark:border-stone-800 space-y-1.5">
        <div className="flex items-center justify-between text-[11px]">
          <span className="font-bold text-stone-600 dark:text-stone-400 flex items-center gap-1">
            <Clock className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
            <span>নামাজ</span>
          </span>
          <span className="font-mono font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/70 px-2 py-0.5 rounded border border-emerald-200/70 dark:border-emerald-800">
            পরবর্তী: {nextPrayer.name} ({nextPrayer.time})
          </span>
        </div>

        <div className="grid grid-cols-4 gap-1 text-center text-[10px]">
          {[
            { label: 'ফজর', time: data.prayers.fajr },
            { label: 'যোহর', time: data.prayers.dhuhr },
            { label: 'আসর', time: data.prayers.asr },
            { label: 'এশা', time: data.prayers.isha }
          ].map((w) => (
            <div key={w.label} className="py-1 px-1 rounded-lg bg-white dark:bg-stone-800 border border-stone-200/80 dark:border-stone-700">
              <span className="block font-bold text-stone-500 dark:text-stone-400">{w.label}</span>
              <span className="font-mono font-bold text-stone-900 dark:text-stone-100">{w.time.replace(' AM', '').replace(' PM', '')}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
