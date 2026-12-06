import bcrypt from "bcryptjs";
import { db } from "../src/prisma/db";

type SeedDish = {
  name: string;
  description: string;
  price: number;
  image: string | null;
  isVeg: boolean;
  prepMinutes: number;
  stock: number | null;
  isSpecial?: boolean;
  isPopular?: boolean;
  isRecommended?: boolean;
  tags: string;
};

const CATEGORIES: Array<{
  name: string;
  slug: string;
  description: string;
  sort: number;
  dishes: SeedDish[];
}> = [
  {
    name: "Breakfast",
    slug: "breakfast",
    description: "Hot tiffin to start the college day.",
    sort: 1,
    dishes: [
      {
        name: "Idli (2 pcs)",
        description: "Steamed rice cakes with sambar and coconut chutney.",
        price: 2000,
        image: "idli.jpg",
        isVeg: true,
        prepMinutes: 6,
        stock: 40,
        isPopular: true,
        tags: "steamed, light, south indian",
      },
      {
        name: "Masala Dosa",
        description: "Crisp dosa folded over spiced potato masala.",
        price: 4000,
        image: "masala-dosa.jpg",
        isVeg: true,
        prepMinutes: 10,
        stock: 30,
        isSpecial: true,
        isPopular: true,
        isRecommended: true,
        tags: "crispy, bestseller, dosa",
      },
      {
        name: "Poori Masala",
        description: "Two fluffy pooris with potato masala.",
        price: 3500,
        image: "poori-masala.jpg",
        isVeg: true,
        prepMinutes: 8,
        stock: 24,
        isRecommended: true,
        tags: "fried, filling",
      },
      {
        name: "Medu Vada",
        description: "Crisp lentil doughnuts with chutney.",
        price: 1500,
        image: "medu-vada.jpg",
        isVeg: true,
        prepMinutes: 7,
        stock: 36,
        tags: "crispy, snack",
      },
      {
        name: "Ven Pongal",
        description: "Creamy rice and moong dal with pepper and ghee.",
        price: 2800,
        image: "idli.jpg",
        isVeg: true,
        prepMinutes: 8,
        stock: 20,
        tags: "comfort, ghee, south indian",
      },
    ],
  },
  {
    name: "Lunch",
    slug: "lunch",
    description: "Full plates and rice bowls for the afternoon.",
    sort: 2,
    dishes: [
      {
        name: "Veg Meals",
        description: "Rice, sambar, rasam, poriyal, curd and appalam.",
        price: 6000,
        image: "veg-meals.jpg",
        isVeg: true,
        prepMinutes: 5,
        stock: 35,
        isPopular: true,
        isRecommended: true,
        tags: "thali, unlimited rice, lunch",
      },
      {
        name: "Chicken Biryani",
        description: "Fragrant basmati biryani with chicken and raita.",
        price: 9000,
        image: "chicken-biryani.jpg",
        isVeg: false,
        prepMinutes: 12,
        stock: 25,
        isSpecial: true,
        isPopular: true,
        tags: "biryani, spicy, bestseller",
      },
      {
        name: "Veg Fried Rice",
        description: "Wok-tossed rice with vegetables and pepper.",
        price: 5500,
        image: "veg-fried-rice.jpg",
        isVeg: true,
        prepMinutes: 10,
        stock: 30,
        tags: "indo-chinese, quick",
      },
      {
        name: "Curd Rice",
        description: "Cooling curd rice with pomegranate and tempering.",
        price: 3500,
        image: "curd-rice.jpg",
        isVeg: true,
        prepMinutes: 5,
        stock: 28,
        isRecommended: true,
        tags: "cooling, light, rice",
      },
      {
        name: "Lemon Rice",
        description: "Tangy turmeric rice with peanuts and curry leaves.",
        price: 3000,
        image: null,
        isVeg: true,
        prepMinutes: 6,
        stock: 22,
        tags: "tangy, light, rice",
      },
    ],
  },
  {
    name: "Dinner",
    slug: "dinner",
    description: "Warm plates for the evening study shift.",
    sort: 3,
    dishes: [
      {
        name: "Chapati Kurma",
        description: "Three chapatis with vegetable kurma and onion raita.",
        price: 4500,
        image: "veg-meals.jpg",
        isVeg: true,
        prepMinutes: 10,
        stock: 25,
        isRecommended: true,
        tags: "chapati, homely",
      },
      {
        name: "Parotta Salna",
        description: "Two flaky parottas with spicy salna.",
        price: 4000,
        image: "poori-masala.jpg",
        isVeg: true,
        prepMinutes: 9,
        stock: 28,
        isPopular: true,
        tags: "flaky, spicy, dinner",
      },
      {
        name: "Veg Noodles",
        description: "Stir-fried noodles with vegetables and soy.",
        price: 5000,
        image: "veg-fried-rice.jpg",
        isVeg: true,
        prepMinutes: 10,
        stock: 24,
        tags: "indo-chinese, quick",
      },
      {
        name: "Egg Fried Rice",
        description: "Wok rice with egg, spring onion and pepper.",
        price: 5500,
        image: "veg-fried-rice.jpg",
        isVeg: false,
        prepMinutes: 11,
        stock: 20,
        tags: "egg, quick, dinner",
      },
    ],
  },
  {
    name: "Snacks",
    slug: "snacks",
    description: "Quick bites between classes.",
    sort: 4,
    dishes: [
      {
        name: "Samosa",
        description: "Fried pastry with spiced potato filling.",
        price: 1200,
        image: "samosa.jpg",
        isVeg: true,
        prepMinutes: 4,
        stock: 50,
        isPopular: true,
        isRecommended: true,
        tags: "fried, quick, tea-time",
      },
      {
        name: "Bajji",
        description: "Crisp gram-flour fritters with chutney.",
        price: 1500,
        image: "bajji.jpg",
        isVeg: true,
        prepMinutes: 6,
        stock: 40,
        tags: "fried, rainy day",
      },
      {
        name: "French Fries",
        description: "Golden fries with a sprinkle of masala.",
        price: 4000,
        image: "french-fries.jpg",
        isVeg: true,
        prepMinutes: 8,
        stock: 30,
        isPopular: true,
        tags: "crispy, masala",
      },
      {
        name: "Veg Cutlet",
        description: "Pan-fried vegetable cutlets with ketchup.",
        price: 2000,
        image: "veg-cutlet.jpg",
        isVeg: true,
        prepMinutes: 7,
        stock: 32,
        tags: "pan-fried, snack",
      },
    ],
  },
  {
    name: "Beverages",
    slug: "beverages",
    description: "Coffee, tea and coolers made to order.",
    sort: 5,
    dishes: [
      {
        name: "Filter Coffee",
        description: "Strong decoction with hot milk, served in a tumbler.",
        price: 1500,
        image: "filter-coffee.jpg",
        isVeg: true,
        prepMinutes: 3,
        stock: null,
        isPopular: true,
        isRecommended: true,
        tags: "coffee, hot, classic",
      },
      {
        name: "Masala Tea",
        description: "Spiced tea brewed with ginger and cardamom.",
        price: 1200,
        image: "masala-tea.jpg",
        isVeg: true,
        prepMinutes: 3,
        stock: null,
        tags: "tea, hot, spiced",
      },
      {
        name: "Fresh Lime Soda",
        description: "Lime and soda with a pinch of salt or sugar.",
        price: 2000,
        image: "fresh-lime-soda.jpg",
        isVeg: true,
        prepMinutes: 3,
        stock: null,
        isRecommended: true,
        tags: "cooler, fizzy, lime",
      },
      {
        name: "Badam Milk",
        description: "Chilled almond milk with saffron.",
        price: 2500,
        image: "badam-milk.jpg",
        isVeg: true,
        prepMinutes: 3,
        stock: 20,
        tags: "cold, almond, sweet",
      },
    ],
  },
  {
    name: "Desserts",
    slug: "desserts",
    description: "Something sweet to finish.",
    sort: 6,
    dishes: [
      {
        name: "Gulab Jamun",
        description: "Two warm jamuns in cardamom syrup.",
        price: 2000,
        image: "gulab-jamun.jpg",
        isVeg: true,
        prepMinutes: 4,
        stock: 26,
        isPopular: true,
        tags: "sweet, warm",
      },
      {
        name: "Payasam",
        description: "Semiya payasam with cashews and raisins.",
        price: 2500,
        image: "payasam.jpg",
        isVeg: true,
        prepMinutes: 4,
        stock: 18,
        tags: "sweet, festive",
      },
    ],
  },
  {
    name: "Specials",
    slug: "specials",
    description: "Chef's rotating specials, limited each day.",
    sort: 7,
    dishes: [
      {
        name: "Paneer Butter Masala",
        description: "Paneer in a silky tomato-cashew gravy with parotta.",
        price: 8500,
        image: "veg-meals.jpg",
        isVeg: true,
        prepMinutes: 15,
        stock: 12,
        isSpecial: true,
        isRecommended: true,
        tags: "paneer, rich, chef special",
      },
      {
        name: "Chicken 65",
        description: "Crisp fried chicken tossed with curry leaves and chilli.",
        price: 7500,
        image: "chicken-biryani.jpg",
        isVeg: false,
        prepMinutes: 14,
        stock: 15,
        isSpecial: true,
        isPopular: true,
        tags: "spicy, fried, chef special",
      },
      {
        name: "Mutton Biryani",
        description: "Slow-cooked mutton biryani with boiled egg and raita.",
        price: 12000,
        image: "chicken-biryani.jpg",
        isVeg: false,
        prepMinutes: 18,
        stock: 8,
        isSpecial: true,
        tags: "biryani, limited, chef special",
      },
    ],
  },
];

