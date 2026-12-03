/**
 * useNewsFeed.js
 * কাস্টম হুক: তাৎক্ষণিক ক্যাশ হাইড্রেশন, ৬০-সেকেন্ড অটো সিঙ্ক এবং দুর্বল ওয়াইফাই হ্যান্ডলিং।
 */

import { useState, useEffect, useCallback } from 'react';
import {
  enrichNewsWithChannels,
  TOP_TV_CHANNELS
} from '../services/newsFeedService';
import { fetchLiveRssNews, getCachedLiveNews } from '../services/liveRssService';
import {
  getCompleteDistrictNewsCoverage,
  formatDateKey
} from '../services/districtNewsCoverageService';
import { getAccurateTimeAgo } from '../utils/dateUtils';

const playChimeSound = () => {
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();

    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(587.33, ctx.currentTime);
    gain1.gain.setValueAtTime(0.08, ctx.currentTime);
    gain1.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
    osc1.connect(gain1);
    gain1.connect(ctx.destination);
    osc1.start();
    osc1.stop(ctx.currentTime + 0.4);

    setTimeout(() => {
      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(880, ctx.currentTime);
      gain2.gain.setValueAtTime(0.12, ctx.currentTime);
      gain2.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
      osc2.connect(gain2);
      gain2.connect(ctx.destination);
      osc2.start();
      osc2.stop(ctx.currentTime + 0.5);
    }, 120);
  } catch {
    // নীরব
  }
};

export default function useNewsFeed() {
  const todayKey = formatDateKey(new Date());

  const [selectedDateKey, setSelectedDateKey] = useState(todayKey);

  // প্রথম লোডেই ব্রাউজার ক্যাশ থেকে তাৎক্ষণিকভাবে সংবাদ প্রদর্শন (ধীরগতির ওয়াইফাইতে সাদা স্ক্রিন/দীর্ঘ অপেক্ষা বন্ধ করতে)
  const [newsEvents, setNewsEvents] = useState(() => {
    const cached = getCachedLiveNews();
    return cached.length > 0 ? enrichNewsWithChannels(cached) : [];
  });
  const [isInitialLoading, setIsInitialLoading] = useState(() => getCachedLiveNews().length === 0);
  const [connectionStatus, setConnectionStatus] = useState('live'); // 'live' | 'cached'

  const [nextRefreshIn, setNextRefreshIn] = useState(60);
  const [isAutoRefreshActive, setIsAutoRefreshActive] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(new Date());

  const [newItemsCount, setNewItemsCount] = useState(0);
  const [latestBreakingHeadline, setLatestBreakingHeadline] = useState(null);
  const [isAudioAlertEnabled, setIsAudioAlertEnabled] = useState(true);

  const [activeChannelId, setActiveChannelId] = useState('all');
  const [selectedSourceType, setSelectedSourceType] = useState('all');

  useEffect(() => {
    let isMounted = true;
    async function loadDateCoverage() {
      setIsRefreshing(true);
      try {
        const fullCoverage = await getCompleteDistrictNewsCoverage(selectedDateKey);
        const enriched = enrichNewsWithChannels(fullCoverage);
        if (isMounted) {
          if (enriched.length > 0) {
            setNewsEvents(enriched);
            setConnectionStatus(enriched[0]?.isLiveRealTime ? 'live' : 'cached');
          }
          setLastUpdated(new Date());
          setIsInitialLoading(false);
        }
      } catch (err) {
        console.warn('Date coverage load notice:', err);
        if (isMounted) {
          setConnectionStatus('cached');
          setIsInitialLoading(false);
        }
      } finally {
        if (isMounted) setIsRefreshing(false);
      }
    }

    loadDateCoverage();
    return () => { isMounted = false; };
  }, [selectedDateKey]);

  const executeRefresh = useCallback(async () => {
    if (selectedDateKey !== todayKey) return;

    setIsRefreshing(true);
    let addedCount = 0;

    try {
      const liveItems = await fetchLiveRssNews();
      if (Array.isArray(liveItems) && liveItems.length > 0) {
        setConnectionStatus('live');
        setNewsEvents(prev => {
          const existingTitles = new Set(prev.map(e => e.canonical_bangla_title));
          const newUnique = liveItems.filter(item => !existingTitles.has(item.canonical_bangla_title));
          if (newUnique.length > 0) {
            addedCount = newUnique.length;
            setLatestBreakingHeadline(newUnique[0].canonical_bangla_title);
          }

          const merged = [...newUnique, ...prev].map(evt => ({
            ...evt,
            time_ago: getAccurateTimeAgo(evt.published_at, evt.time_ago)
          }));
          merged.sort((a, b) => new Date(b.published_at || 0) - new Date(a.published_at || 0));
          return merged;
        });
      } else {
        setConnectionStatus('cached');
      }

      setLastUpdated(new Date());
      if (addedCount > 0) {
        setNewItemsCount(prev => prev + addedCount);
        if (isAudioAlertEnabled) {
          playChimeSound();
        }
      }
      setNextRefreshIn(60);
    } catch {
      setConnectionStatus('cached');
    } finally {
      setIsRefreshing(false);
    }
  }, [selectedDateKey, todayKey, isAudioAlertEnabled]);

  useEffect(() => {
    if (!isAutoRefreshActive || selectedDateKey !== todayKey) return;

    const timer = setInterval(() => {
      setNextRefreshIn(prev => {
        if (prev <= 1) {
          executeRefresh();
          return 60;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isAutoRefreshActive, selectedDateKey, todayKey, executeRefresh]);

  const manualRefresh = useCallback(() => {
    executeRefresh();
  }, [executeRefresh]);

  const changeDateKey = useCallback((newKey) => {
    setSelectedDateKey(newKey);
    setNewItemsCount(0);
  }, []);

  const toggleAutoRefresh = useCallback(() => {
    setIsAutoRefreshActive(prev => !prev);
  }, []);

  const acknowledgeNewItems = useCallback(() => {
    setNewItemsCount(0);
    setLatestBreakingHeadline(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const channelFilteredEvents = useCallback((events) => {
    let list = events;
    if (activeChannelId && activeChannelId !== 'all') {
      list = list.filter(e => e.primarySource?.id === activeChannelId);
    }
    if (selectedSourceType && selectedSourceType !== 'all') {
      list = list.filter(e => e.sourceType === selectedSourceType);
    }
    return list;
  }, [activeChannelId, selectedSourceType]);

  return {
    newsEvents,
    isInitialLoading,
    connectionStatus,
    channelFilteredEvents,
    activeChannelId,
    setActiveChannelId,
    selectedSourceType,
    setSelectedSourceType,
    channelsList: TOP_TV_CHANNELS,
    nextRefreshIn,
    isAutoRefreshActive,
    toggleAutoRefresh,
    isRefreshing,
    manualRefresh,
    lastUpdated,
    newItemsCount,
    latestBreakingHeadline,
    acknowledgeNewItems,
    isAudioAlertEnabled,
    setIsAudioAlertEnabled: () => setIsAudioAlertEnabled(prev => !prev),
    selectedDateKey,
    changeDateKey
  };
}
