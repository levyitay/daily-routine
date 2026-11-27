import {
  KidCharacterGender,
  KidProfile,
  KidThemeColor,
  RoutineCatalogItem,
} from '../types/routine';

export function getRoutineItemImage(
  item: RoutineCatalogItem,
  gender?: KidCharacterGender
): string {
  if (item.isCustom) {
    return item.imageUrl;
  }
  if (gender === 'female' && item.femaleImageUrl) {
    return item.femaleImageUrl;
  }
  if (gender === 'male' && item.maleImageUrl) {
    return item.maleImageUrl;
  }
  return item.imageUrl;
}

export const KID_THEME_PALETTES: Record<
  KidThemeColor,
  {
    label: string;
    bgSoft: string;
    bgBadge: string;
    border: string;
    text: string;
    ring: string;
    accentHex: string;
  }
> = {
  sunshine: {
    label: 'Sunny Gold',
    bgSoft: 'bg-amber-50',
    bgBadge: 'bg-amber-400',
    border: 'border-amber-300',
    text: 'text-amber-900',
    ring: 'ring-amber-400',
    accentHex: '#F59E0B',
  },
  peach: {
    label: 'Cozy Peach',
    bgSoft: 'bg-orange-50',
    bgBadge: 'bg-orange-400',
    border: 'border-orange-300',
    text: 'text-orange-900',
    ring: 'ring-orange-400',
    accentHex: '#FB923C',
  },
  sky: {
    label: 'Sky Blue',
    bgSoft: 'bg-sky-50',
    bgBadge: 'bg-sky-400',
    border: 'border-sky-300',
    text: 'text-sky-900',
    ring: 'ring-sky-400',
    accentHex: '#38BDF8',
  },
  mint: {
    label: 'Mint Meadow',
    bgSoft: 'bg-emerald-50',
    bgBadge: 'bg-emerald-400',
    border: 'border-emerald-300',
    text: 'text-emerald-900',
    ring: 'ring-emerald-400',
    accentHex: '#34D399',
  },
  lavender: {
    label: 'Lavender Dream',
    bgSoft: 'bg-purple-50',
    bgBadge: 'bg-purple-400',
    border: 'border-purple-300',
    text: 'text-purple-900',
    ring: 'ring-purple-400',
    accentHex: '#C084FC',
  },
  berry: {
    label: 'Berry Rose',
    bgSoft: 'bg-rose-50',
    bgBadge: 'bg-rose-400',
    border: 'border-rose-300',
    text: 'text-rose-900',
    ring: 'ring-rose-400',
    accentHex: '#FB7185',
  },
};

export const DEFAULT_AVATAR_PRESETS = [
  {
    id: 'avatar-maya',
    label: 'Maya',
    url: '/images/routines/get_dressed.jpg?v=2',
  },
  {
    id: 'avatar-leo',
    label: 'Leo',
    url: '/images/routines/good_morning.jpg?v=2',
  },
  {
    id: 'avatar-brush',
    label: 'Sunny',
    url: '/images/routines/brush_hair.jpg?v=2',
  },
  {
    id: 'avatar-star',
    label: 'Super Star',
    url: '/images/routines/vitamin_medicine.jpg?v=2',
  },
];

