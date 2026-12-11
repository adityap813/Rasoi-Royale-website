/* =========================================================
   Rasoi Royale — site content
   Edit this file to change dishes, prices, specials or reviews.
   art: describes how each dish is drawn (see dish-art.js)
   ========================================================= */

const MENU_CATEGORIES = [
  { id: 'all',      label: 'All',            icon: 'fa-utensils' },
  { id: 'starters', label: 'Starters',       icon: 'fa-fire' },
  { id: 'mains',    label: 'Main Course',    icon: 'fa-bowl-food' },
  { id: 'biryani',  label: 'Biryani & Rice', icon: 'fa-bowl-rice' },
  { id: 'breads',   label: 'Breads',         icon: 'fa-bread-slice' },
  { id: 'south',    label: 'South Indian',   icon: 'fa-leaf' },
  { id: 'desserts', label: 'Desserts',       icon: 'fa-ice-cream' },
  { id: 'drinks',   label: 'Drinks',         icon: 'fa-mug-hot' }
];

const MENU_ITEMS = [
  /* ---------- Starters ---------- */
  { id: 'paneer-tikka', cat: 'starters', name: 'Paneer Tikka', price: 320, veg: true, spice: 2, tag: 'Bestseller',
    desc: 'Cottage cheese marinated in hung curd, Kashmiri chilli and carom, chargrilled in the tandoor with peppers and onion.',
    pairs: 'Mint chutney & Mango Lassi', art: { type: 'kebab', color: '#e58a35', veggies: true } },
  { id: 'seekh-kebab', cat: 'starters', name: 'Chicken Seekh Kebab', price: 380, veg: false, spice: 2,
    desc: 'Hand-minced chicken with fresh coriander, ginger and green chilli, skewered and smoked over live charcoal.',
    pairs: 'Lachha Paratha', art: { type: 'kebab', color: '#a5542a', long: true, sizzler: true } },
  { id: 'samosa-chaat', cat: 'starters', name: 'Samosa Chaat', price: 180, veg: true, spice: 1, tag: 'Street Favourite',
    desc: 'Crisp Punjabi samosas smashed over chickpeas with sweet curd, tamarind and mint chutneys, sev and pomegranate.',
    pairs: 'Masala Chai', art: { type: 'samosa', chaat: true } },
  { id: 'hara-bhara', cat: 'starters', name: 'Hara Bhara Kebab', price: 260, veg: true, spice: 1,
    desc: 'Pan-seared patties of spinach, green peas and potato, each crowned with a roasted cashew.',
    pairs: 'Nimbu Masala Soda', art: { type: 'patty' } },
  { id: 'fish-fry', cat: 'starters', name: 'Amritsari Fish Fry', price: 420, veg: false, spice: 2,
    desc: 'Fish fillets in a gram flour and ajwain batter, fried golden and finished with chaat masala and lemon.',
    pairs: 'Mint chutney', art: { type: 'fry', color: '#e3a243' } },

  /* ---------- Main course ---------- */
  { id: 'butter-chicken', cat: 'mains', name: 'Butter Chicken', price: 450, veg: false, spice: 1, tag: "Chef's Pick",
    desc: 'Tandoori chicken simmered in a velvety tomato, butter and cashew gravy, finished with cream and kasuri methi.',
    pairs: 'Garlic Naan', art: { type: 'curry', color: '#e2702a', chunk: '#f3a865', swirl: true, oil: true } },
  { id: 'dal-makhani', cat: 'mains', name: 'Dal Makhani', price: 340, veg: true, spice: 1, tag: 'Bestseller',
    desc: 'Black lentils slow-cooked overnight on tandoor embers with butter and cream — our oldest family recipe.',
    pairs: 'Butter Naan', art: { type: 'curry', color: '#6e3519', swirl: true, butter: true } },
  { id: 'palak-paneer', cat: 'mains', name: 'Palak Paneer', price: 360, veg: true, spice: 1,
    desc: 'Soft paneer cubes in a silky, garlic-tempered spinach purée with a drizzle of fresh cream.',
    pairs: 'Tandoori Roti', art: { type: 'curry', color: '#3f7d2c', chunk: '#fff4dc', swirl: true } },
  { id: 'rogan-josh', cat: 'mains', name: 'Mutton Rogan Josh', price: 520, veg: false, spice: 3,
    desc: 'Kashmiri-style tender mutton in a fiery red gravy of ratan jot, fennel and dry ginger.',
    pairs: 'Jeera Rice', art: { type: 'curry', color: '#9e2617', chunk: '#6a2412', oil: true } },
  { id: 'chana-masala', cat: 'mains', name: 'Pindi Chana Masala', price: 300, veg: true, spice: 2,
    desc: 'Chickpeas braised with dark roasted spices, ginger juliennes and a squeeze of lemon.',
    pairs: 'Lachha Paratha', art: { type: 'curry', color: '#93461a', beans: '#d8a359', ginger: true } },
  { id: 'malai-kofta', cat: 'mains', name: 'Malai Kofta', price: 380, veg: true, spice: 1,
    desc: 'Melt-in-the-mouth paneer and potato dumplings in a rich saffron and cashew gravy.',
    pairs: 'Butter Naan', art: { type: 'curry', color: '#e59b45', balls: '#c78d48', swirl: true } },
  { id: 'royal-thali', cat: 'mains', name: 'Royal Veg Thali', price: 1299, veg: true, spice: 1, tag: "Chef's Special",
    desc: 'A grand platter for 2–3: dal makhani, palak paneer, chole, raita, jeera rice, kheer, breads and salad.',
    pairs: 'Mango Lassi', art: { type: 'thali' } },

  /* ---------- Biryani & rice ---------- */
  { id: 'hyd-biryani', cat: 'biryani', name: 'Hyderabadi Chicken Dum Biryani', price: 480, veg: false, spice: 2, tag: 'Bestseller',
    desc: 'Aged basmati layered with marinated chicken, saffron, mint and fried onions, sealed and slow-cooked on dum.',
    pairs: 'Burani Raita', art: { type: 'rice', chunk: '#9a4a1f', egg: true } },
  { id: 'mutton-biryani', cat: 'biryani', name: 'Lucknowi Mutton Biryani', price: 560, veg: false, spice: 1,
    desc: 'Fragrant Awadhi biryani with tender mutton, kewra, rose water and whole spices.',
    pairs: 'Burani Raita', art: { type: 'rice', chunk: '#6b2e14', saffron: true } },
  { id: 'veg-biryani', cat: 'biryani', name: 'Subz Dum Biryani', price: 360, veg: true, spice: 2,
    desc: 'Seasonal vegetables and paneer layered with basmati, saffron milk and fresh mint.',
    pairs: 'Mixed Raita', art: { type: 'rice', veggies: true } },
  { id: 'jeera-rice', cat: 'biryani', name: 'Jeera Rice', price: 180, veg: true, spice: 0,
    desc: 'Fluffy long-grain basmati tempered with cumin seeds and pure ghee.',
    pairs: 'Dal Makhani', art: { type: 'rice', plain: true, plate: 'white' } },

  /* ---------- Breads ---------- */
  { id: 'butter-naan', cat: 'breads', name: 'Butter Naan', price: 70, veg: true, spice: 0,
    desc: 'Soft leavened bread from the clay oven, brushed generously with white butter.',
    pairs: 'Butter Chicken', art: { type: 'bread', shape: 'tear', butter: true } },
  { id: 'garlic-naan', cat: 'breads', name: 'Garlic Naan', price: 90, veg: true, spice: 0, tag: 'Popular',
    desc: 'Tandoor-baked naan topped with chopped garlic and fresh coriander.',
    pairs: 'Dal Makhani', art: { type: 'bread', shape: 'tear', garlic: true } },
  { id: 'lachha-paratha', cat: 'breads', name: 'Lachha Paratha', price: 80, veg: true, spice: 0,
    desc: 'Flaky, many-layered whole wheat bread crisped in the tandoor.',
    pairs: 'Chicken Seekh Kebab', art: { type: 'bread', shape: 'round', spiral: true } },
  { id: 'tandoori-roti', cat: 'breads', name: 'Tandoori Roti', price: 40, veg: true, spice: 0,
    desc: 'Classic whole wheat flatbread — light, smoky and baked to order.',
    pairs: 'Palak Paneer', art: { type: 'bread', shape: 'round', color: '#c9955a', light: '#e6c28c', dark: '#94622f' } },

  /* ---------- South Indian ---------- */
  { id: 'masala-dosa', cat: 'south', name: 'Mysore Masala Dosa', price: 240, veg: true, spice: 2, tag: 'Popular',
    desc: 'Crisp rice and lentil crêpe with red garlic chutney and spiced potato, served with sambar and coconut chutney.',
    pairs: 'Filter-style Masala Chai', art: { type: 'dosa' } },
  { id: 'idli-sambar', cat: 'south', name: 'Idli Sambar', price: 180, veg: true, spice: 1,
    desc: 'Steamed rice cakes, light as clouds, with hot sambar and fresh coconut chutney.',
    pairs: 'Medu Vada', art: { type: 'idli' } },
  { id: 'medu-vada', cat: 'south', name: 'Medu Vada', price: 190, veg: true, spice: 1,
    desc: 'Crunchy urad dal doughnuts with black pepper and curry leaves, served with sambar.',
    pairs: 'Idli Sambar', art: { type: 'vada' } },

  /* ---------- Desserts ---------- */
  { id: 'gulab-jamun', cat: 'desserts', name: 'Gulab Jamun', price: 150, veg: true, spice: 0, tag: 'Must Try',
    desc: 'Warm khoya dumplings soaked in cardamom and rose sugar syrup, topped with pistachio.',
    pairs: 'Masala Chai', art: { type: 'sweet', kind: 'jamun' } },
  { id: 'rasmalai', cat: 'desserts', name: 'Rasmalai', price: 180, veg: true, spice: 0,
    desc: 'Soft chenna discs in chilled saffron milk with pistachio and almond slivers.',
    pairs: 'Masala Chai', art: { type: 'sweet', kind: 'rasmalai' } },
  { id: 'gajar-halwa', cat: 'desserts', name: 'Gajar ka Halwa', price: 170, veg: true, spice: 0,
    desc: 'Winter-special red carrots slow-cooked with milk, ghee and khoya, finished with nuts.',
    pairs: 'Kulfi Falooda', art: { type: 'sweet', kind: 'halwa' } },
  { id: 'kulfi-falooda', cat: 'desserts', name: 'Kulfi Falooda', price: 200, veg: true, spice: 0,
    desc: 'Malai kulfi over rose syrup, falooda vermicelli, basil seeds and chilled milk.',
    pairs: 'Gulab Jamun', art: { type: 'glass', kulfi: true, layers: [['#e2557a', .24], ['#f3e7cf', .38], ['#efe0c4', .38]] } },

  /* ---------- Drinks ---------- */
  { id: 'mango-lassi', cat: 'drinks', name: 'Mango Lassi', price: 150, veg: true, spice: 0, tag: 'Bestseller',
    desc: 'Thick yogurt shake blended with Alphonso mango and a hint of cardamom.',
    pairs: 'Paneer Tikka', art: { type: 'glass', color: '#f4b23a', pista: true } },
  { id: 'masala-chai', cat: 'drinks', name: 'Masala Chai', price: 80, veg: true, spice: 0,
    desc: 'Kadak tea brewed with ginger, cardamom and cinnamon, served in a clay kulhad.',
    pairs: 'Samosa Chaat', art: { type: 'chai' } },
  { id: 'nimbu-soda', cat: 'drinks', name: 'Nimbu Masala Soda', price: 110, veg: true, spice: 0,
    desc: 'Fresh lime with black salt, roasted cumin and fizz — the perfect cooler.',
    pairs: 'Hara Bhara Kebab', art: { type: 'glass', color: '#dfe9a6', lime: true, mint: true, straw: true, bubbles: true } }
];

