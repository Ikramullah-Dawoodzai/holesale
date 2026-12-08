export type Product = { id: string; name: string; category: string; sku: string; barcode: string; price: number; stock: number; icon: string; tone: string };

export const products: Product[] = [
  { id: 'p1', name: 'Premium Basmati Rice', category: 'Grains', sku: 'GRN-1024', barcode: '6291041500213', price: 1850, stock: 124, icon: '🌾', tone: 'grain' },
  { id: 'p2', name: 'Sunflower Cooking Oil', category: 'Oils', sku: 'OIL-2041', barcode: '6291041500220', price: 420, stock: 48, icon: '🫒', tone: 'oil' },
  { id: 'p3', name: 'Green Tea — 100 bags', category: 'Beverages', sku: 'BEV-3098', barcode: '6291041500237', price: 360, stock: 62, icon: '🍵', tone: 'tea' },
  { id: 'p4', name: 'Red Lentils 5kg', category: 'Grains', sku: 'GRN-1033', barcode: '6291041500244', price: 740, stock: 17, icon: '🫘', tone: 'lentil' },
  { id: 'p5', name: 'Laundry Detergent', category: 'Household', sku: 'HOM-4092', barcode: '6291041500251', price: 290, stock: 84, icon: '🧼', tone: 'soap' },
  { id: 'p6', name: 'Mineral Water 12-pack', category: 'Beverages', sku: 'BEV-3021', barcode: '6291041500268', price: 210, stock: 39, icon: '💧', tone: 'water' },
  { id: 'p7', name: 'Chickpeas 2kg', category: 'Grains', sku: 'GRN-1068', barcode: '6291041500275', price: 330, stock: 54, icon: '🫘', tone: 'chickpea' },
  { id: 'p8', name: 'Tomato Paste Case', category: 'Canned goods', sku: 'CAN-5110', barcode: '6291041500282', price: 560, stock: 9, icon: '🍅', tone: 'tomato' },
];

export const salesTrend = [
  { day: 'Mon', sales: 18200, purchases: 11200 }, { day: 'Tue', sales: 24600, purchases: 14900 },
  { day: 'Wed', sales: 21800, purchases: 17300 }, { day: 'Thu', sales: 31400, purchases: 15800 },
  { day: 'Fri', sales: 27600, purchases: 18100 }, { day: 'Sat', sales: 38200, purchases: 20700 },
  { day: 'Sun', sales: 33600, purchases: 19400 },
];

export const transactions = [
  { id: 'INV-2408', name: 'Khan General Store', date: 'Today, 10:42 AM', amount: 24600, status: 'Paid', initials: 'KG', color: 'mint' },
  { id: 'INV-2407', name: 'Balkh Market', date: 'Today, 09:18 AM', amount: 18350, status: 'Partial', initials: 'BM', color: 'lilac' },
  { id: 'INV-2406', name: 'Ahmad Wholesale', date: 'Yesterday, 04:56 PM', amount: 42800, status: 'Paid', initials: 'AW', color: 'peach' },
  { id: 'INV-2405', name: 'Safa Trading Co.', date: 'Yesterday, 02:14 PM', amount: 9600, status: 'Pending', initials: 'ST', color: 'blue' },
];
