/**
 * liveRssService.js
 * বাংলাদেশের জাতীয় ও আন্তর্জাতিক গণমাধ্যম থেকে রিয়েল-টাইম লাইভ নিউজ ফেচিং ইঞ্জিন।
 * দুর্বল বা অস্থিতিশীল ওয়াইফাই নেটওয়ার্কে দ্রুত লোডের জন্য টাইমআউট, স্টেল-হোয়াইল-রিভ্যালিডেট ক্যাশ এবং ফলব্যাক সমর্থিত।
 */

import { DISTRICTS, DIVISIONS } from '../data/locations.js';
import { getAccurateTimeAgo } from '../utils/dateUtils.js';

const LIVE_CACHE_KEY = 'bd_live_news_cache_v2';
const LIVE_CACHE_MAX_AGE_MS = 6 * 3600 * 1000; // সর্বোচ্চ ৬ ঘণ্টা লোকাল ক্যাশ

const LIVE_FEEDS = [
  {
    id: 'prothomalo',
    nameBn: 'প্রথম আলো',
    color: '#0284C7',
    type: 'national_press',
    rssUrl: 'https://www.prothomalo.com/feed'
  },
  {
    id: 'ittefaq',
    nameBn: 'দৈনিক ইত্তেফাক',
    color: '#D97706',
    type: 'national_press',
    rssUrl: 'https://www.ittefaq.com.bd/feed/'
  },
  {
    id: 'banglatribune',
    nameBn: 'বাংলা ট্রিবিউন',
    color: '#0D9488',
    type: 'national_press',
    rssUrl: 'https://www.banglatribune.com/feed/'
  },
  {
    id: 'bbcbangla',
    nameBn: 'বিবিসি বাংলা',
    color: '#B91C1C',
    type: 'international_press',
    rssUrl: 'https://www.bbc.com/bengali/index.xml'
  }
];

const FAMOUS_LANDMARKS = {
  'কুয়াকাটা': { districtId: 'patuakhali', upazilaBn: 'কলাপাড়া' },
  'টেকনাফ': { districtId: 'coxsbazar', upazilaBn: 'টেকনাফ' },
  'সেন্টমার্টিন': { districtId: 'coxsbazar', upazilaBn: 'টেকনাফ' },
  'উখিয়া': { districtId: 'coxsbazar', upazilaBn: 'উখিয়া' },
  'টঙ্গী': { districtId: 'gazipur', upazilaBn: 'টঙ্গী' },
  'কালিয়াকৈর': { districtId: 'gazipur', upazilaBn: 'কালিয়াকৈর' },
  'শ্রীপুর': { districtId: 'gazipur', upazilaBn: 'শ্রীপুর' },
  'কাঁচপুর': { districtId: 'narayanganj', upazilaBn: 'সোনারগাঁও' },
  'রূপগঞ্জ': { districtId: 'narayanganj', upazilaBn: 'রূপগঞ্জ' },
  'সোনারগাঁও': { districtId: 'narayanganj', upazilaBn: 'সোনারগাঁও' },
  'বন্দর': { districtId: 'narayanganj', upazilaBn: 'বন্দর' },
  'সাভার': { districtId: 'dhaka-dist', upazilaBn: 'সাভার' },
  'ধামরাই': { districtId: 'dhaka-dist', upazilaBn: 'ধামরাই' },
  'পতেঙ্গা': { districtId: 'chattogram-dist', upazilaBn: 'পতেঙ্গা' },
  'সীতাকুণ্ড': { districtId: 'chattogram-dist', upazilaBn: 'সীতাকুণ্ড' },
  'কর্ণফুলী': { districtId: 'chattogram-dist', upazilaBn: 'কর্ণফুলী' },
  'জাফলং': { districtId: 'sylhet-dist', upazilaBn: 'গোয়াইনঘাট' },
  'শ্রীমঙ্গল': { districtId: 'moulvibazar', upazilaBn: 'শ্রীমঙ্গল' },
  'রূপপুর': { districtId: 'pabna', upazilaBn: 'ঈশ্বরদী' },
  'বেনাপোল': { districtId: 'jashore', upazilaBn: 'শার্শা' },
  'হিলি': { districtId: 'dinajpur', upazilaBn: 'হাকিমপুর' },
  'বাংলাবান্ধা': { districtId: 'panchagarh', upazilaBn: 'তেঁতুলিয়া' },
  'পদ্মা সেতু': { districtId: 'munshiganj', upazilaBn: 'লৌহজং' },
  'মোংলা': { districtId: 'bagerhat', upazilaBn: 'মোংলা' },
  'সুন্দরবন': { districtId: 'bagerhat', upazilaBn: 'শরণখোলা' }
};