export const PREDEFINED_ROUTINE_ITEMS: RoutineCatalogItem[] = [
  {
    id: 'good-morning',
    title: 'Good Morning!',
    subtitle: 'Wake up with a big stretch and a smile',
    imageUrl: '/images/routines/good_morning.jpg?v=2',
    maleImageUrl: '/images/routines/good_morning.jpg?v=2',
    femaleImageUrl: '/images/routines/good_morning_girl.jpg?v=1',
    category: 'morning',
    encouragementPhrases: [
      'Good morning sunshine! What a wonderful way to start the day!',
      'Rise and shine! You are awake and ready for an awesome morning!',
    ],
  },
  {
    id: 'toilette',
    title: 'Use the Toilette',
    subtitle: 'Go potty and wash hands with soap',
    imageUrl: '/images/routines/toilette.jpg?v=2',
    maleImageUrl: '/images/routines/toilette.jpg?v=2',
    femaleImageUrl: '/images/routines/toilette_girl.jpg?v=1',
    category: 'both',
    encouragementPhrases: [
      'Sparkling clean hands! Awesome job using the toilette!',
      'Great job going potty and washing up!',
    ],
  },
  {
    id: 'wash-hands',
    title: 'Wash Hands',
    subtitle: 'Scrub with warm water and soap bubbles',
    imageUrl: '/images/routines/wash_hands.jpg?v=2',
    maleImageUrl: '/images/routines/wash_hands.jpg?v=2',
    femaleImageUrl: '/images/routines/wash_hands_girl.jpg?v=1',
    category: 'both',
    encouragementPhrases: [
      'Sparkling clean hands! Great job washing up with soap!',
      'All clean and germ-free! High five!',
    ],
  },
  {
    id: 'brush-teeth',
    title: 'Brush Teeth',
    subtitle: 'Brush top, bottom, and all around for 2 minutes',
    imageUrl: '/images/routines/brush_teeth.jpg?v=2',
    maleImageUrl: '/images/routines/brush_teeth.jpg?v=2',
    femaleImageUrl: '/images/routines/brush_teeth_girl.jpg?v=1',
    category: 'both',
    encouragementPhrases: [
      'Look at those super shiny, minty-fresh teeth!',
      'Sparkle power! Your smile is shining bright!',
    ],
  },
  {
    id: 'get-dressed',
    title: 'Get Dressed',
    subtitle: 'Put on comfy clothes for the day',
    imageUrl: '/images/routines/get_dressed.jpg?v=2',
    femaleImageUrl: '/images/routines/get_dressed.jpg?v=2',
    maleImageUrl: '/images/routines/get_dressed_boy.jpg?v=1',
    category: 'morning',
    encouragementPhrases: [
      'Looking sharp! You got dressed all by yourself!',
      'Super outfit! You are ready for today’s adventures!',
    ],
  },
  {
    id: 'eat-breakfast',
    title: 'Eat Breakfast',
    subtitle: 'Fuel up with yummy food and drink',
    imageUrl: '/images/routines/eat_breakfast.jpg?v=2',
    maleImageUrl: '/images/routines/eat_breakfast.jpg?v=2',
    femaleImageUrl: '/images/routines/eat_breakfast_girl.jpg?v=1',
    category: 'morning',
    encouragementPhrases: [
      'Yum yum! Your tummy is full of super energy!',
      'Great job eating a healthy breakfast!',
    ],
  },
  {
    id: 'vitamin-medicine',
    title: 'Vitamin / Medicine',
    subtitle: 'Take daily vitamin or medicine for strong health',
    imageUrl: '/images/routines/vitamin_medicine.jpg?v=2',
    maleImageUrl: '/images/routines/vitamin_medicine.jpg?v=2',
    femaleImageUrl: '/images/routines/vitamin_medicine_girl.jpg?v=1',
    category: 'both',
    encouragementPhrases: [
      'Health power-up complete! Growing strong every day!',
      'Super job taking your vitamin and medicine!',
    ],
  },
  {
    id: 'brush-hair',
    title: 'Brush Hair',
    subtitle: 'Comb and style hair neat and tidy',
    imageUrl: '/images/routines/brush_hair.jpg?v=2',
    femaleImageUrl: '/images/routines/brush_hair.jpg?v=2',
    maleImageUrl: '/images/routines/brush_hair_boy.jpg?v=1',
    category: 'morning',
    encouragementPhrases: [
      'So neat and tidy! Your hair looks fantastic!',
      'Awesome brushing! You look ready to shine!',
    ],
  },
  {
    id: 'pack-backpack',
    title: 'Pack Backpack',
    subtitle: 'Check water bottle, lunchbox, and bag',
    imageUrl: '/images/routines/pack_backpack.jpg?v=2',
    maleImageUrl: '/images/routines/pack_backpack.jpg?v=2',
    femaleImageUrl: '/images/routines/pack_backpack_girl.jpg?v=1',
    category: 'morning',
    encouragementPhrases: [
      'Backpack packed and ready to roll!',
      'You remembered your gear like a true explorer!',
    ],
  },
  {
    id: 'put-on-jacket',
    title: 'Put on Jacket',
    subtitle: 'Cozy up and zip your jacket',
    imageUrl: '/images/routines/put_on_jacket.jpg?v=2',
    femaleImageUrl: '/images/routines/put_on_jacket.jpg?v=2',
    maleImageUrl: '/images/routines/put_on_jacket_boy.jpg?v=1',
    category: 'morning',
    encouragementPhrases: [
      'Zipped up and cozy! Great job putting on your jacket!',
      'All bundled up and ready to head outside!',
    ],
  },
  {
    id: 'put-on-shoes',
    title: 'Put on Shoes',
    subtitle: 'Slip on socks and shoes by the door',
    imageUrl: '/images/routines/put_on_shoes.jpg?v=2',
    femaleImageUrl: '/images/routines/put_on_shoes.jpg?v=2',
    maleImageUrl: '/images/routines/put_on_shoes_boy.jpg?v=1',
    category: 'morning',
    encouragementPhrases: [
      'Shoes are on! Your feet are ready for action!',
      'Awesome job putting on your shoes!',
    ],
  },
  {
    id: 'tidy-toys',
    title: 'Tidy Up Toys',
    subtitle: 'Put toys and books back in their cozy home',
    imageUrl: '/images/routines/tidy_toys.jpg?v=2',
    maleImageUrl: '/images/routines/tidy_toys.jpg?v=2',
    femaleImageUrl: '/images/routines/tidy_toys_girl.jpg?v=1',
    category: 'evening',
    encouragementPhrases: [
      'Wow, look how clean and cozy the room looks!',
      'Super helper! All the toys are tucked away nicely!',
    ],
  },
  {
    id: 'eat-dinner',
    title: 'Eat Dinner',
    subtitle: 'Enjoy a warm evening meal together',
    imageUrl: '/images/routines/eat_dinner.jpg?v=2',
    femaleImageUrl: '/images/routines/eat_dinner.jpg?v=2',
    maleImageUrl: '/images/routines/eat_dinner_boy.jpg?v=1',
    category: 'evening',
    encouragementPhrases: [
      'Delicious dinner! Great job eating your meal!',
      'Happy tummy! Wonderful job at the dinner table!',
    ],
  },
  {
    id: 'bath-time',
    title: 'Bath / Shower',
    subtitle: 'Warm water, bubbles, and getting squeaky clean',
    imageUrl: '/images/routines/bath_time.jpg?v=2',
    maleImageUrl: '/images/routines/bath_time.jpg?v=2',
    femaleImageUrl: '/images/routines/bath_time_girl.jpg?v=1',
    category: 'evening',
    encouragementPhrases: [
      'Splish splash! You are squeaky clean and fresh!',
      'Warm and cozy after a wonderful bath!',
    ],
  },
  {
    id: 'put-on-pajamas',
    title: 'Put on Pajamas',
    subtitle: 'Slip into soft, cozy bedtime pajamas',
    imageUrl: '/images/routines/put_on_pajamas_boy.jpg?v=1',
    maleImageUrl: '/images/routines/put_on_pajamas_boy.jpg?v=1',
    femaleImageUrl: '/images/routines/put_on_pajamas_girl.jpg?v=1',
    category: 'evening',
    encouragementPhrases: [
      'Cozy pajama time! You look so comfy and ready to relax!',
      'Snuggly pajamas are on! Great job!',
    ],
  },
  {
    id: 'read-book',
    title: 'Read a Story',
    subtitle: 'Cuddle up for a magical bedtime book',
    imageUrl: '/images/routines/read_book_boy.jpg?v=1',
    maleImageUrl: '/images/routines/read_book_boy.jpg?v=1',
    femaleImageUrl: '/images/routines/read_book_girl.jpg?v=1',
    category: 'evening',
    encouragementPhrases: [
      'What a wonderful story! Reading is pure magic!',
      'Storytime complete! Your imagination is glowing!',
    ],
  },
  {
    id: 'good-night',
    title: 'Good Night & Bedtime',
    subtitle: 'Hugs, kisses, and sweet dreams in bed',
    imageUrl: '/images/routines/good_night_boy.jpg?v=1',
    maleImageUrl: '/images/routines/good_night_boy.jpg?v=1',
    femaleImageUrl: '/images/routines/good_night_girl.jpg?v=1',
    category: 'evening',
    encouragementPhrases: [
      'Good night and sweet dreams! Sleep tight until morning!',
      'Tucked in and cozy! Have the sweetest dreams tonight!',
    ],
  },
];

