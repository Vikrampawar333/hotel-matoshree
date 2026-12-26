// Hotel Matoshree Initial Data (Clean — Real orders come from Table QR or Counter)

export const initialRestaurantConfig = {
  id: "outlet_main",
  name: "Hotel Matoshree",
  tagline: "Table QR Ordering, Kitchen Display & Billing",
  address: "",
  phone: "",
  gstin: "",
  currency: "₹"
};

export const initialTables = [
  { id: "t1", number: "T-01", zone: "Main Dining Hall", seats: 4, status: "available", orderId: null, elapsedMinutes: 0, currentGuest: null },
  { id: "t2", number: "T-02", zone: "Main Dining Hall", seats: 2, status: "available", orderId: null, elapsedMinutes: 0, currentGuest: null },
  { id: "t3", number: "T-03", zone: "Main Dining Hall", seats: 6, status: "available", orderId: null, elapsedMinutes: 0, currentGuest: null },
  { id: "t4", number: "T-04", zone: "Main Dining Hall", seats: 4, status: "available", orderId: null, elapsedMinutes: 0, currentGuest: null },
  { id: "t5", number: "T-05", zone: "AC Family Hall", seats: 4, status: "available", orderId: null, elapsedMinutes: 0, currentGuest: null },
  { id: "t6", number: "T-06", zone: "AC Family Hall", seats: 4, status: "available", orderId: null, elapsedMinutes: 0, currentGuest: null },
  { id: "t7", number: "T-07", zone: "AC Family Hall", seats: 6, status: "available", orderId: null, elapsedMinutes: 0, currentGuest: null },
  { id: "t8", number: "T-08", zone: "Garden Section", seats: 4, status: "available", orderId: null, elapsedMinutes: 0, currentGuest: null },
  { id: "t9", number: "T-09", zone: "Garden Section", seats: 4, status: "available", orderId: null, elapsedMinutes: 0, currentGuest: null },
  { id: "t10", number: "T-10", zone: "Terrace Dining", seats: 2, status: "available", orderId: null, elapsedMinutes: 0, currentGuest: null }
];

export const initialMenuItems = [
  {
    id: "m1",
    barcode: "FD-101",
    name: "Matoshree Special Misal Pav",
    category: "Maharashtrian Specials",
    price: 180,
    cost: 48,
    prepTime: 10,
    dietary: "veg",
    spiceLevel: "Spicy",
    description: "Spicy sprouted matki usal topped with crunchy farsan, onion, coriander, and 2 buttered ladi pav.",
    ingredients: []
  },
  {
    id: "m2",
    barcode: "FD-102",
    name: "Kolhapuri Mutton Thali",
    category: "Thali & Mains",
    price: 480,
    cost: 165,
    prepTime: 18,
    dietary: "non-veg",
    spiceLevel: "Spicy",
    description: "Tambda & Pandhra Rassa, slow-cooked mutton sukka, 2 jowar bhakri, indrayani rice, and solkadhi.",
    ingredients: []
  },
  {
    id: "m3",
    barcode: "FD-103",
    name: "Kothimbir Vadi & Thecha",
    category: "Starters",
    price: 160,
    cost: 42,
    prepTime: 8,
    dietary: "veg",
    spiceLevel: "Medium",
    description: "Crispy gram-flour & fresh coriander cakes served with roasted green chilli-garlic thecha.",
    ingredients: []
  },
  {
    id: "m4",
    barcode: "FD-104",
    name: "Pithla Bhakri & Jhunka",
    category: "Maharashtrian Specials",
    price: 240,
    cost: 60,
    prepTime: 12,
    dietary: "veg",
    spiceLevel: "Medium",
    description: "Rustic tempered gram-flour curry with 2 hand-patted jowar bhakris, green thecha, and onion.",
    ingredients: []
  },
  {
    id: "m5",
    barcode: "FD-105",
    name: "Paneer Tikka Masala & Naan",
    category: "Thali & Mains",
    price: 360,
    cost: 95,
    prepTime: 14,
    dietary: "veg",
    spiceLevel: "Medium",
    description: "Charcoal-grilled paneer in rich tomato-cashew gravy served with 2 butter garlic naans.",
    ingredients: []
  },
  {
    id: "m6",
    barcode: "FD-106",
    name: "Kesar Mango Mastani",
    category: "Beverages & Desserts",
    price: 190,
    cost: 55,
    prepTime: 5,
    dietary: "beverage",
    spiceLevel: "None",
    description: "Thick Alphonso mango milkshake topped with ice cream, dry fruits & cherry.",
    ingredients: []
  },
  {
    id: "m7",
    barcode: "FD-107",
    name: "Hot Puran Poli with Tup",
    category: "Beverages & Desserts",
    price: 150,
    cost: 38,
    prepTime: 8,
    dietary: "veg",
    spiceLevel: "None",
    description: "Sweet jaggery-lentil stuffed flatbread drizzled with warm pure desi cow ghee and katachi amti.",
    ingredients: []
  },
  {
    id: "m8",
    barcode: "FD-108",
    name: "Solkadhi (Kokum Cooler)",
    category: "Beverages & Desserts",
    price: 110,
    cost: 25,
    prepTime: 3,
    dietary: "beverage",
    spiceLevel: "Mild",
    description: "Refreshing Konkan kokum & fresh coconut milk digestive spiced with green chilli and coriander.",
    ingredients: []
  },
  {
    id: "m9",
    barcode: "FD-109",
    name: "Bharli Vangi & Chapati",
    category: "Maharashtrian Specials",
    price: 260,
    cost: 68,
    prepTime: 14,
    dietary: "veg",
    spiceLevel: "Medium",
    description: "Baby brinjals stuffed with roasted peanut, coconut & goda masala, served with 3 phulka chapatis.",
    ingredients: []
  },
  {
    id: "m10",
    barcode: "FD-110",
    name: "Special Masala Chai & Bun Maska",
    category: "Beverages & Desserts",
    price: 90,
    cost: 22,
    prepTime: 4,
    dietary: "beverage",
    spiceLevel: "None",
    description: "Slow-brewed cardamom masala chai paired with soft bakery bun slathered in butter.",
    ingredients: []
  },
  {
    id: "m11",
    barcode: "FD-111",
    name: "Tandoori Chicken & Mint Chutney",
    category: "Starters",
    price: 420,
    cost: 125,
    prepTime: 16,
    dietary: "non-veg",
    spiceLevel: "Spicy",
    description: "Half chicken marinated in hung curd & Kashmiri chilli, roasted in clay tandoor with lachha onion.",
    ingredients: []
  },
  {
    id: "m12",
    barcode: "FD-112",
    name: "Sabudana Khichdi & Curd",
    category: "Starters",
    price: 150,
    cost: 35,
    prepTime: 8,
    dietary: "veg",
    spiceLevel: "Mild",
    description: "Fluffy sago pearls tossed with crushed roasted peanuts, ghee, cumin, and sweet dahi.",
    ingredients: []
  }
];

export const initialOrders = [];
export const initialBills = {};
