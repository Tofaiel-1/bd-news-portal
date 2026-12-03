/**
 * districtNewsCoverageService.js
 * দিন, মাস ও বছর ভিত্তিক ঐতিহাসিক সংবাদ আর্কাইভ ও ডেটা ম্যানেজমেন্ট সার্ভিস।
 *
 * পারফরম্যান্স অপ্টিমাইজেশন:
 * আজকের (Today) পেজ লোডে ১.৭ মেগাবাইটের ভারী আর্কাইভ ডাটাবেজ ডাউনলোড না করে
 * শুধুমাত্র আর্কাইভ তারিখ বা অফলাইন প্রয়োজনে ডাইনামিক ইম্পোর্ট ব্যবহার করে।
 */

import { fetchLiveRssNews, getCachedLiveNews } from './liveRssService.js';

// আর্কাইভ ডাটাবেজের তারিখভিত্তিক হালকা সূচী (ডাটাবেজ লোড ছাড়াই দ্রুত গণনার জন্য)
const ARCHIVE_DATE_COUNTS = {
  '2026-11-20': 179, '2026-11-19': 113, '2026-11-18': 14, '2026-11-17': 10,
  '2026-11-16': 8, '2026-11-15': 6, '2026-11-14': 2, '2026-11-13': 3,
  '2026-11-12': 1, '2026-11-11': 1, '2026-11-09': 2, '2026-11-08': 1,
  '2026-11-07': 1, '2026-11-06': 1, '2026-11-05': 5, '2026-11-03': 2,
  '2026-11-02': 3, '2026-10-31': 2, '2026-10-30': 3, '2026-10-29': 2,
  '2026-10-27': 1, '2026-10-24': 3, '2026-10-21': 1, '2026-10-12': 1,
  '2026-10-07': 2, '2026-10-06': 1, '2024-06-15': 1, '2024-05-20': 1,
  '2024-05-09': 1, '2024-05-01': 1, '2024-02-27': 1, '2024-02-25': 1,
  '2024-01-19': 1, '2024-01-17': 1, '2024-01-14': 1, '2023-11-28': 1,
  '2023-09-19': 1, '2023-08-27': 1, '2023-08-03': 1, '2023-07-27': 1,
  '2023-02-03': 1
};
const TOTAL_ARCHIVE_STORIES = 383;

let cachedArchiveModule = null;
async function loadArchiveData() {
  if (!cachedArchiveModule) {
    const mod = await import('../data/realMediaNewsData.js');
    cachedArchiveModule = mod.REAL_MEDIA_NEWS_DATA || [];
  }
  return cachedArchiveModule;
}

