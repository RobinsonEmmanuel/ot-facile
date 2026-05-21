import React from 'react';
import { Alert } from '../types';

type ChannelId = 'facebook' | 'instagram' | 'website' | 'google' | 'press' | 'monitor';

interface SourceChannel {
  id: ChannelId;
  label: string;
}

const CHANNEL_ICONS: Record<ChannelId, React.ReactNode> = {
  facebook: <span className="font-sans font-black text-[15px] leading-none">f</span>,
  instagram: <span className="material-symbols-outlined text-[17px]">photo_camera</span>,
  website: <span className="material-symbols-outlined text-[17px]">language</span>,
  google: <span className="material-symbols-outlined text-[17px]">location_on</span>,
  press: <span className="material-symbols-outlined text-[17px]">newspaper</span>,
  monitor: <span className="material-symbols-outlined text-[17px]">rss_feed</span>,
};

export function parseSourceChannels(source: string): SourceChannel[] {
  const s = source.toLowerCase();
  const channels: SourceChannel[] = [];

  if (s.includes('facebook')) channels.push({ id: 'facebook', label: 'Facebook' });
  if (s.includes('instagram')) channels.push({ id: 'instagram', label: 'Instagram' });
  if (s.includes('site officiel') || s.includes('site web')) {
    channels.push({ id: 'website', label: 'Site officiel' });
  }
  if (s.includes('google')) channels.push({ id: 'google', label: 'Google Places' });
  if (s.includes('presse')) channels.push({ id: 'press', label: 'Presse' });

  if (channels.length === 0) {
    channels.push({ id: 'monitor', label: source });
  }

  return channels;
}

export function buildValidationSummary(alert: Alert): string {
  const desc = alert.description.trim();
  const parts: string[] = [];

  if (alert.datesText) parts.push(alert.datesText);
  if (desc) parts.push(desc);
  else if (alert.location) parts.push(alert.location);
  else if (parts.length === 0) return '';

  let summary = parts.join(' — ');

  if (alert.location && desc && !summary.toLowerCase().includes(alert.location.toLowerCase())) {
    summary += ` · ${alert.location}`;
  }

  return summary;
}

export function formatCategoryLabel(category: string): string {
  const normalized = category.trim().toLowerCase();
  const map: Record<string, string> = {
    horaires: 'Horaires',
    horaire: 'Horaires',
    prix: 'Prix',
    'exposition temporaire': 'Exposition temporaire',
    'fermeture exceptionnelle': 'Fermeture exceptionnelle',
    acquisition: 'Acquisition',
    sécurité: 'Sécurité',
  };
  if (map[normalized]) return map[normalized];
  return category
    .toLowerCase()
    .replace(/_/g, ' ')
    .replace(/\b\w/g, c => c.toUpperCase());
}

function SourcePictos({ source }: { source: string }) {
  const channels = parseSourceChannels(source);

  return (
    <div className="flex items-center gap-1.5 shrink-0">
      {channels.map(channel => (
        <div
          key={channel.id}
          title={channel.label}
          aria-label={channel.label}
          className="w-11 h-11 rounded-full bg-[#191e55]/10 border border-[#191e55]/15 text-[#020441] flex items-center justify-center"
        >
          {CHANNEL_ICONS[channel.id]}
        </div>
      ))}
    </div>
  );
}

interface AlertCardContentProps {
  alert: Alert;
  interactive?: boolean;
  actionsMuted?: boolean;
  onComplete?: () => void;
  onEdit?: () => void;
  onPointerDownCapture?: (e: React.PointerEvent) => void;
}

export default function AlertCardContent({
  alert,
  interactive = false,
  actionsMuted = false,
  onComplete,
  onEdit,
  onPointerDownCapture,
}: AlertCardContentProps) {
  const detected = alert.detectedDate.replace(/^Détecté le\s*/i, '');

  return (
    <>
      <div className="flex items-center justify-between gap-3 mb-4 pb-3 border-b border-[#191e55]/10">
        <SourcePictos source={alert.source} />
        <time className="px-3 py-1.5 rounded-xl bg-zinc-100 border border-zinc-200 text-[11px] font-semibold text-[#191e55] tabular-nums shrink-0">
          {detected}
        </time>
      </div>

      <div className="flex-1 flex flex-col min-h-0 gap-3">
        <span className="self-start text-[11px] font-semibold text-[#c56f08] bg-[#fe9d31]/12 px-2 py-0.5 rounded-md">
          {formatCategoryLabel(alert.category)}
        </span>

        <h3 className="font-display font-bold text-2xl text-[#020441] leading-tight line-clamp-2">
          {alert.title}
        </h3>

        <p className="flex-1 text-[14px] text-[#1b1b1f]/85 leading-snug line-clamp-5 border-l-2 border-[#fe9d31]/40 pl-3">
          {buildValidationSummary(alert)}
        </p>
      </div>

      {interactive ? (
        <div
          className={`grid grid-cols-2 gap-3 mt-4 pt-3 border-t border-gray-100 shrink-0 ${
            actionsMuted ? 'opacity-60 pointer-events-none' : ''
          }`}
        >
          <button
            id={`btn-complete-oncard-${alert.id}`}
            type="button"
            onPointerDown={onPointerDownCapture}
            onClick={onComplete}
            className="py-2.5 px-3 bg-white hover:bg-zinc-200 active:scale-95 transition-all text-[#020441] font-bold text-xs rounded-2xl flex items-center justify-center gap-2 cursor-pointer border border-zinc-300 hover:border-zinc-400 shadow-sm"
          >
            <span className="material-symbols-outlined text-sm font-bold">add</span>
            <span>COMPLÉTER</span>
          </button>
          <button
            id={`btn-edit-oncard-${alert.id}`}
            type="button"
            onPointerDown={onPointerDownCapture}
            onClick={onEdit}
            className="py-2.5 px-3 bg-white hover:bg-zinc-200 active:scale-95 transition-all text-[#020441] font-bold text-xs rounded-2xl flex items-center justify-center gap-2 cursor-pointer border border-zinc-300 hover:border-zinc-400 shadow-sm"
          >
            <span className="material-symbols-outlined text-sm">edit</span>
            <span>MODIFIER</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 mt-4 pt-3 border-t border-gray-100 opacity-60 shrink-0">
          <div className="py-2.5 px-3 bg-white border border-zinc-200 text-[#191e55]/70 font-bold text-xs rounded-2xl flex items-center justify-center gap-2 shadow-sm">
            <span className="material-symbols-outlined text-sm font-bold">add</span>
            <span>COMPLÉTER</span>
          </div>
          <div className="py-2.5 px-3 bg-white border border-zinc-200 text-[#191e55]/70 font-bold text-xs rounded-2xl flex items-center justify-center gap-2 shadow-sm">
            <span className="material-symbols-outlined text-sm">edit</span>
            <span>MODIFIER</span>
          </div>
        </div>
      )}
    </>
  );
}
