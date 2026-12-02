/**
 * BLACKBOX SIGNAL — Release Pipeline & Signal Configuration
 *
 * This configuration controls the active Signal release,
 * supported audio codecs, current releases, and the evolving music timeline.
 *
 * Supported Audio Input Formats:
 * - .mp3 (audio/mpeg) — Recommended for cellular/web delivery
 * - .m4a (audio/mp4)  — High-efficiency AAC
 * Only the approved first 24 seconds of the master are exported publicly.
 *
 * To deploy the next transmission:
 * 1. Place your teaser into /assets/audio/ (e.g., signal-002.mp3)
 * 2. Update signalNumber, signalName, and audioSources below.
 */

const BLACKBOX_SIGNAL_CONFIG = {
  // Active Vault Transmission Identity
  signalNumber: '001',
  signalName: 'SIGNAL 001',
  transmissionStatus: 'TRANSMISSION ACTIVE',
  offlineStatus: 'SIGNAL OFFLINE',
  transmissionBadge: 'LORE // SIGNAL 001',
  tagline: 'The signal is out. Stream LORE by ELI3GANT on SoundCloud.',
  sourceModeLabel: '[ 24 SEC PREVIEW ]',

  // Audio Teaser Sources
  // Supports multi-codec candidate list with automatic browser capability detection:
  // M4A/AAC is first for Safari/mobile; MP3 is the playback fallback.
  // Both files contain only the first 24.000 seconds of the source master.
  audioSources: [
    {
      src: '/assets/audio/blackbox-signal.m4a',
      type: 'audio/mp4'
    },
    {
      src: '/assets/audio/blackbox-signal.mp3',
      type: 'audio/mpeg'
    }
  ],
  audioSource: '/assets/audio/blackbox-signal.m4a',

  // Starts at the source master’s 0:00.000 and ends at 0:24.000.
  teaserDurationSeconds: 24,

  // Current Releases (Graduated from the Vault)
  currentReleases: [
    {
      id: 'lore',
      title: 'LORE',
      format: 'Single',
      badge: 'OUT NOW',
      url: 'https://on.soundcloud.com/6lPmamar0vJAmHiE02',
      platform: 'SoundCloud',
      ctaLabel: 'Listen to LORE on SoundCloud'
    },
    {
      id: 'protocol',
      title: 'PROTOCOL',
      format: '5-Track EP',
      badge: 'OUT NOW',
      url: 'https://distrokid.com/hyperfollow/eli711/protocol?ref=release',
      platform: 'All Platforms',
      ctaLabel: 'Stream PROTOCOL'
    },
    {
      id: 'lets-get-lit',
      title: "LET'S GET LIT",
      format: 'Single',
      badge: 'SOUNDCLOUD',
      url: 'https://soundcloud.com/eli3gant/lgl-lets-get-lit',
      platform: 'SoundCloud',
      ctaLabel: 'Listen on SoundCloud'
    }
  ],

  // Music Timeline (Minimal & Mysterious)
  timeline: [
    {
      name: 'PROTOCOL',
      state: 'complete',
      statusText: 'OUT NOW'
    },
    {
      name: 'LORE',
      state: 'active',
      statusText: 'OUT NOW'
    },
    {
      name: '[ REDACTED ]',
      state: 'locked',
      statusText: 'ENCRYPTED'
    }
  ]
};

if (typeof window !== 'undefined') {
  window.BLACKBOX_SIGNAL_CONFIG = BLACKBOX_SIGNAL_CONFIG;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = BLACKBOX_SIGNAL_CONFIG;
}