export const formatDateKey = (dateObj) => {
  if (!dateObj) return '';
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const bnDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
export const toBanglaDigit = (num) => String(num ?? 0).replace(/[0-9]/g, d => bnDigits[d]);

export const BANGLA_MONTHS = [
  'জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন',
  'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'
];

export const formatBanglaDateLabel = (dateInput) => {
  if (!dateInput) return '';
  let dateObj = dateInput;
  if (typeof dateInput === 'string') {
    const parts = dateInput.split('-');
    if (parts.length === 3) {
      dateObj = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    } else if (parts.length === 2) {
      return `${BANGLA_MONTHS[Number(parts[1]) - 1]} ${toBanglaDigit(parts[0])}`;
    } else if (dateInput.length === 4) {
      return `বছর ${toBanglaDigit(dateInput)}`;
    } else {
      return toBanglaDigit(dateInput);
    }
  }

  const day = toBanglaDigit(dateObj.getDate());
  const month = BANGLA_MONTHS[dateObj.getMonth()];
  const year = toBanglaDigit(dateObj.getFullYear());
  return `${day} ${month} ${year}`;
};

export const getArchiveDateCounts = () => ({ ...ARCHIVE_DATE_COUNTS });

export const getPastDaysList = (daysCount = 7) => {
  const list = [];
  const today = new Date();
  const dateCounts = getArchiveDateCounts();

  for (let i = 0; i < daysCount; i++) {
    const d = new Date(today.getTime() - (i * 24 * 3600 * 1000));
    const key = formatDateKey(d);
    const dayBn = toBanglaDigit(d.getDate());
    const monthBn = BANGLA_MONTHS[d.getMonth()];

    let label = '';
    if (i === 0) label = `আজ (${dayBn} ${monthBn})`;
    else if (i === 1) label = `গতকাল (${dayBn} ${monthBn})`;
    else label = `${dayBn} ${monthBn}`;

    list.push({
      dateKey: key,
      fullDateLabel: formatBanglaDateLabel(d),
      shortLabel: label,
      isToday: i === 0,
      isYesterday: i === 1,
      dateObj: d,
      count: dateCounts[key] || 0
    });
  }

  return list;
};

export const getAvailableArchiveSummary = () => {
  const dateCounts = getArchiveDateCounts();
  const sortedDates = Object.keys(dateCounts).sort((a, b) => b.localeCompare(a));

  const yearsSet = new Set([String(new Date().getFullYear())]);
  const monthsMap = {};

  sortedDates.forEach(d => {
    const [year, month] = d.split('-');
    if (year) yearsSet.add(year);
    if (year && month) {
      const ym = `${year}-${month}`;
      monthsMap[ym] = (monthsMap[ym] || 0) + dateCounts[d];
    }
  });

  return {
    dates: sortedDates,
    years: Array.from(yearsSet).sort((a, b) => b.localeCompare(a)),
    monthsMap,
    dateCounts,
    totalStories: TOTAL_ARCHIVE_STORIES
  };
};

/**
 * দিন, মাস ও বছর ভিত্তিক সুনির্দিষ্ট সংবাদ ফেচার (লেজি আর্কাইভ লোডিংসহ)
 */
export async function getCompleteDistrictNewsCoverage(dateKey = null) {
  const todayKey = formatDateKey(new Date());
  const activeDateKey = dateKey || todayKey;
  const isToday = activeDateKey === todayKey;

  let liveRss = [];
  if (isToday) {
    try {
      liveRss = await fetchLiveRssNews();
    } catch (e) {
      console.warn('Live RSS fetch notice:', e);
    }

    // লাইভ সফল হলে ১.৭MB আর্কাইভ লোড করার কোনো প্রয়োজন নেই
    if (liveRss.length >= 8) {
      liveRss.sort((a, b) => new Date(b.published_at || 0) - new Date(a.published_at || 0));
      return liveRss;
    }

    // যদি লাইভ ব্যর্থ হয়, তবে ব্রাউজার ক্যাশ দেখাবে
    const cached = getCachedLiveNews();
    if (cached.length >= 8) {
      return cached;
    }
  }

  // কেবল অতীত তারিখ / আর্কাইভ ভিউ অথবা জরুরি অফলাইন ব্যাকআপে আর্কাইভ ডাটাবেজ ডাইনামিক লোড
  const archiveData = await loadArchiveData();
  let filteredBaseline = [];

  if (activeDateKey === 'all') {
    filteredBaseline = archiveData.map(evt => ({
      ...evt,
      dateKey: evt.published_at ? evt.published_at.slice(0, 10) : todayKey
    }));
  } else if (activeDateKey.length === 7) {
    filteredBaseline = archiveData
      .filter(evt => (evt.published_at ? evt.published_at.slice(0, 7) : '') === activeDateKey)
      .map(evt => ({
        ...evt,
        dateKey: evt.published_at ? evt.published_at.slice(0, 10) : todayKey
      }));
  } else if (activeDateKey.length === 4) {
    filteredBaseline = archiveData
      .filter(evt => (evt.published_at ? evt.published_at.slice(0, 4) : '') === activeDateKey)
      .map(evt => ({
        ...evt,
        dateKey: evt.published_at ? evt.published_at.slice(0, 10) : todayKey
      }));
  } else {
    filteredBaseline = archiveData
      .filter(evt => (evt.published_at ? evt.published_at.slice(0, 10) : '') === activeDateKey)
      .map(evt => ({
        ...evt,
        dateKey: activeDateKey
      }));

    if (isToday && filteredBaseline.length === 0) {
      filteredBaseline = archiveData.slice(0, 60).map(evt => ({
        ...evt,
        dateKey: evt.published_at ? evt.published_at.slice(0, 10) : todayKey
      }));
    }
  }

  const allEvents = [...liveRss, ...filteredBaseline];
  const uniqueEvents = [];
  const seenTitles = new Set();

  allEvents.forEach(evt => {
    if (evt && evt.canonical_bangla_title && !seenTitles.has(evt.canonical_bangla_title)) {
      seenTitles.add(evt.canonical_bangla_title);
      uniqueEvents.push(evt);
    }
  });

  uniqueEvents.sort((a, b) => new Date(b.published_at || 0) - new Date(a.published_at || 0));
  return uniqueEvents;
}
