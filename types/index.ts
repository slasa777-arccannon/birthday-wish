// Shared type definitions for the birthday experience.

export interface Memory {
  id: string
  title: string
  date: string
  message: string
  /** Path under /public, e.g. "/assets/photos/your-photo.jpg", or '' for placeholder */
  image: string
}

export interface HeartMessage {
  id: string
  message: string
  emoji: string
}

export interface Surprise {
  id: string
  /** Which icon to render: moon | gift | star | teddy */
  type: 'moon' | 'gift' | 'star' | 'teddy'
  label: string
  title: string
  message: string
  /** Optional photo path under /public */
  image?: string
  /** Optional audio path under /public */
  audio?: string
}

export interface AppConfig {
  girlfriendName: string
  nickname: string
  themeColor: string
  specialDate: string
  /** ISO-ish datetime string marking when the relationship/story began. */
  relationshipStart: string
  endingMessage: string
  /** Background music path under /public, or null if none yet */
  backgroundMusic: string | null
}

export type SceneId =
  | 'loader'
  | 'intro'
  | 'reveal'
  | 'rosebloom'
  | 'memories'
  | 'timetree'
  | 'hearts'
  | 'surprises'
  | 'letter'
  | 'final'
