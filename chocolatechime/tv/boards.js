/* Chocolate Chime TV menu data. Real items only, each from their own Instagram posts:
   DhEXigPNQjD (S'mores Crepe, S'mores Strawberry Cup), DgTeJKoRu28 (Cinnamon Toast Crunch crepes, waffles, milkshakes),
   DgvTZSesY3J (Waffle Wednesday), Df74m4xM0TV + Df7yGLpMAK8 (winter menu), DfxXs5gsS9W (smoothies, 7+ flavors),
   Df-fYkvhmtr (scoopable chocolate chip cookie), story highlights (cake/mousse cake, ice cream, exotics).
   PRICES: none are public (their DoorDash page sits behind a bot check), so every price is null and none is shown.
   To add one, set price: 6.5 (a number) and it appears on the board. */
window.TV_HOURS = 'Mon to Thu 11 AM to 10 PM  ·  Fri to Sun 11 AM to 11 PM';
window.TV_PLACE = '1450 109th Ave NE, Blaine';
window.TV_BOARDS = {
  crepes: {
    title: 'Crepes and Waffles',
    sub: 'Made on the griddle, drizzled on the plate',
    items: [
      { name: "S'mores Crepe", note: 'New this winter', tag: 'New', price: null },
      { name: 'Cinnamon Toast Crunch Crepe', note: 'Get your cinnamon fix', price: null },
      { name: 'Cinnamon Toast Crunch Waffle', price: null }
    ],
    promo: { title: 'Waffle Wednesday', text: 'Buy a waffle, get a free drink of your choice. Every Wednesday.' },
    feature: [
      { video: '../media/clips/smores.mp4', poster: '../media/clips/smores.webp', cap: "S'mores Crepe" },
      { video: '../media/clips/crunch.mp4', poster: '../media/clips/crunch.webp', cap: 'Cinnamon Toast Crunch crepes' },
      { video: '../media/clips/crepe.mp4', poster: '../media/clips/crepe.webp', cap: 'Crepes, drizzled to order' }
    ]
  },
  winter: {
    title: 'Winter Menu',
    sub: 'Hot and iced, for the cold months',
    items: [
      { name: 'Toasted Marshmallow Hot Chocolate', price: null },
      { name: 'Raspberry White Chocolate Matcha', price: null },
      { name: 'Pistachio White Chocolate Latte', price: null },
      { name: 'Peppermint Mocha', note: 'with peppermint cold foam', price: null },
      { name: "Oreo S'mores Latte", note: 'with cold foam', price: null },
      { name: 'Cranberry Apple Refresher', note: 'or mocktail', price: null }
    ],
    feature: [
      { video: '../media/clips/cocoa.mp4', poster: '../media/clips/cocoa.webp', cap: 'Toasted Marshmallow Hot Chocolate' },
      { img: '../media/photos/winter-menu.webp', cap: 'The winter lineup', fit: 'contain' },
      { img: '../media/photos/cocoa-cup.webp', cap: 'Whipped and torched' }
    ]
  },
  sweets: {
    title: 'Cups, Cakes and Ice Cream',
    sub: 'Ask what is in the case today',
    items: [
      { name: "S'mores Strawberry Cup", note: 'New this winter', tag: 'New', price: null },
      { name: 'Scoopable Chocolate Chip Cookie', price: null },
      { name: 'Cake and Mousse Cake', price: null },
      { name: 'Ice Cream', price: null }
    ],
    feature: [
      { img: '../media/photos/smores-box.webp', cap: "S'mores, new this winter" },
      { video: '../media/clips/smores.mp4', poster: '../media/clips/smores.webp', cap: 'Chocolate on everything' },
      { img: '../media/photos/bell-wall.webp', cap: 'Chocolate Chime, Blaine' }
    ]
  },
  cold: {
    title: 'Smoothies and Shakes',
    sub: 'Fresh, creamy and blended',
    items: [
      { name: 'Smoothies', note: 'Over 7 flavors, mango and strawberry included', price: null },
      { name: 'Milkshakes', note: 'Cinnamon Toast Crunch too', price: null },
      { name: 'Exotic Snacks and Drinks', note: 'On the shelf at the shop', price: null }
    ],
    feature: [
      { video: '../media/clips/smoothies.mp4', poster: '../media/clips/smoothies.webp', cap: 'Pick your flavor' },
      { img: '../media/photos/exotics.webp', cap: 'The exotics shelf' },
      { img: '../media/photos/crunch-plates.webp', cap: 'Cinnamon Toast Crunch' }
    ]
  }
};
window.TV_ORDER = ['crepes', 'winter', 'sweets', 'cold'];