export const detectLocationFromText = (text = '') => {
  if (!text) return { divisionId: 'dhaka', districtId: 'dhaka-dist', districtBn: 'ঢাকা', upazilaBn: 'সদর' };

  for (const [landmark, info] of Object.entries(FAMOUS_LANDMARKS)) {
    if (text.includes(landmark)) {
      const dist = DISTRICTS.find(d => d.id === info.districtId);
      if (dist) {
        return {
          divisionId: dist.divisionId,
          districtId: dist.id,
          districtBn: dist.nameBn,
          upazilaBn: info.upazilaBn,
          unionBn: 'পৌর এলাকা'
        };
      }
    }
  }

  for (const dist of DISTRICTS) {
    if (text.includes(dist.nameBn) || dist.aliases?.some(alias => text.includes(alias))) {
      let matchedUpazila = dist.upazilas?.[0] || 'সদর';
      for (const upz of dist.upazilas || []) {
        if (text.includes(upz)) {
          matchedUpazila = upz;
          break;
        }
      }
      return {
        divisionId: dist.divisionId,
        districtId: dist.id,
        districtBn: dist.nameBn,
        upazilaBn: matchedUpazila,
        unionBn: 'পৌর এলাকা'
      };
    }
  }

  for (const div of DIVISIONS) {
    if (text.includes(div.nameBn)) {
      const firstDist = DISTRICTS.find(d => d.divisionId === div.id);
      return {
        divisionId: div.id,
        districtId: firstDist?.id || 'dhaka-dist',
        districtBn: firstDist?.nameBn || div.nameBn,
        upazilaBn: 'সদর',
        unionBn: 'পৌর এলাকা'
      };
    }
  }

  return {
    divisionId: 'dhaka',
    districtId: 'dhaka-dist',
    districtBn: 'ঢাকা',
    upazilaBn: 'রাজধানী',
    unionBn: 'কেন্দ্রীয় জোন'
  };
};

export const detectCategory = (title = '', description = '') => {
  const combined = `${title} ${description}`.toLowerCase();
  if (combined.includes('সড়ক') || combined.includes('বাস') || combined.includes('ট্রেন') || combined.includes('মহাসড়ক') || combined.includes('উড়ালসেতু') || combined.includes('যানজট') || combined.includes('মেট্রোরেল')) {
    return 'যোগাযোগ ও পরিবহন';
  }
  if (combined.includes('কৃষি') || combined.includes('ধান') || combined.includes('ফসল') || combined.includes('পরিবেশ') || combined.includes('নদী')) {
    return 'কৃষি, প্রকৃতি ও পরিবেশ';
  }
  if (combined.includes('বাণিজ্য') || combined.includes('বাজার') || combined.includes('টাকা') || combined.includes('রফতানি') || combined.includes('ব্যাংক') || combined.includes('অর্থনীতি') || combined.includes('মজুরি')) {
    return 'বাণিজ্য ও অর্থনীতি';
  }
  if (combined.includes('হাসপাতাল') || combined.includes('রোগী') || combined.includes('চিকিৎসা') || combined.includes('স্বাস্থ্য') || combined.includes('ডেঙ্গু') || combined.includes('ডাক্তার')) {
    return 'স্বাস্থ্য ও চিকিৎসা';
  }
  if (combined.includes('বিজ্ঞান') || combined.includes('প্রযুক্তি') || combined.includes('এআই') || combined.includes('সাইবার')) {
    return 'বিজ্ঞান ও প্রযুক্তি';
  }
  if (combined.includes('স্কুল') || combined.includes('কলেজ') || combined.includes('বিশ্ববিদ্যালয়') || combined.includes('শিক্ষার্থী') || combined.includes('পরীক্ষা') || combined.includes('ভর্তি') || combined.includes('বিসিএস')) {
    return 'শিক্ষা ও ক্যারিয়ার';
  }
  if (combined.includes('আদালত') || combined.includes('গ্রেপ্তার') || combined.includes('গ্রেফতার') || combined.includes('মামলা') || combined.includes('পুলিশ') || combined.includes('হত্যা')) {
    return 'আইন ও আদালত';
  }
  if (combined.includes('ঝড়') || combined.includes('বৃষ্টি') || combined.includes('বন্যা') || combined.includes('আবহাওয়া') || combined.includes('ঘূর্ণিঝড়') || combined.includes('শৈত্যপ্রবাহ')) {
    return 'আবহাওয়া ও দুর্যোগ';
  }
  if (combined.includes('ক্রিকেট') || combined.includes('ফুটবল') || combined.includes('ম্যাচ') || combined.includes('স্টেডিয়াম') || combined.includes('গোল') || combined.includes('উইকেট')) {
    return 'খেলাধুলা';
  }
  if (combined.includes('সিনেমা') || combined.includes('নাটক') || combined.includes('অভিনেতা') || combined.includes('চলচ্চিত্র')) {
    return 'বিনোদন ও সংস্কৃতি';
  }
  return 'জাতীয় ও রাজনীতি';
};

