import { Category, MenuItem, Customer } from './types';

export const CATEGORIES = [
  { id: Category.Breakfast, name: 'Breakfast', icon: '🍞', count: 12 },
  { id: Category.Lunch, name: 'Lunch', icon: '🍔', count: 12 },
  { id: Category.Dinner, name: 'Dinner', icon: '🍝', count: 12 },
  { id: Category.Soup, name: 'Soup', icon: '🍲', count: 12 },
  { id: Category.Desserts, name: 'Desserts', icon: '🍦', count: 12 },
  { id: Category.SideDish, name: 'Side Dish', icon: '🍤', count: 12 },
  { id: Category.Appetizer, name: 'Appetizer', icon: '🥗', count: 12 },
  { id: Category.Beverages, name: 'Beverages', icon: '🥤', count: 12 },
];

export const MOCK_CUSTOMERS: Customer[] = [
  { id: 'MEM001', name: 'Rahim Uddin', phone: '01700000001', coins: 150 }, // Has enough coins
  { id: 'MEM002', name: 'Karim Hasan', phone: '01700000002', coins: 50 },
];

export const MENU_ITEMS: MenuItem[] = [
  {
    id: '1',
    name: 'Pasta Bolognese',
    description: 'Delicious beef lasagna with double chili Delicious beef',
    price: 550,
    category: Category.Lunch,
    stock: 20,
    image: 'https://picsum.photos/200/200?random=1',
    barcode: '890001'
  },
  {
    id: '2',
    name: 'Spicy Fried Chicken',
    description: 'Delicious beef lasagna with double chili Delicious beef',
    price: 450,
    category: Category.Lunch,
    stock: 15,
    image: 'https://picsum.photos/200/200?random=2',
    barcode: '890002'
  },
  {
    id: '3',
    name: 'Grilled Steak',
    description: 'Delicious beef lasagna with double chili Delicious beef',
    price: 1200,
    category: Category.Lunch,
    stock: 10,
    image: 'https://picsum.photos/200/200?random=3',
    barcode: '890003'
  },
  {
    id: '4',
    name: 'Fish And Chips',
    description: 'Delicious beef lasagna with double chili Delicious beef',
    price: 950,
    category: Category.Lunch,
    stock: 25,
    image: 'https://picsum.photos/200/200?random=4',
    barcode: '890004'
  },
  {
    id: '5',
    name: 'Beef Bourguignon',
    description: 'Delicious beef lasagna with double chili Delicious beef',
    price: 750,
    category: Category.Lunch,
    stock: 8,
    image: 'https://picsum.photos/200/200?random=5',
    barcode: '890005'
  },
  {
    id: '6',
    name: 'Spaghetti Carbonara',
    description: 'Delicious beef lasagna with double chili Delicious beef',
    price: 350,
    category: Category.Lunch,
    stock: 18,
    image: 'https://picsum.photos/200/200?random=6',
    barcode: '890006'
  },
  {
    id: '7',
    name: 'Ratatouille',
    description: 'Delicious beef lasagna with double chili Delicious beef',
    price: 260,
    category: Category.Lunch,
    stock: 12,
    image: 'https://picsum.photos/200/200?random=7',
    barcode: '890007'
  },
  {
    id: '8',
    name: 'Kimchi Jjigae',
    description: 'Delicious beef lasagna with double chili Delicious beef',
    price: 450,
    category: Category.Lunch,
    stock: 14,
    image: 'https://picsum.photos/200/200?random=8',
    barcode: '890008'
  },
  {
    id: '9',
    name: 'Tofu Scramble',
    description: 'Delicious beef lasagna with double chili Delicious beef',
    price: 850,
    category: Category.Lunch,
    stock: 22,
    image: 'https://picsum.photos/200/200?random=9',
    barcode: '890009'
  },
   {
    id: '10',
    name: 'Pancakes',
    description: 'Fluffy pancakes with maple syrup',
    price: 150,
    category: Category.Breakfast,
    stock: 30,
    image: 'https://picsum.photos/200/200?random=10',
    barcode: '890010'
  },
  {
    id: '11',
    name: 'Caesar Salad',
    description: 'Fresh romaine lettuce with croutons',
    price: 120,
    category: Category.Appetizer,
    stock: 20,
    image: 'https://picsum.photos/200/200?random=11',
    barcode: '890011'
  }
];