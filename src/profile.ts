export const profile = {
  first: 'Divyam',
  last: 'Tiwari',
  theme: 'A portrait in eight moments',
  tagline: 'A little curiosity. A lot of life.',
  about: [
    'Hey, I’m Divyam. I’m easygoing, quick to laugh, and happiest when I get someone else laughing too.',
    'I’m curious by nature. My favorite part of making something is taking a simple idea and trying it a few different ways until it feels like me.',
  ],
  hobbies: [
    ['Content creation', 'I like trying out new ideas and making my own content.'],
    ['Reels', 'I watch short videos for a laugh or a fresh idea.'],
    ['Football', 'I enjoy following a match now and then.'],
    ['Online gaming', 'I like playing online games in my free time.'],
  ],
  closing: ['Thanks for', 'stopping by.'],
  contact: { approved: false, publicPhone: '' },
}

const { approved, publicPhone } = profile.contact
export const contact = approved && /^\+[1-9]\d{7,14}$/.test(publicPhone) ? 'tel:' + publicPhone : ''

// Input numbers refer to the original order in the conversation.
export const frames = [
  {
    input: 1,
    name: 'Maroon kurta',
    title: 'Evening light',
    position: '48% 10%',
    alt: 'Divyam wearing a maroon kurta, leaning on a stone balustrade under strings of lights.',
  },
  {
    input: 2,
    name: 'Headphones',
    title: 'On repeat',
    position: '43% 7%',
    alt: 'Divyam in an olive jacket, holding a headphone to his ear beside a window.',
  },
  {
    input: 3,
    name: 'Leather jacket',
    title: 'After dark',
    position: '51% 9%',
    alt: 'Divyam in a black and red leather jacket with blurred city lights behind him.',
  },
  {
    input: 7,
    name: 'Checked shirt',
    title: 'Soft light',
    position: '47% 10%',
    alt: 'A close portrait of Divyam in glasses and a beige checked shirt.',
  },
  {
    input: 5,
    name: 'Full-length suit',
    title: 'Blue on blue',
    position: '50% 15%',
    alt: 'Divyam in a navy waistcoat and trousers holding his jacket against an aqua wall.',
  },
  {
    input: 6,
    name: 'By the water',
    title: 'By the water',
    position: '48% 13%',
    alt: 'Divyam in a blue sweater and backpack, with water and a bridge behind him.',
  },
  {
    input: 4,
    name: 'Suit close-up',
    title: 'In navy',
    position: '48% 10%',
    alt: 'Divyam in a navy suit jacket and white shirt against a dark background.',
  },
  {
    input: 8,
    name: 'Black and white',
    title: 'In monochrome',
    position: '43% 8%',
    alt: 'Black-and-white portrait of Divyam in a ribbed sweater in a shaft of light.',
  },
]
export const number = (i: number) => String(i + 1).padStart(2, '0')
export const wrap = (i: number) => (i + frames.length) % frames.length
