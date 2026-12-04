import React from 'react';
import {profile} from '../data/projects';

function SocialIcon({platform}) {
  if (platform === 'instagram') return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <rect x="3.5" y="3.5" width="17" height="17" rx="5" stroke="currentColor" strokeWidth="1.65"/>
    <circle cx="12" cy="12" r="3.6" stroke="currentColor" strokeWidth="1.65"/>
    <circle cx="17" cy="7.2" r="1" fill="currentColor"/>
  </svg>;
  return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M20.5 11.8a8.5 8.5 0 0 1-12.68 7.4L3.5 20.5l1.2-4.2a8.5 8.5 0 1 1 15.8-4.5Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"/>
    <path d="M9.3 7.4c.3-.2.7-.1.8.2l.9 1.9c.1.3 0 .6-.3.9l-.5.5c.5 1.1 1.4 2.1 2.7 2.6l.6-.7c.2-.2.5-.3.8-.2l1.9.9c.4.2.4.7.2 1-.5.9-1.2 1.3-2.1 1.2-2.7-.3-6.2-3.5-6.1-6.1 0-1 .4-1.8 1.1-2.2Z" fill="currentColor"/>
  </svg>;
}

export default function SocialLinks({compact = false}) {
  return <ul className={`social-links ${compact ? 'social-links--compact' : ''}`} aria-label="Social profiles">
    {profile.socials.map(({platform, label, handle, url}) => <li key={label}>
      <a href={url} className="social-link" data-platform={platform} target="_blank" rel="noreferrer"
        aria-label={platform === 'instagram' ? `Instagram: ${label} ${handle}` : `WhatsApp: ${handle}`}>
        <span className="social-icon"><SocialIcon platform={platform}/></span>
        {!compact && <span className="social-name"><strong>{label}</strong><small>{handle}</small></span>}
      </a>
    </li>)}
  </ul>;
}
