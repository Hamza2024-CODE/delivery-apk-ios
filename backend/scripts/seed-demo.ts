/**
 * Rich demo data for manually testing the customer app (`npm run seed:demo`).
 *
 * Like `scripts/seed.ts` this goes through the API Gateway only — it never touches PostgreSQL —
 * so every record passes the real validation, ownership rules, and Kafka flows. It is a superset of
 * the base seed (same owner/driver accounts, Burger Palace + Classic Burger), so `npm run e2e` still
 * works afterwards.
 *
 * Safe to rerun: accounts, restaurants, categories, menu items, and images are reused by name, and
 * each order scenario (delivered, cancelled, failed payment, preparing, on the way) is only created
 * if the demo customer has no order in that state yet. Pass `--more-orders` to add a full batch.
 *
 * Deliveries use a dedicated demo driver. The base fixture driver is temporarily paused while
 * creating demo deliveries, then restored, so longest-idle dispatch cannot select it instead (#210).
 */
import {
  del,
  dispatch,
  driveDelivery,
  ensureDriverProfile,
  get,
  log,
  loginAdmin,
  loginOrRegister,
  patch,
  placeOrder,
  post,
  runSeed,
  seedRestaurant,
  statusOf,
  sleep,
  tryImage,
  uploadAvatar,
  useGateway,
  waitForOrder,
  type Auth,
  type MenuItem,
  type Order,
  type RestaurantSeed,
} from './lib/gateway-seed';

const API_URL = process.env.API_URL || 'http://localhost:3000';
const PASSWORD = 'password123';
useGateway(API_URL);

/**
 * #208: one restaurant per owner. Burger Palace keeps the base seed's owner@example.com (so `npm run e2e`
 * and the restaurant app's default login still find it); every other restaurant gets its own owner.
 */
function ownerEmail(restaurant: string): string {
  return restaurant === 'Burger Palace' ? 'owner@example.com' : `${restaurant.toLowerCase().replace(/[^a-z0-9]+/g, '.')}.owner@example.com`;
}

