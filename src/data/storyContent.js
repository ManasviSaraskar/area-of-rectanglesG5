// src/data/storyContent.js
// Story phase panel data — text + visual metadata for each of 5 panels

export const STORY_PANELS = [
  {
    id: 0,
    title: 'The Garden Problem',
    text: 'John and Mike want to cover a garden bed with square tiles.',
    imagePath: '/assets/images/story_garden.png',
    highlight: '"How many tiles do we need?"',
    mascotText: 'Let\'s find out what area means! 🌱',
  },
  {
    id: 1,
    title: 'What is a Unit Square?',
    text: 'Each tile is the same size — we call it a unit square.',
    imagePath: '/assets/images/story_unit_square.png',
    highlight: '"1 Unit Square = 1 × 1"',
    mascotText: 'A perfect little square! 🟦',
  },
  {
    id: 2,
    title: 'Counting the Tiles',
    text: 'Four tiles in a row. Three rows. Count them: four, eight, twelve!',
    imagePath: '/assets/images/story_grid_count.png',
    highlight: '"4 + 4 + 4 = 12"',
    mascotText: 'We can count rows! 🔢',
  },
  {
    id: 3,
    title: 'The Formula!',
    text: 'So area equals length times width. Four times three equals twelve square units.',
    imagePath: '/assets/images/story_formula.png',
    highlight: '"Area = Length × Width"',
    mascotText: 'That\'s the magic formula! 📐',
  },
  {
    id: 4,
    title: 'Sarah\'s Carpet',
    text: 'Sarah uses the same idea to size her bedroom carpet.',
    imagePath: '/assets/images/story_sarah_bedroom.png',
    highlight: '"Length × Width works everywhere!"',
    mascotText: 'Now you know the secret! 🛏️',
  },
];