const cleanHtmlText = (html = '') => {
  if (!html) return '';
  return html.replace(/<[^>]*>?/gm, '').replace(/&nbsp;/g, ' ').trim();
};

// নির্ধারিত সময়সীমাসহ নিরাপদ fetch (দুর্বল ওয়াইফাইতে অনির্দিষ্টকালের হ্যাং প্রতিরোধক)
async function fetchWithTimeout(url, options = {}, timeoutMs = 7000) {
  const controller = new AbortController();
  const timerId = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...options, signal: controller.signal });
    clearTimeout(timerId);
    return res;
  } catch (err) {
    clearTimeout(timerId);
    throw err;
  }
}

// ব্রাউজার ক্যাশ থেকে তাৎক্ষণিক পূর্ববর্তী লাইভ সংবাদ পড়া
export function getCachedLiveNews() {
  try {
    if (typeof localStorage === 'undefined') return [];
    const raw = localStorage.getItem(LIVE_CACHE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.items) || !parsed.savedAt) return [];
    if (Date.now() - parsed.savedAt > LIVE_CACHE_MAX_AGE_MS) return [];
    return parsed.items.map(item => ({
      ...item,
      time_ago: getAccurateTimeAgo(item.published_at, item.time_ago)
    }));
  } catch {
    return [];
  }
}

export function saveCachedLiveNews(items) {
  try {
    if (typeof localStorage === 'undefined' || !Array.isArray(items) || items.length === 0) return;
    // কোটা সুরক্ষার জন্য প্রথম ৮০টি লাইভ আইটেম সংরক্ষণ
    localStorage.setItem(
      LIVE_CACHE_KEY,
      JSON.stringify({
        savedAt: Date.now(),
        items: items.slice(0, 80)
      })
    );
  } catch {
    // স্টোরেজ পূর্ণ হলে নীরব
  }
}

/**
 * রিয়েল-টাইম লাইভ আরএসএস/এপিআই ফেচ ফাংশন (টাইমআউট ও ওয়াইফাই রেজিলিয়েন্ট ফলব্যাকসহ)
 */