const RESTAURANTS: RestaurantSeed[] = [
  {
    // Name, owner, and "Mains/Classic Burger" match scripts/seed.ts so e2e keeps working.
    name: 'Burger Palace',
    description: 'Best burgers in Algiers — smashed to order.',
    address: '12 Rue Didouche Mourad, Alger Centre',
    latitude: 36.7538,
    longitude: 3.0588,
    status: 'OPEN',
    categories: [
      {
        name: 'Mains',
        items: [
          {
            name: 'Classic Burger',
            description: 'Beef patty, lettuce, tomato, cheese',
            price: 650,
          },
          {
            name: 'Double Smash',
            description: 'Two smashed patties, cheese, pickles, house sauce',
            price: 850,
          },
          {
            name: 'Mushroom Swiss',
            description: 'Sautéed mushrooms, Swiss cheese, garlic aioli',
            price: 780,
          },
          {
            name: 'Crispy Chicken Sandwich',
            description: 'Crispy fried chicken, slaw, spicy mayo',
            price: 700,
          },
        ],
      },
      {
        name: 'Sides',
        items: [
          { name: 'Fries', description: 'Skin-on, sea salt', price: 250 },
          { name: 'Onion Rings', description: 'Crispy onion rings', price: 300 },
          {
            name: 'Sweet Potato Fries',
            description: 'With spicy dip',
            price: 350,
            available: false,
          },
        ],
      },
      {
        name: 'Drinks',
        items: [
          { name: 'Cola', description: '330ml can', price: 120 },
          { name: 'Vanilla Shake', description: 'Real vanilla bean ice cream', price: 400 },
        ],
      },
    ],
    uncategorized: [
      { name: "Chef's Special", description: 'Ask what the grill is doing today', price: 950 },
    ],
  },
  {
    name: 'Pizza Napoli',
    description: 'Wood-fired Neapolitan pizza and fresh pasta.',
    address: '48 Rue Ben Mhidi, Alger',
    latitude: 36.774,
    longitude: 3.056,
    status: 'OPEN',
    coverImage: 'restaurant-cover.jpg',
    categories: [
      {
        name: 'Pizza',
        items: [
          {
            name: 'Margherita',
            description: 'San Marzano tomato, fior di latte, basil',
            price: 750,
          },
          { name: 'Diavola', description: 'Spicy salami, chili oil, mozzarella', price: 950 },
          {
            name: 'Quattro Formaggi',
            description: 'Mozzarella, gorgonzola, parmesan, fontina',
            price: 1050,
          },
          {
            name: 'Truffle Funghi',
            description: 'Wild mushrooms, truffle cream',
            price: 1200,
            available: false,
          },
        ],
      },
      {
        name: 'Pasta',
        items: [
          {
            name: 'Spaghetti Carbonara',
            description: 'Creamy sauce, egg yolk, pecorino',
            price: 900,
          },
          { name: 'Penne Arrabbiata', description: 'Tomato, garlic, chili', price: 700 },
        ],
      },
      {
        name: 'Desserts',
        items: [{ name: 'Tiramisu', description: 'Mascarpone, espresso, cocoa', price: 450 }],
      },
    ],
  },
  {
    name: 'Casbah Kitchen',
    description: 'Traditional Algerian home-style classics.',
    address: '9 Boulevard Zighoud Youcef, Alger',
    latitude: 36.779,
    longitude: 3.061,
    status: 'OPEN',
    categories: [
      {
        name: 'Mains',
        items: [
          {
            name: 'Couscous Royal',
            description: 'Steamed semolina, vegetables, lamb and chicken',
            price: 1100,
          },
          {
            name: 'Chakhchoukha Biskria',
            description: 'Traditional flatbread with spicy tomato sauce and lamb',
            price: 950,
          },
          {
            name: 'Rechta Algéroise',
            description: 'Fresh handmade noodles, chicken, chickpeas and turnip',
            price: 850,
          },
        ],
      },
      {
        name: 'Starters',
        items: [
          { name: 'Bourek (4 pcs)', description: 'Crispy pastry filled with spiced meat and cheese', price: 400 },
          { name: 'Chorba Frik', description: 'Traditional Algerian tomato and freekeh soup', price: 350 },
        ],
      },
      {
        name: 'Desserts',
        items: [{ name: 'Kalb El Louz', description: 'Traditional semolina almond cake in orange blossom syrup', price: 300 }],
      },
    ],
  },
  {
    name: 'Taco Fiesta',
    description: 'Street tacos, burritos, and fresh salsas.',
    address: '77 Chemin Mackley, Ben Aknoun, Alger',
    latitude: 36.743,
    longitude: 3.012,
    status: 'OPEN',
    categories: [
      {
        name: 'Tacos',
        items: [
          {
            name: 'Grilled Chicken Tacos',
            description: 'Marinated chicken, pineapple, onion, cilantro',
            price: 650,
          },
          {
            name: 'Crispy Fish Tacos',
            description: 'Crispy fish, cabbage, lime crema',
            price: 750,
          },
        ],
      },
      {
        name: 'Burritos',
        items: [
          {
            name: 'Carne Asada Burrito',
            description: 'Beef, rice, beans, pico de gallo',
            price: 850,
          },
        ],
      },
      {
        name: 'Sides',
        items: [{ name: 'Chips & Guacamole', description: 'Made fresh every hour', price: 350 }],
      },
    ],
  },
  {
    name: 'Sakura Sushi',
    description: 'Nigiri, rolls, and ramen. Busy at peak hours.',
    address: '5 Rue Yahia Mazouni, Hydra, Alger',
    latitude: 36.744,
    longitude: 3.044,
    status: 'BUSY',
    categories: [
      {
        name: 'Rolls',
        items: [
          { name: 'California Roll', description: 'Crab, avocado, cucumber', price: 900 },
          { name: 'Spicy Tuna Roll', description: 'Tuna, spicy mayo, scallion', price: 1050 },
        ],
      },
      {
        name: 'Ramen',
        items: [
          { name: 'Beef Ramen', description: 'Rich broth, sliced beef, soft egg', price: 1350 },
        ],
      },
    ],
  },
  {
    name: 'Green Bowl',
    description: 'Salads and grain bowls. Currently closed.',
    address: '30 Rue des Frères Bouadou, Bir Mourad Raïs, Alger',
    latitude: 36.735,
    longitude: 3.05,
    status: 'CLOSED',
    categories: [
      {
        name: 'Bowls',
        items: [
          {
            name: 'Quinoa Power Bowl',
            description: 'Quinoa, chickpeas, kale, lemon tahini',
            price: 800,
          },
          {
            name: 'Caesar Salad',
            description: 'Romaine, parmesan, sourdough croutons',
            price: 650,
          },
        ],
      },
    ],
  },
];

const DRIVER = {
  email: 'demo.driver@example.com',
  fullName: 'Demo Driver',
  licensePlate: '00203-124-16',
};

const CUSTOMER = {
  email: 'demo.customer@example.com',
  fullName: 'Sara Demo',
  phone: '+213 551 234 567',
  address: '15 Rue Abane Ramdane, Alger Centre',
};

// ---------------------------------------------------------------------------------------------
// Order scenarios
// ---------------------------------------------------------------------------------------------