export const DEFAULT_MORNING_ITEM_IDS = [
  'good-morning',
  'toilette',
  'wash-hands',
  'brush-teeth',
  'get-dressed',
  'eat-breakfast',
  'vitamin-medicine',
  'put-on-jacket',
  'put-on-shoes',
];

export const DEFAULT_EVENING_ITEM_IDS = [
  'tidy-toys',
  'eat-dinner',
  'bath-time',
  'vitamin-medicine',
  'put-on-pajamas',
  'toilette',
  'wash-hands',
  'brush-teeth',
  'read-book',
  'good-night',
];

export const INITIAL_KID_PROFILES: KidProfile[] = [
  {
    id: 'kid-maya',
    name: 'Maya',
    avatarUrl: '/images/routines/get_dressed.jpg?v=2',
    themeColor: 'peach',
    gender: 'female',
    morningItemIds: [...DEFAULT_MORNING_ITEM_IDS],
    eveningItemIds: [...DEFAULT_EVENING_ITEM_IDS],
  },
  {
    id: 'kid-leo',
    name: 'Leo',
    avatarUrl: '/images/routines/good_morning.jpg?v=2',
    themeColor: 'sky',
    gender: 'male',
    morningItemIds: [
      'good-morning',
      'toilette',
      'wash-hands',
      'brush-teeth',
      'get-dressed',
      'eat-breakfast',
      'vitamin-medicine',
      'pack-backpack',
      'put-on-jacket',
      'put-on-shoes',
    ],
    eveningItemIds: [...DEFAULT_EVENING_ITEM_IDS],
  },
];
