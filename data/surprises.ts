import type { Surprise } from '@/types'

// EDIT ME — small hidden treats tucked into the night sky. `image` and
// `audio` are optional; leave them blank/undefined if you don't have one yet.
export const surprises: Surprise[] = [
  {
    id: 's1',
    type: 'moon',
    label: 'The moon',
    title: 'To The Moon & Back',
    message: 'Write a short, sweet distance-themed note here.',
    image: '',
    audio: undefined,
  },
  {
    id: 's2',
    type: 'gift',
    label: 'A little gift',
    title: 'Something Just For You',
    message: 'Write your birthday message to her here.',
    image: '',
    audio: undefined,
  },
  {
    id: 's3',
    type: 'star',
    label: 'A wishing star',
    title: 'Make A Wish',
    message: 'Write what you wish for her this year.',
    image: undefined,
    audio: undefined,
  },
  {
    id: 's4',
    type: 'teddy',
    label: 'A cuddly friend',
    title: 'A Hug, Whenever You Need One',
    message: 'Write a comforting, reassuring note here.',
    image: '',
    audio: undefined,
  },
]