async function seedOrders(
  customer: Auth,
  ownerOf: (restaurant: string) => Auth,
  driver: Auth,
  catalog: Map<string, Map<string, MenuItem>>,
  missing: (status: string) => boolean,
) {
  const item = (restaurant: string, name: string) => {
    const found = catalog.get(restaurant)?.get(name);
    if (!found) throw new Error(`Missing menu item ${restaurant} / ${name}`);
    return found;
  };

  const driverProfile = await get<{ id: string }>('/api/drivers/me', driver);

  if (missing('DELIVERED')) await seedDelivered();
  if (missing('CANCELLED')) await seedCancelled();
  if (missing('FAILED')) await seedFailedPayment();
  if (missing('PREPARING')) await seedPreparing();
  // Last, because it leaves the demo driver BUSY with an in-transit delivery.
  if (missing('PICKED_UP')) await seedOnTheWay();

  async function seedDelivered() {
    log('• Delivered order (Burger Palace)');
    const delivered = await placeOrder(
      customer,
      [
        { item: item('Burger Palace', 'Double Smash'), quantity: 2 },
        { item: item('Burger Palace', 'Fries'), quantity: 2 },
        { item: item('Burger Palace', 'Vanilla Shake'), quantity: 1 },
      ],
      'success',
    );
    const deliveredDelivery = await dispatch(delivered.id, ownerOf('Burger Palace'), driver, driverProfile.id);
    await post('/api/tracking/location', { latitude: 36.7538, longitude: 3.0588 }, driver);
    await driveDelivery(deliveredDelivery, driver, true);
    await waitForOrder(delivered.id, customer, 'DELIVERED');
  }

  async function seedCancelled() {
    log('• Cancelled order (Taco Fiesta)');
    const cancelled = await placeOrder(
      customer,
      [{ item: item('Taco Fiesta', 'Grilled Chicken Tacos'), quantity: 2 }],
      'success',
    );
    await patch(`/api/orders/${cancelled.id}/status`, { status: 'CANCELLED' }, customer);
  }

  async function seedFailedPayment() {
    log('• Failed payment (Casbah Kitchen)');
    try {
      await placeOrder(
        customer,
        [{ item: item('Casbah Kitchen', 'Couscous Royal'), quantity: 1 }],
        'failure',
      );
    } catch (error) {
      // A forced decline is a test hook (#201). Without PAYMENT_TEST_HOOKS=true, skip this example.
      const message = (error as { response?: { data?: { message?: unknown } } }).response?.data?.message;
      if (typeof message !== 'string' || !message.includes('simulateFailure is a test hook')) throw error;
      log('  skipped: forcing a decline needs PAYMENT_TEST_HOOKS=true (test and E2E stacks only)');
    }
  }

  async function seedPreparing() {
    log('• Order being prepared (Casbah Kitchen)');
    const preparing = await placeOrder(
      customer,
      [
        { item: item('Casbah Kitchen', 'Chakhchoukha Biskria'), quantity: 1 },
        { item: item('Casbah Kitchen', 'Bourek (4 pcs)'), quantity: 1 },
        { item: item('Casbah Kitchen', 'Kalb El Louz'), quantity: 2 },
      ],
      'success',
    );
    await patch(`/api/orders/${preparing.id}/status`, { status: 'PREPARING' }, ownerOf('Casbah Kitchen'));
  }

  async function seedOnTheWay() {
    log('• Order on the way (Pizza Napoli)');
    const onTheWay = await placeOrder(
      customer,
      [
        { item: item('Pizza Napoli', 'Margherita'), quantity: 1 },
        { item: item('Pizza Napoli', 'Diavola'), quantity: 1 },
        { item: item('Pizza Napoli', 'Tiramisu'), quantity: 2 },
      ],
      'success',
    );
    const liveDelivery = await dispatch(onTheWay.id, ownerOf('Pizza Napoli'), driver, driverProfile.id);
    await driveDelivery(liveDelivery, driver, false);
    await post('/api/tracking/location', { latitude: 36.77, longitude: 3.055 }, driver);
    await waitForOrder(onTheWay.id, customer, 'PICKED_UP');
  }
}

/** Notifications arrive asynchronously over Kafka; mark the oldest ones read so both states show. */
async function markSomeNotificationsRead(customer: Auth, expectedAtLeast: number) {
  type Notifications = { items: { id: string; isRead: boolean }[] };
  const deadline = Date.now() + 20_000;
  let list: Notifications = { items: [] };
  while (Date.now() < deadline) {
    list = await get<Notifications>('/api/notifications?page=1&limit=50', customer);
    if (list.items.length >= expectedAtLeast) break;
    await sleep(1_000);
  }

  const oldest = list.items.slice(-2).filter((item) => !item.isRead);
  for (const notification of oldest) {
    await patch(`/api/notifications/${notification.id}/read`, {}, customer);
  }
  log(`• ${list.items.length} notifications (${oldest.length} marked read)`);
}

