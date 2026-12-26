import React, { useRef, useState, useEffect } from 'react';
import {
  PlayCircle,
  Download,
  Clock,
  ArrowLeft,
  ShieldCheck,
  Smartphone,
  QrCode,
  Receipt,
  FolderOpen,
  Film
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

const DEFAULT_VIDEO_NAME = 'hotel_matoshree_deep_hindi_guide.mp4';

const CHAPTERS = [
  { time: 0, labelTime: '0:00', title: '3-Role Login & EN / हिं / म Languages', desc: 'Admin, Staff Mobile & Customer Portal intro' },
  { time: 35, labelTime: '0:35', title: 'Admin: Menu & Table Services Builder', desc: 'Add dishes, water/cleaning services & stock toggles' },
  { time: 70, labelTime: '1:10', title: 'Admin: Tables & QR Code Standees', desc: 'Create table numbers & print Table/Staff QRs' },
  { time: 97, labelTime: '1:37', title: 'Admin: Staff Logins & Salary Counter', desc: 'Add staff PINs, attendance, bonus & pay salary' },
  { time: 126, labelTime: '2:06', title: 'Live Customer QR + Staff Mobile Sync', desc: 'Order, confirm message, repeat order & UPI pay' },
  { time: 206, labelTime: '3:26', title: 'Admin: Billing Counter & Reports', desc: 'Itemized table bills, revenue & top dishes analytics' },
];

export default function VideoGuideView({ onBack = null }) {
  const { t } = useLanguage();
  const videoRef = useRef(null);
  const [activeChapter, setActiveChapter] = useState(0);
  const [videos, setVideos] = useState([
    {
      filename: DEFAULT_VIDEO_NAME,
      sizeMB: 7.74,
      url: `/api/videos/${encodeURIComponent(DEFAULT_VIDEO_NAME)}`
    }
  ]);
  const [selectedVideo, setSelectedVideo] = useState(DEFAULT_VIDEO_NAME);

  useEffect(() => {
    fetch('/api/videos')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.videos?.length) {
          setVideos(data.videos);
          const hasDefault = data.videos.some((v) => v.filename === DEFAULT_VIDEO_NAME);
          setSelectedVideo(hasDefault ? DEFAULT_VIDEO_NAME : data.videos[0].filename);
        }
      })
      .catch(() => {});
  }, []);

  const currentVideoObj = videos.find((v) => v.filename === selectedVideo) || videos[0];
  const currentSrc = currentVideoObj?.url || `/videos/${DEFAULT_VIDEO_NAME}`;

  const handleJump = (sec, idx) => {
    setActiveChapter(idx);
    if (videoRef.current) {
      videoRef.current.currentTime = sec;
      videoRef.current.play().catch(() => {});
    }
  };

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            {onBack && (
              <button
                onClick={onBack}
                className="px-3 py-1.5 rounded-xl bg-white hover:bg-stone-50 border border-stone-200 text-xs font-bold text-stone-700 flex items-center gap-1.5 transition"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                {t.videoGuide.backPortal}
              </button>
            )}
            <h1 className="text-2xl font-extrabold tracking-tight text-stone-900 flex items-center gap-2.5">
              <span className="p-2 rounded-xl bg-orange-100 text-orange-700">
                <PlayCircle className="w-6 h-6" />
              </span>
              {t.videoGuide.title}
            </h1>
          </div>
          <p className="text-sm text-stone-500 mt-1">{t.videoGuide.subtitle}</p>
        </div>

        <a
          href={currentSrc}
          download={selectedVideo}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#231712] hover:bg-stone-800 text-amber-300 font-bold text-xs shadow-sm transition shrink-0"
        >
          <Download className="w-4 h-4" />
          {t.videoGuide.downloadBtn}
        </a>
      </div>

      {/* Player + Chapters Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-4">
          <div className="pune-card-elevated overflow-hidden bg-stone-950 border-2 border-orange-200">
            <video
              key={currentSrc}
              ref={videoRef}
              src={currentSrc}
              controls
              playsInline
              preload="metadata"
              className="w-full aspect-video bg-black"
            />
            <div className="p-4 bg-white border-t border-stone-200 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-4 text-stone-600 font-semibold flex-wrap">
                <span className="flex items-center gap-1"><ShieldCheck className="w-3.5 h-3.5 text-orange-600" /> Admin</span>
                <span className="flex items-center gap-1"><Smartphone className="w-3.5 h-3.5 text-teal-600" /> Staff Mobile</span>
                <span className="flex items-center gap-1"><QrCode className="w-3.5 h-3.5 text-emerald-600" /> Customer QR</span>
                <span className="flex items-center gap-1"><Receipt className="w-3.5 h-3.5 text-amber-600" /> Billing & Reports</span>
              </div>
              <span className="text-[11px] font-bold text-orange-700 bg-orange-50 px-2.5 py-0.5 rounded-full border border-orange-200">
                {selectedVideo}
              </span>
            </div>
          </div>

          {/* Videos loaded from E:\BRS AI HUB\videos */}
          <div className="pune-card p-4 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-extrabold text-stone-800 flex items-center gap-1.5">
                <FolderOpen className="w-4 h-4 text-orange-600" />
                Videos Library (`E:\BRS AI HUB\videos`)
              </span>
              <span className="text-[11px] text-stone-500 font-semibold">{videos.length} video(s)</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {videos.map((v) => {
                const isActive = v.filename === selectedVideo;
                return (
                  <button
                    key={v.filename}
                    onClick={() => setSelectedVideo(v.filename)}
                    className={`p-3 rounded-xl border text-left transition flex items-center justify-between gap-2 ${
                      isActive
                        ? 'bg-orange-50 border-orange-400 shadow-sm'
                        : 'bg-stone-50 border-stone-200 hover:bg-white hover:border-orange-300'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                        isActive ? 'bg-orange-600 text-white' : 'bg-[#231712] text-amber-300'
                      }`}>
                        <Film className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-extrabold text-stone-900 truncate">{v.filename}</div>
                        <div className="text-[10px] text-stone-500">{v.sizeMB} MB</div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Interactive Chapters List (4 cols) */}
        <div className="lg:col-span-4 pune-card p-4 space-y-3">
          <h2 className="font-extrabold text-sm text-stone-900 flex items-center gap-2 border-b border-stone-100 pb-2.5">
            <Clock className="w-4 h-4 text-orange-600" />
            {t.videoGuide.chaptersTitle}
          </h2>

          <div className="space-y-2">
            {CHAPTERS.map((ch, idx) => {
              const isActive = activeChapter === idx;
              return (
                <button
                  key={ch.labelTime}
                  onClick={() => handleJump(ch.time, idx)}
                  className={`w-full text-left p-3 rounded-xl border transition flex items-start gap-3 ${
                    isActive
                      ? 'bg-orange-50 border-orange-400 shadow-sm'
                      : 'bg-stone-50 border-stone-200 hover:bg-white hover:border-orange-300'
                  }`}
                >
                  <span className={`px-2 py-0.5 rounded-lg font-mono text-[11px] font-black shrink-0 ${
                    isActive ? 'bg-orange-600 text-white' : 'bg-[#231712] text-amber-300'
                  }`}>
                    {ch.labelTime}
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs font-extrabold text-stone-900">{ch.title}</div>
                    <div className="text-[11px] text-stone-500 mt-0.5 leading-snug">{ch.desc}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
