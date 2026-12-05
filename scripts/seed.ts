import bcrypt from "bcryptjs";
import { db } from "../src/prisma/db";

type SeedDish = {
  name: string;
  description: string;
  price: number;
  image: string;
  isVeg: boolean;
  prepMinutes: number;
};

const CATEGORIES: Array<{
  name: string;
  sort: number;
  dishes: SeedDish[];
}> = [
  {
    name: "Breakfast",
    sort: 1,
    dishes: [
      {
        name: "Idli (2 pcs)",
        description: "Steamed rice cakes with sambar and coconut chutney.",
        price: 2000,
        image: "idli.jpg",
        isVeg: true,
        prepMinutes: 6,
      },
      {
        name: "Masala Dosa",
        description: "Crisp dosa folded over spiced potato masala.",
        price: 4000,
        image: "masala-dosa.jpg",
        isVeg: true,
        prepMinutes: 10,
      },
      {
        name: "Poori Masala",
        description: "Two fluffy pooris with potato masala.",
        price: 3500,
        image: "poori-masala.jpg",
        isVeg: true,
        prepMinutes: 8,
      },
      {
        name: "Medu Vada",
        description: "Crisp lentil doughnuts with chutney.",
        price: 1500,
        image: "medu-vada.jpg",
        isVeg: true,
        prepMinutes: 7,
      },
    ],
  },
  {
    name: "Meals",
    sort: 2,
    dishes: [
      {
        name: "Veg Meals",
        description: "Rice, sambar, rasam, poriyal, curd and appalam.",
        price: 6000,
        image: "veg-meals.jpg",
        isVeg: true,
        prepMinutes: 5,
      },
      {
        name: "Chicken Biryani",
        description: "Fragrant basmati biryani with chicken and raita.",
        price: 9000,
        image: "chicken-biryani.jpg",
        isVeg: false,
        prepMinutes: 12,
      },
      {
        name: "Veg Fried Rice",
        description: "Wok-tossed rice with vegetables and pepper.",
        price: 5500,
        image: "veg-fried-rice.jpg",
        isVeg: true,
        prepMinutes: 10,
      },
      {
        name: "Curd Rice",
        description: "Cooling curd rice with pomegranate and tempering.",
        price: 3500,
        image: "curd-rice.jpg",
        isVeg: true,
        prepMinutes: 5,
      },
    ],
  },
  {
    name: "Snacks",
    sort: 3,
    dishes: [
      {
        name: "Samosa",
        description: "Fried pastry with spiced potato filling.",
        price: 1200,
        image: "samosa.jpg",
        isVeg: true,
        prepMinutes: 4,
      },
      {
        name: "Bajji",
        description: "Crisp gram-flour fritters with chutney.",
        price: 1500,
        image: "bajji.jpg",
        isVeg: true,
        prepMinutes: 6,
      },
      {
        name: "French Fries",
        description: "Golden fries with a sprinkle of masala.",
        price: 4000,
        image: "french-fries.jpg",
        isVeg: true,
        prepMinutes: 8,
      },
      {
        name: "Veg Cutlet",
        description: "Pan-fried vegetable cutlets with ketchup.",
        price: 2000,
        image: "veg-cutlet.jpg",
        isVeg: true,
        prepMinutes: 7,
      },
    ],
  },
  {
    name: "Beverages",
    sort: 4,
    dishes: [
      {
        name: "Filter Coffee",
        description: "Strong decoction with hot milk, served in a tumbler.",
        price: 1500,
        image: "filter-coffee.jpg",
        isVeg: true,
        prepMinutes: 3,
      },
      {
        name: "Masala Tea",
        description: "Spiced tea brewed with ginger and cardamom.",
        price: 1200,
        image: "masala-tea.jpg",
        isVeg: true,
        prepMinutes: 3,
      },
      {
        name: "Fresh Lime Soda",
        description: "Lime and soda with a pinch of salt or sugar.",
        price: 2000,
        image: "fresh-lime-soda.jpg",
        isVeg: true,
        prepMinutes: 3,
      },
      {
        name: "Badam Milk",
        description: "Chilled almond milk with saffron.",
        price: 2500,
        image: "badam-milk.jpg",
        isVeg: true,
        prepMinutes: 3,
      },
    ],
  },
  {
    name: "Desserts",
    sort: 5,
    dishes: [
      {
        name: "Gulab Jamun",
        description: "Two warm jamuns in cardamom syrup.",
        price: 2000,
        image: "gulab-jamun.jpg",
        isVeg: true,
        prepMinutes: 4,
      },
      {
        name: "Payasam",
        description: "Semiya payasam with cashews and raisins.",
        price: 2500,
        image: "payasam.jpg",
        isVeg: true,
        prepMinutes: 4,
      },
    ],
  },
];