/* Featured in the "Chef's Specials" section (ids from MENU_ITEMS) */
const SPECIALS = [
  { id: 'butter-chicken', label: 'Signature', was: 520,
    story: 'The dish that made us famous — smoky tandoori chicken in our silky makhani gravy.' },
  { id: 'royal-thali', label: 'Feast for 3', was: 1550,
    story: 'Eight dishes, fresh breads and dessert on one gleaming brass thali. A true royal spread.' },
  { id: 'hyd-biryani', label: 'Slow-cooked', was: 560,
    story: 'Sealed in a handi and cooked on dum for hours, then opened at your table.' }
];

/* Sample reviews for the demo. Visitors can add their own on the page. */
const SAMPLE_REVIEWS = [
  { name: 'Ananya Sharma', city: 'New Delhi', rating: 5, dish: 'Butter Chicken', date: '2026-12-02',
    text: "Easily the best butter chicken I've had outside my nani's kitchen. Silky gravy, perfect naan, and the staff made my parents feel so special on their anniversary." },
  { name: 'Rahul Verma', city: 'Gurugram', rating: 5, dish: 'Hyderabadi Chicken Dum Biryani', date: '2026-11-24',
    text: 'The biryani arrived sealed in a handi and the aroma when they opened it was unreal. Every grain separate, chicken falling off the bone.' },
  { name: 'Priya Nair', city: 'Noida', rating: 4, dish: 'Mysore Masala Dosa', date: '2026-11-18',
    text: 'As a South Indian I was sceptical, but the dosa was crisp and the coconut chutney fresh. Sambar could be a touch tangier — still a lovely meal.' },
  { name: 'Arjun Malhotra', city: 'New Delhi', rating: 5, dish: 'Royal Veg Thali', date: '2026-11-09',
    text: 'Ordered the thali for three of us and it was more than enough. The dal makhani is outstanding and the kheer was the perfect finish. Great value.' },
  { name: 'Sneha Kapoor', city: 'Faridabad', rating: 5, dish: 'Paneer Tikka', date: '2026-10-30',
    text: 'Beautiful ambience with live ghazals on Friday night. Paneer tikka was smoky and perfectly charred, and service was quick despite a full house.' },
  { name: 'Mohammed Imran', city: 'Ghaziabad', rating: 4, dish: 'Mutton Rogan Josh', date: '2026-10-21',
    text: 'Rogan josh had real depth and heat, and portions are generous. Parking nearby is a little tricky on weekends, so plan ahead.' },
  { name: 'Kavya Iyer', city: 'New Delhi', rating: 5, dish: 'Mango Lassi', date: '2026-10-12',
    text: 'The mango lassi is thick, not too sweet and topped with pistachios — I had two! Loved the warm hospitality.' },
  { name: 'Vikram Singh', city: 'Chandigarh', rating: 3, dish: 'Gulab Jamun', date: '2026-09-28',
    text: 'Flavours were authentic, but we waited about 25 minutes for our table even with a booking. The warm gulab jamun made up for it.' }
];
