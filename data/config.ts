import type { AppConfig } from '@/types'

export const config: AppConfig = {
  // Her name — shown throughout the experience. EDIT ME.
  girlfriendName: 'Her Name',

  // A sweet nickname used in softer moments. EDIT ME.
  nickname: 'Love',

  // Accent theme color (rose glow by default)
  themeColor: '#ff8fbf',

  // Her birthday — display only. EDIT ME.
  specialDate: '26 August',

  // The date you two met / started — powers the "Time Together" tree.
  // Format: 'YYYY-MM-DDTHH:mm:00' (24-hour time, your local time zone).
  relationshipStart: '2024-01-01T00:00:00',

  // The final, most personal message of the whole experience.
  endingMessage:
    'Every little thing about you feels like something I wasn\u2019t expecting but always needed. Whatever today brings, I just wanted you to know how loved you are \u2014 today, and every day after this one.',

  // Drop an mp3 into /public/assets/music/ and put its path here, or leave null.
  backgroundMusic: null,
}
