const art = (n) => `/art/${n}.webp`

export const DISHES = [
  { id: 'smash', cat: 'Burgers', name: 'Smash Belly Burger', desc: 'Double smash patty, cheddar, pickles and secret Belly sauce.', price: 249, veg: false, badge: "Belly's favourite", img: art('smash-burger'), splash: '#F6B93B' },
  { id: 'paneer', cat: 'Burgers', name: 'Crispy Paneer Burger', desc: 'Golden paneer, mint mayo and crunchy onions.', price: 219, veg: true, img: art('paneer-burger'), splash: '#FAD1BA' },
  { id: 'margherita', cat: 'Pizza', name: 'Wood-fired Margherita', desc: 'Blistered crust, tomato sauce, mozzarella and basil.', price: 329, veg: true, img: art('margherita'), splash: '#FAD1BA' },
  { id: 'butterchicken', cat: 'Desi bowls', name: 'Butter Chicken Bowl', desc: 'Silky makhani gravy, jeera rice and naan bites.', price: 299, veg: false, badge: 'Must try', img: art('butter-chicken'), splash: '#F6B93B' },
  { id: 'dal', cat: 'Desi bowls', name: 'Dal Makhani Bowl', desc: 'Overnight-simmered black lentils, butter and rice.', price: 229, veg: true, img: art('dal-makhani'), splash: '#D9EBD9' },
  { id: 'sundae', cat: 'Desserts', name: 'Gulab Jamun Sundae', desc: 'Warm jamun, vanilla ice cream and pistachio crumble.', price: 149, veg: true, img: art('gulab-jamun-sundae'), splash: '#FAD1BA' },
]

export const CATS = ['All favourites', 'Burgers', 'Pizza', 'Desi bowls', 'Desserts']

export const BOX = {
  base: 399,
  mains: [
    { id: 'smash', label: 'Smash Burger', extra: 0, img: art('smash-burger') },
    { id: 'paneer', label: 'Crispy Paneer Burger', extra: 0, img: art('paneer-burger') },
    { id: 'double', label: 'Double Cheese Burger', extra: 50, img: art('double-cheese-burger') },
  ],
  sides: [
    { id: 'masala', label: 'Masala Fries', extra: 0, img: art('fries-masala') },
    { id: 'loaded', label: 'Loaded Fries', extra: 30, img: art('fries-loaded') },
  ],
  drinks: [
    { id: 'choc', label: 'Chocolate Shake', extra: 0, img: art('shake-choc') },
    { id: 'mango', label: 'Mango Shake', extra: 0, img: art('shake-mango') },
    { id: 'lime', label: 'Fresh Lime Soda', extra: 0, img: art('lime-soda') },
  ],
}

export const REVIEWS = [
  { text: 'That smash burger was absolutely unreal. I’m already planning my next order.', who: 'Ananya S.', tilt: -2 },
  { text: 'Finally, a place where I can order pizza and proper comfort food together.', who: 'Arjun M.', tilt: 1.5 },
  { text: 'The butter chicken bowl deserves its own fan club.', who: 'Riya P.', tilt: -1 },
]

export const ART = art
export const rupee = (n) => '₹' + n.toLocaleString('en-IN')