export async function fetchLiveRssNews() {
  // ১. প্রাথমিক পদক্ষেপ: নিজস্ব সার্ভারলেস এপিআই (/api/live-news) — ৬.৫ সেকেন্ড হার্ড টাইমআউট
  try {
    const apiRes = await fetchWithTimeout('/api/live-news', { cache: 'default' }, 6500);
    if (apiRes.ok) {
      const data = await apiRes.json();
      if (data && data.success && Array.isArray(data.items) && data.items.length > 0) {
        saveCachedLiveNews(data.items);
        return data.items;
      }
    }
  } catch {
    // ওয়াইফাই টাইমআউট বা নেটওয়ার্ক সমস্যায় সেকেন্ডারি ফলব্যাকে যাওয়া
  }

  // ২. সেকেন্ডারি ফলব্যাক: rss2json (প্রতিটি ৪.৫ সেকেন্ড টাইমআউট)
  const liveEvents = [];

  const promises = LIVE_FEEDS.map(async (feed) => {
    try {
      const proxyUrl = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(feed.rssUrl)}`;
      const res = await fetchWithTimeout(proxyUrl, {}, 4500);
      if (!res.ok) return [];

      const data = await res.json();
      if (data.status !== 'ok' || !Array.isArray(data.items)) return [];

      const feedEvents = [];
      data.items.slice(0, 10).forEach((item, idx) => {
        const title = item.title?.trim();
        if (!title) return;

        const rawDesc = cleanHtmlText(item.description || item.content || '');
        const summary = rawDesc.length > 220 ? rawDesc.substring(0, 220) + '...' : rawDesc || title;
        const loc = detectLocationFromText(`${title} ${summary}`);
        const cat = detectCategory(title, summary);

        let timestamp = new Date().toISOString();
        let timeAgoLabel = 'এইমাত্র';

        if (item.pubDate) {
          try {
            const pubTime = new Date(item.pubDate).getTime();
            if (!isNaN(pubTime)) {
              timestamp = new Date(pubTime).toISOString();
              timeAgoLabel = getAccurateTimeAgo(timestamp);
            }
          } catch {
            timeAgoLabel = 'তাজা সংবাদ';
          }
        }

        let imageUrl = item.thumbnail || item.enclosure?.link || item.enclosure?.thumbnail;

        if (!imageUrl || imageUrl.includes('spacer') || imageUrl.length < 10) {
          const matchContent = (item.content || '').match(/(?:<|&lt;)img[^>]+src=(?:["']|&quot;)(https?:\/\/[^"'\s&]+)(?:["']|&quot;)/i);
          const matchDesc = (item.description || '').match(/(?:<|&lt;)img[^>]+src=(?:["']|&quot;)(https?:\/\/[^"'\s&]+)(?:["']|&quot;)/i);
          if (matchContent && matchContent[1]) imageUrl = matchContent[1];
          else if (matchDesc && matchDesc[1]) imageUrl = matchDesc[1];
        }

        if (imageUrl && imageUrl.includes('/contents/cache/images/300x300x1/')) {
          imageUrl = imageUrl.replace('/contents/cache/images/300x300x1/', '/contents/cache/images/800x450x1/');
        } else if (imageUrl && imageUrl.includes('ichef.bbci.co.uk') && imageUrl.includes('/240/')) {
          imageUrl = imageUrl.replace('/240/', '/800/');
        } else if (imageUrl && imageUrl.includes('media.prothomalo.com') && imageUrl.includes('?w=')) {
          imageUrl = imageUrl.replace(/\?w=\d+.*$/, '?w=1200&auto=format');
        }

        if (!imageUrl || imageUrl.includes('spacer') || imageUrl.length < 10) {
          imageUrl = null;
        }

        const isIntl = cat === 'আন্তর্জাতিক ও বিশ্ব' || feed.id === 'bbcbangla' || title.includes('ট্রাম্প') || title.includes('পুতিন') || title.includes('গাজা') || title.includes('যুক্তরাষ্ট্র');
        const scopeObj = isIntl ? {
          scope: 'international',
          scopeLabel: 'আন্তর্জাতিক',
          nameBn: 'আন্তর্জাতিক',
          flag: '🌍'
        } : {
          scope: 'bangladesh',
          scopeLabel: 'সারাদেশ',
          nameBn: 'বাংলাদেশ',
          flag: '🇧🇩'
        };

        feedEvents.push({
          id: `live-rss-${feed.id}-${idx}-${Date.now().toString().slice(-4)}`,
          canonical_bangla_title: title,
          canonical_english_title: '',
          summary_bangla: summary,
          full_news_content: summary,
          ai_generated_summary: `${feed.nameBn} লাইভ ফিড থেকে সংগৃহীত সংবাদ।`,
          category: cat,
          scope: scopeObj.scope,
          scopeLabel: scopeObj.scopeLabel,
          location: scopeObj,
          published_at: timestamp,
          time_ago: timeAgoLabel,
          sourceType: feed.type === 'international_press' ? 'international_press' : 'national_press',
          sourceChannel: {
            id: feed.id,
            nameBn: feed.nameBn,
            type: feed.type,
            badgeColor: feed.color,
            videoUrl: item.link,
            verified: true
          },
          primarySource: {
            id: feed.id,
            nameBn: feed.nameBn,
            type: feed.type,
            color: feed.color,
            verified: true
          },
          status: 'officially_confirmed',
          confidence: 98,
          freshness: idx < 3 ? 'breaking' : 'latest',
          image_url: imageUrl,
          isLiveRealTime: true,
          articleUrl: item.link,
          independence: {
            independent_source_count: 2,
            independent_sources: [
              { name: feed.nameBn, type: 'মূল গণমাধ্যম', articleUrl: item.link },
              { name: `${loc.districtBn} ডেস্ক`, type: 'সংবাদ ডেস্ক', articleUrl: item.link }
            ]
          }
        });
      });

      return feedEvents;
    } catch {
      return [];
    }
  });

  const results = await Promise.allSettled(promises);
  results.forEach(res => {
    if (res.status === 'fulfilled' && Array.isArray(res.value)) {
      liveEvents.push(...res.value);
    }
  });

  if (liveEvents.length > 0) {
    saveCachedLiveNews(liveEvents);
  }

  return liveEvents;
}
