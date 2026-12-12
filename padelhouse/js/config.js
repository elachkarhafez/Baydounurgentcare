/* Padel House Lebanon: every fact the site, the member area and the staff board use.
   Sources (read 12 Dec 2026): IG bio + posts (@padelhouselb, user screenshot), padelhouse.org (their Framer site),
   linktr.ee/PadelHouse_, Google Maps links on their site, padellife.style club directory, Beiruting (26 Apr 2025).
   Anything not public is marked `example: true` and can be changed by staff in /admin (Settings, Prices). */
window.PH_CONFIG = {
  name: 'Padel House',
  legal: 'Padel House Lebanon',
  tagline: 'Your game, your house.',
  ig: 'padelhouselb',
  site: 'https://padelhouselb.vercel.app',
  tz: 'Asia/Beirut',
  since: 2022,
  stats: [['6000+', 'members'], ['10+', 'coaches'], ['8', 'facilities'], ['4.9/5', 'ratings']],   // padelhouse.org

  // contact numbers per branch group, from the IG bio, the IG caption DgqFxx7KiA0 and the WhatsApp links on padelhouse.org
  lines: {
    north: { label: 'Sin el Fil, Country Lodge & Zalka', tel: '+96170208258', show: '70 208 258' },
    kaslik: { label: 'Kaslik, Fouad Chehab & Klayaat', tel: '+96170263273', show: '70 263 273' },
    bekaa: { label: 'Zahle & Damour', tel: '+9613561037', show: '03 561 037' }
  },

  // the 8 facilities on padelhouse.org and Linktree. courts: count from the padellife.style directory where it has one;
  // `courtsSource` says where. Staff set the real count in /admin > Settings, and the booking grid follows it.
  branches: [
    { id: 'zalka', name: 'Zalka', area: 'Main road, Zalka', line: 'north', photo: 'b-zalka', maps: 'https://maps.app.goo.gl/aBkfrYZLwheFNeHy6',
      courts: 4, courtsSource: 'padellife.style lists 4 indoor (3 doubles + 1 singles)', indoor: true, note: 'Hosts the Beirut Santa charity tournament' },
    { id: 'sinelfil', name: 'Sin el Fil', area: 'Jisr El Bacha, Sin el Fil', line: 'north', photo: 'b-sinelfil', maps: 'https://maps.app.goo.gl/7fzC5iNCawK2yDoR8',
      courts: 2, courtsSource: 'not public (directory says 1, their reel says courts); example 2', example: true, indoor: true, note: 'Air-conditioned courts and the Black Vanilla café' },
    { id: 'countrylodge', name: 'Country Lodge', area: 'Country Lodge Club & Resort, Bsalim', line: 'north', photo: 'b-countrylodge', maps: 'https://maps.app.goo.gl/7Caxn5Ha7YmxxLqz6',
      courts: 2, courtsSource: 'not public; example 2', example: true, indoor: true },
    { id: 'kaslik', name: 'Kaslik', area: 'Kfar Aabida Seaside Rd, Kaslik', line: 'kaslik', photo: 'b-kaslik', maps: 'https://maps.app.goo.gl/1JnUs4PgJuYQ6it66',
      courts: 2, courtsSource: 'padellife.style lists 2 indoor', indoor: true },
    { id: 'fouadchehab', name: 'Fouad Chehab', area: 'Fouad Chehab Stadium, Jounieh', line: 'kaslik', photo: 'b-fouadchehab', maps: 'https://maps.app.goo.gl/3uHon8MpdoMu43Ht9',
      courts: 3, courtsSource: 'padellife.style lists 3 indoor', indoor: true, note: 'Saturday tournaments' },
    { id: 'klayaat', name: 'Klayaat', area: 'Main street, Qlayaat', line: 'kaslik', photo: 'b-klayaat', maps: 'https://maps.app.goo.gl/3rXi631xTE1LZvBz6',
      courts: 2, courtsSource: 'not public; example 2', example: true, indoor: false },
    { id: 'zahle', name: 'Zahle', area: 'Zahle', line: 'bekaa', photo: 'b-zahle', maps: 'https://maps.app.goo.gl/XsLXdBgSZ7Cs6c1BA',
      courts: 2, courtsSource: 'directories disagree (1 or 2); example 2', example: true, indoor: true },
    { id: 'damour', name: 'Damour', area: 'Medyar road, Damour', line: 'bekaa', photo: 'b-damour', maps: 'https://maps.app.goo.gl/CqijbfnbfmPQTfxV9',
      courts: 2, courtsSource: 'padellife.style lists 2 indoor', indoor: true }
  ],

  // Opening hours are not public. Example hours, editable per branch in /admin > Settings.
  hours: { open: 8 * 60, close: 24 * 60, example: true },
  slotStep: 30,
  durations: [60, 90, 120],
  players: [1, 2, 3, 4],

  // their pinned post: 50% DISCOUNT Monday till Friday 9:00 AM - 2:00 PM
  discount: { pct: 50, days: [1, 2, 3, 4, 5], from: 9 * 60, to: 14 * 60, label: '50% off, Mon to Fri, 9 AM to 2 PM' },

  // Court prices are not public. The public site never shows a price; staff see these clearly labelled examples
  // in /admin > Prices and edit them once per branch. The walk-in calculator uses them.
  prices: { example: true, perHour: 40, extras: [{ id: 'racket', name: 'Racket rental', price: 5, example: true }, { id: 'balls', name: 'Can of balls', price: 6, example: true }] },

  // their real loyalty programme (padelhouse.org): points per dollar by tier, and the reward ladder
  loyalty: {
    tiers: [{ id: 'gold', name: 'Gold', rate: 1 }, { id: 'platinum', name: 'Platinum', rate: 1.5 }, { id: 'vip', name: 'VIP', rate: 2 }],
    rewards: [
      { pts: 200, name: 'Free set of balls', photo: 'r-balls' },
      { pts: 300, name: 'Padel House bottle', photo: 'r-bottle' },
      { pts: 350, name: 'Free court rental (1 hour)', photo: 'b-zalka' },
      { pts: 400, name: '1 group coaching (1 hour)', photo: 'academy-kids' }
    ]
  },

  academy: {
    tel: '+96181124536', show: '81 124 536',   // Beiruting, 26 Apr 2025
    director: 'Jad Slaibi',
    programs: [
      { id: 'kids', name: 'Kids Academy', text: 'For young players starting out. They learn the game properly and move up level by level.' },
      { id: 'pca', name: 'Premium Competitive Academy', text: 'For players who want to compete. Spanish method, padel and functional fitness together.' }
    ],
    coaches: [
      { id: 'ralph', name: 'Ralph Tohme', from: 'Lebanese' }, { id: 'pep', name: 'Pep Garcia', from: 'Spanish' },
      { id: 'patricia', name: 'Patricia Molinos', from: 'Spanish' }, { id: 'edy', name: 'Edy Mrad', from: 'Lebanese' },
      { id: 'albert', name: 'Albert Kfoury', from: 'Lebanese' }, { id: 'elie', name: 'Elie Chehab', from: 'Lebanese' },
      { id: 'phelemon', name: 'Phelemon', from: 'Congolese' }, { id: 'ali', name: 'Ali Fares', from: 'Lebanese' }
    ]
  },

  // from their posts (user screenshot + captions Dg0XqJ-CB5r, Dgsh6sZouXq, DgxnYxHNAM3)
  events: [
    { id: 'santa', title: 'Beirut Santa charity tournament', hook: 'Play padel. Send a kid to school.', when: 'Dec 19 to 20', dates: ['2026-12-19', '2026-12-20'],
      where: 'Padel House Zalka', branch: 'zalka', entry: '$75 per person', prize: '$4,000 prize money', cats: ['C', 'D', 'Mixed', 'U14'],
      text: 'All net profit pays school tuition for children in need, through Beirut Santa. Hosted at Padel House with The Tray Club.',
      wa: '96171504609', show: '71 504 609', perPerson: true, photo: 'match-1' },
    { id: 'fc19', title: 'Padel tournament', hook: 'Grab a partner. Prize pool up to $1,500.', when: 'Sat Dec 19, 3:00 PM', dates: ['2026-12-19'],
      where: 'Padel House Fouad Chehab', branch: 'fouadchehab', entry: '$60 entry', prize: 'Prize pool up to $1,500', cats: ['C + D'],
      text: 'Pairs, levels C and D. Register with your partner.', wa: '96181187631', show: '81 187 631', photo: 'match-2' },
    { id: 'cause', title: 'Padel for a Cause', hook: 'For children’s mental health.', when: 'Dec 11 to 13', dates: ['2026-12-11', '2026-12-12', '2026-12-13'],
      where: 'Padel House Zalka', branch: 'zalka', text: 'With FOCUS Fund at AUBMC. Come play, come watch.', info: true, photo: 'match-3' }
  ],

  emailFrom: 'Padel House <hello@padelhouse.org>'
};
