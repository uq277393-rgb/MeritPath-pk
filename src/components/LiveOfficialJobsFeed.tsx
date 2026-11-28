import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  Globe,
  Pin,
  PlayCircle,
  RefreshCw,
  ShieldAlert,
} from 'lucide-react';
import { LiveJobsFeedResponse, LiveOfficialJob } from '../types/exam';
import {
  fetchLiveOfficialJobs,
  OFFICIAL_JOB_PORTALS,
  refreshLiveOfficialJobs,
  toSafeExternalUrl,
} from '../utils/liveJobs';
import { slugifyJobTitle } from '../utils/autoJobPrep';
import { isPlainLeftClick } from '../utils/seo';

interface LiveOfficialJobsFeedProps {
  onSelectPost: (orgId: string, postId: string) => void;
  onOpenAutoJobSyllabus?: (job: LiveOfficialJob) => void;
  onStartAutoJobTest?: (job: LiveOfficialJob) => void;
  onPinToCloud?: (job: LiveOfficialJob) => Promise<void>;
  pinnedTitles?: Set<string>;
}

export const LiveOfficialJobsFeed: React.FC<LiveOfficialJobsFeedProps> = ({
  onSelectPost,
  onOpenAutoJobSyllabus,
  onStartAutoJobTest,
  onPinToCloud,
  pinnedTitles,
}) => {
  const [feed, setFeed] = useState<LiveJobsFeedResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [noticeMsg, setNoticeMsg] = useState<string | null>(null);
  const [regionFilter, setRegionFilter] = useState<'All' | 'Pakistan' | 'AJK'>('All');
  const [pinningId, setPinningId] = useState<string | null>(null);

  const loadFeed = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const data = await fetchLiveOfficialJobs();
      setFeed(data);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to fetch live official job announcements.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadFeed();
  }, [loadFeed]);

  const handleManualRefresh = async () => {
    if (refreshing) return;
    setRefreshing(true);
    setErrorMsg(null);
    setNoticeMsg(null);
    try {
      const data = await refreshLiveOfficialJobs();
      setFeed(data);
      if (data.cooldownRemainingSeconds && data.cooldownRemainingSeconds > 0) {
        setNoticeMsg(
          `Official portals were synced moments ago. Next manual re-check available in ${data.cooldownRemainingSeconds}s.`
        );
      } else {
        setNoticeMsg('Official Pakistan & AJK portals checked and synced just now.');
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Could not refresh live official jobs.'
      );
    } finally {
      setRefreshing(false);
    }
  };

  const handlePinJob = async (job: LiveOfficialJob) => {
    if (!onPinToCloud || pinningId) return;
    setPinningId(job.id);
    setNoticeMsg(null);
    try {
      await onPinToCloud(job);
      setNoticeMsg(`Saved "${job.title}" to Cloud Exam Bulletins.`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to pin job update.');
    } finally {
      setPinningId(null);
    }
  };

  const filteredJobs = useMemo(() => {
    const items = feed?.jobs || [];
    if (regionFilter === 'All') return items;
    return items.filter((j) => j.region === regionFilter);
  }, [feed, regionFilter]);

  const formattedLastSync = useMemo(() => {
    if (!feed?.lastSyncedAt) return null;
    try {
      return new Date(feed.lastSyncedAt).toLocaleString('en-PK', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return feed.lastSyncedAt;
    }
  }, [feed]);

  return (
    <div className="space-y-5">
      {/* Auto-Sync Header Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-700">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" aria-hidden="true" />
            <span>
              Auto-Updating Official Job Feed · Syncs Every {feed?.autoSyncIntervalHours || 1} Hour · Auto Syllabus &amp; Test Ready
            </span>
          </div>
          <h3 className="font-display text-xl sm:text-2xl font-bold text-[#08182e]">
            Live Pakistan &amp; Azad Kashmir Govt Job Announcements
          </h3>
          <p className="text-xs sm:text-sm text-slate-600">
            Automatically scans official federal, provincial, AJK, defence, police, and testing portals and generates post-wise Syllabus &amp; 100-MCQ Practice Tests for every announced job.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {formattedLastSync && (
            <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 bg-slate-100 px-3 py-2 rounded-lg tabular-nums">
              <Clock className="w-3.5 h-3.5 text-slate-500" />
              Updated: {formattedLastSync}
            </span>
          )}
          <button
            type="button"
            onClick={handleManualRefresh}
            disabled={refreshing || loading}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white text-xs sm:text-sm font-semibold whitespace-nowrap cursor-pointer min-h-[40px]"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            {refreshing ? 'Checking Portals...' : 'Sync Official Portals Now'}
          </button>
        </div>
      </div>

      {/* Region Filter Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-1">
          {(['All', 'Pakistan', 'AJK'] as const).map((region) => {
            const active = regionFilter === region;
            const count =
              region === 'All'
                ? feed?.jobs.length || 0
                : (feed?.jobs || []).filter((j) => j.region === region).length;
            return (
              <button
                key={region}
                type="button"
                onClick={() => setRegionFilter(region)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#08182e] text-white'
                    : 'text-slate-600 hover:text-[#08182e]'
                }`}
              >
                {region === 'All' ? 'All (Pak & AJK)' : region === 'AJK' ? 'Azad Kashmir (AJK)' : 'Pakistan'}
                {feed ? ` (${count})` : ''}
              </button>
            );
          })}
        </div>

        <div className="text-xs text-slate-500">
          Always confirm final challan & eligibility on the linked official portal before applying.
        </div>
      </div>

      {noticeMsg && (
        <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-xs sm:text-sm text-emerald-800">
          {noticeMsg}
        </div>
      )}

      {feed?.searchSupplementStatus === 'quota_cooldown' && (
        <div className="rounded-lg bg-slate-50 border border-slate-200 px-4 py-2.5 text-xs text-slate-600">
          Showing direct official government portals (KPPSC, ETEA, SPSC). Extended Google Search grounding is paused until Gemini API quota resets or a billing-enabled key is active in Settings &gt; Secrets.
        </div>
      )}

      {errorMsg && (
        <div className="rounded-xl bg-amber-50 border border-amber-300 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5 text-xs sm:text-sm text-amber-900">
            <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
          <button
            type="button"
            onClick={loadFeed}
            className="px-3 py-1.5 rounded-lg bg-amber-700 hover:bg-amber-800 text-white text-xs font-semibold shrink-0 cursor-pointer"
          >
            Retry Sync
          </button>
        </div>
      )}

      {/* Loading Skeleton */}
      {loading ? (
        <div className="grid grid-cols-1 gap-4 py-2">
          {[1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 animate-pulse space-y-2.5"
            >
              <div className="h-3 w-48 bg-slate-200 rounded" />
              <div className="h-5 w-3/4 bg-slate-200 rounded" />
              <div className="h-3.5 w-full bg-slate-200 rounded" />
            </div>
          ))}
        </div>
      ) : filteredJobs.length > 0 ? (
        <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl bg-white overflow-hidden">
          {filteredJobs.map((job) => {
            const safeUrl = toSafeExternalUrl(job.officialUrl);
            const alreadyPinned = pinnedTitles?.has(job.title.toLowerCase());
            return (
              <div
                key={job.id}
                className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-slate-50/60 transition-colors"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span
                      className={`font-semibold ${
                        job.region === 'AJK' ? 'text-amber-700' : 'text-emerald-700'
                      }`}
                    >
                      {job.region === 'AJK' ? 'Azad Kashmir (AJK)' : 'Pakistan'}
                    </span>
                    <span className="text-slate-300" aria-hidden="true">·</span>
                    <span className="font-medium text-slate-700">{job.department}</span>
                    <span className="text-slate-300" aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 text-slate-600">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      Announced: {job.announcedDate}
                    </span>
                    <span className="text-slate-300" aria-hidden="true">·</span>
                    <span className="font-semibold text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded">
                      {job.deadlineLabel}
                    </span>
                  </div>

                  <h4 className="font-display text-base sm:text-lg font-bold text-[#08182e]">
                    {job.title}
                  </h4>

                  <p className="text-xs sm:text-sm text-slate-600 max-w-3xl leading-relaxed">
                    {job.summary}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  {safeUrl && (
                    <a
                      href={safeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 hover:border-[#08182e] bg-white text-xs sm:text-sm font-semibold text-[#08182e] whitespace-nowrap min-h-[42px]"
                    >
                      <Globe className="w-4 h-4 text-emerald-700" />
                      <span>{job.officialSourceName}</span>
                      <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                    </a>
                  )}

                  <a
                    href={`/syllabus/live/${encodeURIComponent(slugifyJobTitle(job.title))}`}
                    onClick={(e) => {
                      if (!isPlainLeftClick(e)) return;
                      e.preventDefault();
                      if (onOpenAutoJobSyllabus) {
                        onOpenAutoJobSyllabus(job);
                      } else {
                        onSelectPost(job.targetOrgId, job.targetPostId);
                      }
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#08182e] hover:bg-[#0f2747] text-white text-xs sm:text-sm font-semibold whitespace-nowrap cursor-pointer min-h-[42px]"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    Auto Syllabus
                  </a>

                  {onStartAutoJobTest && (
                    <button
                      type="button"
                      onClick={() => onStartAutoJobTest(job)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-semibold whitespace-nowrap cursor-pointer min-h-[42px]"
                    >
                      <PlayCircle className="w-4 h-4" />
                      Auto Test (100 MCQs)
                    </button>
                  )}

                  {onPinToCloud && (
                    <button
                      type="button"
                      disabled={alreadyPinned || pinningId === job.id}
                      onClick={() => handlePinJob(job)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 disabled:opacity-60 text-emerald-800 text-xs font-semibold whitespace-nowrap cursor-pointer min-h-[42px]"
                    >
                      <Pin className="w-3.5 h-3.5" />
                      {alreadyPinned ? 'Pinned' : pinningId === job.id ? 'Saving...' : 'Pin Bulletin'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        !errorMsg && (
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-6 text-center text-sm text-slate-600">
            No announcements matched the selected region filter. Switch to <strong>All (Pak & AJK)</strong> or click <strong>Sync Official Portals Now</strong>.
          </div>
        )
      )}

      {/* Grounded Official Source Citations + Quick Official Portals Directory */}
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
        {feed && feed.sources.length > 0 && (
          <div className="space-y-1.5">
            <div className="text-xs font-semibold text-slate-700">
              Verified Search Sources Grounding This Feed
            </div>
            <div className="flex flex-wrap gap-2">
              {feed.sources.map((src) => {
                const safeSrc = toSafeExternalUrl(src.url);
                if (!safeSrc) return null;
                return (
                  <a
                    key={safeSrc}
                    href={safeSrc}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white border border-slate-200 hover:border-emerald-600 text-[11px] text-slate-700 hover:text-emerald-800 max-w-[240px] truncate"
                  >
                    <ExternalLink className="w-3 h-3 shrink-0 text-emerald-700" />
                    <span className="truncate">{src.title}</span>
                  </a>
                );
              })}
            </div>
          </div>
        )}

        <div className="pt-2 border-t border-slate-200/80">
          <div className="text-xs font-semibold text-slate-700 mb-2">
            Direct Official Pakistan & AJK Recruitment Portals
          </div>
          <div className="flex flex-wrap gap-2">
            {OFFICIAL_JOB_PORTALS.map((portal) => (
              <a
                key={portal.url}
                href={portal.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white border border-slate-200 hover:border-[#08182e] text-[11px] font-medium text-slate-700 hover:text-[#08182e]"
              >
                <span className={portal.region === 'AJK' ? 'text-amber-700 font-bold' : 'text-emerald-700 font-bold'}>
                  {portal.region}
                </span>
                <span>{portal.name}</span>
                <ExternalLink className="w-2.5 h-2.5 text-slate-400" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