async function main() {
  const now = new Date();
  const minutes = (value: number) =>
    new Date(now.getTime() + value * 60 * 1000);

  const adminPin = await bcrypt.hash("4321", 10);
  const studentPin = await bcrypt.hash("1234", 10);

  const result = await db.transaction(async (tx) => {
    const admin = await tx.orm.public.User.upsert({
      create: {
        name: "Canteen Admin",
        rollNo: "admin",
        pinHash: adminPin,
        role: "ADMIN",
      },
      update: { name: "Canteen Admin", pinHash: adminPin, role: "ADMIN" },
    });

    const student = await tx.orm.public.User.upsert({
      create: {
        name: "Aarav Kumar",
        rollNo: "21CS001",
        pinHash: studentPin,
        role: "STUDENT",
      },
      update: { name: "Aarav Kumar", pinHash: studentPin },
    });

    const studentTwo = await tx.orm.public.User.upsert({
      create: {
        name: "Divya R",
        rollNo: "21CS002",
        pinHash: studentPin,
        role: "STUDENT",
      },
      update: { name: "Divya R", pinHash: studentPin },
    });

    const dishCount = await tx.orm.public.Dish.aggregate((aggregate) => ({
      count: aggregate.count(),
    }));

    const dishesByName = new Map<string, { id: number; price: number }>();
    const existingDishes = await tx.orm.public.Dish.all();
    for (const dish of existingDishes) {
      dishesByName.set(dish.name, { id: dish.id, price: dish.price });
    }

    if (dishCount.count === 0) {
      for (const category of CATEGORIES) {
        const savedCategory = await tx.orm.public.Category.upsert({
          create: { name: category.name, sort: category.sort },
          update: { sort: category.sort },
        });

        for (const dish of category.dishes) {
          const saved = await tx.orm.public.Dish.create({
            name: dish.name,
            description: dish.description,
            price: dish.price,
            imageUrl: `/dishes/${dish.image}`,
            isVeg: dish.isVeg,
            prepMinutes: dish.prepMinutes,
            categoryId: savedCategory.id,
          });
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

      if (dosa && coffee && meals && jamun && biryani && lime) {
        const orderOne = await tx.orm.public.Order.create({
          code: "K214",
          userId: student.id,
          status: "PREPARING",
          pickupAt: minutes(20),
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

        const orderTwo = await tx.orm.public.Order.create({
          code: "K107",
          userId: student.id,
          status: "PICKED_UP",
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

        const orderThree = await tx.orm.public.Order.create({
          code: "K318",
          userId: studentTwo.id,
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
      }
    }

    return { admin: admin.name, student: student.name, studentTwo: studentTwo.name };
  });

  const counts = await db.transaction(async (tx) => {
    const users = await tx.orm.public.User.aggregate((a) => ({ count: a.count() }));
    const dishes = await tx.orm.public.Dish.aggregate((a) => ({ count: a.count() }));
    const orders = await tx.orm.public.Order.aggregate((a) => ({ count: a.count() }));
    return { users: users.count, dishes: dishes.count, orders: orders.count };
  });

  console.log("Seeded Imanuel Canteen");
  console.log(`  users:  ${counts.users} (${result.admin}, ${result.student}, ${result.studentTwo})`);
  console.log(`  dishes: ${counts.dishes}`);
  console.log(`  orders: ${counts.orders}`);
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