const SETTINGS: Array<[string, string]> = [
  ["acceptingOrders", "true"],
  ["openTime", "08:00"],
  ["closeTime", "18:30"],
  [
    "pickupNote",
    "Pick up at the counter and pay by cash or UPI. Your code is called when ready.",
  ],
  ["supportPhone", ""],
];

async function upsertSetting(key: string, value: string) {
  const existing = await db.orm.public.Setting.first({ key });
  if (existing) {
    await db.orm.public.Setting.where({ key }).update({ value });
  } else {
    await db.orm.public.Setting.create({ key, value });
  }
}

async function main() {
  const now = new Date();
  const minutes = (value: number) =>
    new Date(now.getTime() + value * 60 * 1000);

  const adminPin = await bcrypt.hash("4321", 10);
  const studentPin = await bcrypt.hash("1234", 10);

  const result = await db.transaction(async (tx) => {
    async function upsertUser(input: {
      name: string;
      rollNo: string;
      pinHash: string;
      role: "ADMIN" | "STUDENT";
    }) {
      const existing = await tx.orm.public.User
        .where((user) => user.rollNo.eq(input.rollNo))
        .first();
      if (existing) {
        await tx.orm.public.User.where({ id: existing.id }).update({
          name: input.name,
          pinHash: input.pinHash,
          role: input.role,
        });
        return { id: existing.id, name: input.name };
      }
      const created = await tx.orm.public.User.create(input);
      return { id: created.id, name: created.name };
    }

    const admin = await upsertUser({
      name: "Canteen Admin",
      rollNo: "admin",
      pinHash: adminPin,
      role: "ADMIN",
    });

    const student = await upsertUser({
      name: "Aarav Kumar",
      rollNo: "21CS001",
      pinHash: studentPin,
      role: "STUDENT",
    });

    const studentTwo = await upsertUser({
      name: "Divya R",
      rollNo: "21CS002",
      pinHash: studentPin,
      role: "STUDENT",
    });

    // Rename the old "Meals" section without touching its dishes.
    const oldMeals = await tx.orm.public.Category
      .where((category) => category.name.eq("Meals"))
      .first();
    if (oldMeals) {
      const lunchExists = await tx.orm.public.Category
        .where((category) => category.name.eq("Lunch"))
        .first();
      if (!lunchExists) {
        await tx.orm.public.Category.where({ id: oldMeals.id }).update({
          name: "Lunch",
          slug: "lunch",
          description: "Full plates and rice bowls for the afternoon.",
          sort: 2,
        });
      }
    }

    const dishesByName = new Map<string, { id: number; price: number }>();
    const existingDishes = await tx.orm.public.Dish.all();
    for (const dish of existingDishes) {
      dishesByName.set(dish.name, { id: dish.id, price: dish.price });
    }

    for (const category of CATEGORIES) {
      let savedCategory = await tx.orm.public.Category
        .where((row) => row.name.eq(category.name))
        .first();

      if (savedCategory) {
        await tx.orm.public.Category.where({ id: savedCategory.id }).update({
          slug: category.slug,
          description: category.description,
          sort: category.sort,
          active: true,
        });
      } else {
        savedCategory = await tx.orm.public.Category.create({
          name: category.name,
          slug: category.slug,
          description: category.description,
          sort: category.sort,
          active: true,
        });
      }

      for (const dish of category.dishes) {
        const existing = await tx.orm.public.Dish
          .where((row) => row.name.eq(dish.name))
          .first();

        const payload = {
          name: dish.name,
          description: dish.description,
          price: dish.price,
          imageUrl: dish.image ? `/dishes/${dish.image}` : null,
          isVeg: dish.isVeg,
          prepMinutes: dish.prepMinutes,
          stock: dish.stock,
          isSpecial: dish.isSpecial ?? false,
          isPopular: dish.isPopular ?? false,
          isRecommended: dish.isRecommended ?? false,
          tags: dish.tags,
          categoryId: savedCategory.id,
          available: dish.stock === null || dish.stock > 0,
        };

        if (existing) {
          await tx.orm.public.Dish.where({ id: existing.id }).update(payload);
          dishesByName.set(existing.name, {
            id: existing.id,
            price: dish.price,
          });
        } else {
          const saved = await tx.orm.public.Dish.create(payload);
          dishesByName.set(saved.name, { id: saved.id, price: saved.price });
        }
      }
    }

    const orderCount = await tx.orm.public.Order.aggregate((aggregate) => ({
      count: aggregate.count(),
    }));

    if (orderCount.count === 0) {
      const dosa = dishesByName.get("Masala Dosa");
      const coffee = dishesByName.get("Filter Coffee");
      const meals = dishesByName.get("Veg Meals");
      const jamun = dishesByName.get("Gulab Jamun");
      const biryani = dishesByName.get("Chicken Biryani");
      const lime = dishesByName.get("Fresh Lime Soda");
      const samosa = dishesByName.get("Samosa");
      const tea = dishesByName.get("Masala Tea");
      const fries = dishesByName.get("French Fries");

      if (
        dosa &&
        coffee &&
        meals &&
        jamun &&
        biryani &&
        lime &&
        samosa &&
        tea &&
        fries
      ) {
        const orderOne = await tx.orm.public.Order.create({
          code: "K214",
          userId: studentTwo.id,
          status: "PENDING",
          pickupAt: minutes(25),
          note: "Less spicy, please",
          total: dosa.price + coffee.price,
        });
        await tx.orm.public.OrderItem.create({
          orderId: orderOne.id,
          dishId: dosa.id,
          name: "Masala Dosa",
          price: dosa.price,
          qty: 1,
        });
        await tx.orm.public.OrderItem.create({
          orderId: orderOne.id,
          dishId: coffee.id,
          name: "Filter Coffee",
          price: coffee.price,
          qty: 1,
        });
        await tx.orm.public.OrderEvent.create({
          orderId: orderOne.id,
          fromStatus: null,
          toStatus: "PENDING",
          note: "Order placed by student",
        });

        const orderTwo = await tx.orm.public.Order.create({
          code: "K107",
          userId: student.id,
          status: "COMPLETED",
          pickupAt: minutes(-180),
          note: null,
          total: meals.price + jamun.price * 2,
        });
        await tx.orm.public.OrderItem.create({
          orderId: orderTwo.id,
          dishId: meals.id,
          name: "Veg Meals",
          price: meals.price,
          qty: 1,
        });
        await tx.orm.public.OrderItem.create({
          orderId: orderTwo.id,
          dishId: jamun.id,
          name: "Gulab Jamun",
          price: jamun.price,
          qty: 2,
        });
        await tx.orm.public.OrderEvent.create({
          orderId: orderTwo.id,
          fromStatus: null,
          toStatus: "PENDING",
          note: "Order placed by student",
        });
        await tx.orm.public.OrderEvent.create({
          orderId: orderTwo.id,
          fromStatus: "PENDING",
          toStatus: "COMPLETED",
          note: "Collected and paid at the counter",
        });

        const orderThree = await tx.orm.public.Order.create({
          code: "K318",
          userId: student.id,
          status: "READY",
          pickupAt: minutes(5),
          note: null,
          total: biryani.price + lime.price,
        });
        await tx.orm.public.OrderItem.create({
          orderId: orderThree.id,
          dishId: biryani.id,
          name: "Chicken Biryani",
          price: biryani.price,
          qty: 1,
        });
        await tx.orm.public.OrderItem.create({
          orderId: orderThree.id,
          dishId: lime.id,
          name: "Fresh Lime Soda",
          price: lime.price,
          qty: 1,
        });
        await tx.orm.public.OrderEvent.create({
          orderId: orderThree.id,
          fromStatus: null,
          toStatus: "PENDING",
          note: "Order placed by student",
        });
        await tx.orm.public.OrderEvent.create({
          orderId: orderThree.id,
          fromStatus: "PENDING",
          toStatus: "READY",
          note: "Prepared and waiting at the counter",
        });

        const orderFour = await tx.orm.public.Order.create({
          code: "K405",
          userId: studentTwo.id,
          status: "PREPARING",
          pickupAt: minutes(15),
          note: "One extra chutney",
          total: samosa.price * 2 + tea.price,
        });
        await tx.orm.public.OrderItem.create({
          orderId: orderFour.id,
          dishId: samosa.id,
          name: "Samosa",
          price: samosa.price,
          qty: 2,
        });
        await tx.orm.public.OrderItem.create({
          orderId: orderFour.id,
          dishId: tea.id,
          name: "Masala Tea",
          price: tea.price,
          qty: 1,
        });
        await tx.orm.public.OrderEvent.create({
          orderId: orderFour.id,
          fromStatus: null,
          toStatus: "PENDING",
          note: "Order placed by student",
        });
        await tx.orm.public.OrderEvent.create({
          orderId: orderFour.id,
          fromStatus: "PENDING",
          toStatus: "PREPARING",
          note: "Accepted by the counter",
        });

        await tx.orm.public.Order.create({
          code: "K506",
          userId: studentTwo.id,
          status: "REJECTED",
          pickupAt: minutes(-30),
          note: null,
          total: fries.price,
        });

        await tx.orm.public.Notification.create({
          userId: admin.id,
          orderId: orderOne.id,
          dedupeKey: `seed:order:${orderOne.id}:created:admin:${admin.id}`,
          title: `New order #${orderOne.code}`,
          body: "Divya R (21CS002) · 2 items · pay at pickup",
          url: `/admin/orders/${orderOne.id}`,
        });
      }
    }

    return { admin: admin.name, student: student.name, studentTwo: studentTwo.name };
  });

  for (const [key, value] of SETTINGS) {
    await upsertSetting(key, value);
  }

  const counts = await db.transaction(async (tx) => {
    const users = await tx.orm.public.User.aggregate((a) => ({ count: a.count() }));
    const dishes = await tx.orm.public.Dish.aggregate((a) => ({ count: a.count() }));
    const orders = await tx.orm.public.Order.aggregate((a) => ({ count: a.count() }));
    const categories = await tx.orm.public.Category.aggregate((a) => ({
      count: a.count(),
    }));
    return {
      users: users.count,
      dishes: dishes.count,
      orders: orders.count,
      categories: categories.count,
    };
  });

  console.log("Seeded Imanuel Canteen");
  console.log(
    `  users:      ${counts.users} (${result.admin}, ${result.student}, ${result.studentTwo})`,
  );
  console.log(`  categories: ${counts.categories}`);
  console.log(`  dishes:     ${counts.dishes}`);
  console.log(`  orders:     ${counts.orders}`);
  console.log("Demo logins: admin / 4321, 21CS001 / 1234, 21CS002 / 1234");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.close();
  });