// ---------------------------------------------------------------------------------------------

/**
 * Pause only the known baseline fixture; this is not isolation from arbitrary drivers.
 * Use a dedicated seed stack with no other AVAILABLE drivers (docs/e2e.md).
 * Restoring online starts a new idle period; run critical-path E2E before demo scenarios.
 */
async function withBaseDriverPaused(action: () => Promise<void>): Promise<void> {
  let base: Auth | undefined;
  let restore = false;
  try {
    const response = await post<{ accessToken: string; userId: string }>('/api/auth/login', {
      email: 'driver@example.com', password: PASSWORD,
    });
    base = { headers: { Authorization: `Bearer ${response.accessToken}` }, userId: response.userId };
    const profile = await get<{ status: string }>('/api/drivers/me', base);
    if (profile.status === 'AVAILABLE') {
      await post('/api/drivers/me/offline', {}, base);
      restore = true;
    }
  } catch (error) {
    if (statusOf(error) !== 401 && statusOf(error) !== 404) throw error;
  }
  try {
    await action();
  } finally {
    if (restore && base) await post('/api/drivers/me/online', {}, base);
  }
}

async function seedDemo() {
  const moreOrders = process.argv.includes('--more-orders');
  log(`Seeding demo data through ${API_URL}
`);

  log('Accounts');
  const owners = new Map<string, Auth>();
  for (const seed of RESTAURANTS) {
    const fullName = seed.name === 'Burger Palace' ? 'Restaurant Owner' : `${seed.name} Owner`;
    owners.set(seed.name, await loginOrRegister(ownerEmail(seed.name), PASSWORD, fullName, 'RESTAURANT_OWNER'));
  }
  const ownerOf = (restaurant: string) => {
    const auth = owners.get(restaurant);
    if (!auth) throw new Error(`No owner for ${restaurant}`);
    return auth;
  };
  const admin = await loginAdmin();
  const driver = await loginOrRegister(DRIVER.email, PASSWORD, DRIVER.fullName, 'DRIVER');
  const customer = await loginOrRegister(
    CUSTOMER.email,
    PASSWORD,
    CUSTOMER.fullName,
    'CUSTOMER',
    CUSTOMER.phone,
  );

  await patch(
    '/api/users/me',
    { fullName: CUSTOMER.fullName, phone: CUSTOMER.phone, address: CUSTOMER.address },
    customer,
  );
  const profile = await get<{ avatarUrl?: string | null }>('/api/users/me', customer);
  if (!profile.avatarUrl) {
    await tryImage('customer avatar', () => uploadAvatar(customer, 'customer-avatar.jpg'));
  }

  await ensureDriverProfile(driver, 'Scooter', DRIVER.licensePlate);

  log('\nRestaurants');
  const catalog = new Map<string, Map<string, MenuItem>>();
  for (const seed of RESTAURANTS) {
    const { items } = await seedRestaurant(seed, ownerOf(seed.name), admin);
    catalog.set(seed.name, items);
  }

  log('\nOrders');
  const existing = await get<{ items: Order[] }>('/api/orders?limit=100', customer);
  const statuses = new Set(existing.items.map((order) => order.status));
  const missing = (status: string) => moreOrders || !statuses.has(status);
  if (['DELIVERED', 'CANCELLED', 'FAILED', 'PREPARING', 'PICKED_UP'].some(missing)) {
    await withBaseDriverPaused(() => seedOrders(customer, ownerOf, driver, catalog, missing));
    await markSomeNotificationsRead(customer, 4);
  } else {
    log(
      `• every scenario already exists (${existing.items.length} orders) — pass --more-orders to add another batch`,
    );
  }

  log('\nCart');
  await del('/api/cart', customer);
  const pizza = catalog.get('Pizza Napoli')!;
  await post(
    '/api/cart/items',
    { menuItemId: pizza.get('Spaghetti Carbonara')!.id, quantity: 1 },
    customer,
  );
  await post(
    '/api/cart/items',
    { menuItemId: pizza.get('Quattro Formaggi')!.id, quantity: 2 },
    customer,
  );
  log('• 3 items from Pizza Napoli waiting in the cart');

  log(`
Demo data ready.
  Customer login:  ${CUSTOMER.email} / ${PASSWORD}
  Owner login:     owner@example.com / ${PASSWORD} (Burger Palace; each other restaurant has <name>.owner@example.com)
  Driver login:    ${DRIVER.email} / ${PASSWORD}`);
}

runSeed('Demo seed', seedDemo);
