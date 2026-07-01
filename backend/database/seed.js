import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';
import Restaurant from '../models/Restaurant.js';
import MenuItem from '../models/MenuItem.js';
import Review from '../models/Review.js';

dotenv.config();

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/foodgenie');
    console.log('Connected to database for seeding...');

    // Clear existing data
    await User.deleteMany();
    await Restaurant.deleteMany();
    await MenuItem.deleteMany();
    await Review.deleteMany();

    console.log('Cleared existing data.');

    // 1. Create Owner User
    const owner = new User({
      name: 'Chef Akira',
      email: 'chef@genie.com',
      password: 'password123',
      role: 'restaurant'
    });
    await owner.save();
    console.log('Created owner user.');

    // 2. Create Restaurants
    const r1 = new Restaurant({
      name: 'Luminary Bistro',
      cuisine: 'Modern European',
      address: '452 Innovation Drive, Tech District, Neo Tokyo',
      rating: 4.8,
      image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?q=80&w=600&auto=format&fit=crop',
      owner: owner._id
    });
    const r2 = new Restaurant({
      name: 'Neon Sakura',
      cuisine: 'Premium Sushi',
      address: '88 Cyberpunk Blvd, Sector 7, Neo Tokyo',
      rating: 4.9,
      image: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?q=80&w=600&auto=format&fit=crop',
      owner: owner._id
    });
    const r3 = new Restaurant({
      name: 'Crest Bakeries',
      cuisine: 'Bakery & Cafe',
      address: '10 Artisan Square, Old Town, Neo Tokyo',
      rating: 4.7,
      image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?q=80&w=600&auto=format&fit=crop',
      owner: owner._id
    });

    await r1.save();
    await r2.save();
    await r3.save();
    console.log('Created restaurants.');

    // 3. Create Menu Items
    const items = [
      // Luminary Bistro
      {
        restaurantId: r1._id,
        name: 'Truffle Wagyu Burger',
        description: 'Double wagyu beef patty, black truffle aioli, melted brie cheese, and caramelized onions on a toasted brioche bun.',
        price: 850,
        category: 'Main Course',
        isVegetarian: false,
        image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?q=80&w=600&auto=format&fit=crop'
      },
      {
        restaurantId: r1._id,
        name: 'Miso Glazed Salmon',
        description: 'Pan-seared Atlantic salmon fillet with a rich miso glaze, served with charred asparagus and brown rice.',
        price: 950,
        category: 'Main Course',
        isVegetarian: false,
        image: 'https://images.unsplash.com/photo-1485962398705-ef6a17c2b0b1?q=80&w=600&auto=format&fit=crop'
      },
      {
        restaurantId: r1._id,
        name: 'Mediterranean Salad Bowl',
        description: 'Fresh organic greens, red quinoa, cherry tomatoes, cucumbers, kalamata olives, and tahini dressing.',
        price: 450,
        category: 'Power Bowls',
        isVegetarian: true,
        image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=600&auto=format&fit=crop'
      },

      // Neon Sakura
      {
        restaurantId: r2._id,
        name: 'Neon Dragon Sushi Platter',
        description: '12-piece premium chef selection sushi platter featuring fresh salmon sashimi, avocado dragon rolls, and spicy tuna crunch.',
        price: 1200,
        category: 'Main Course',
        isVegetarian: false,
        image: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?q=80&w=600&auto=format&fit=crop'
      },
      {
        restaurantId: r2._id,
        name: 'Edamame Sea Salt',
        description: 'Steamed green soybean pods tossed in premium Maldon sea salt flakes.',
        price: 250,
        category: 'Starters',
        isVegetarian: true,
        image: 'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?q=80&w=600&auto=format&fit=crop'
      },

      // Crest Bakeries
      {
        restaurantId: r3._id,
        name: 'Molten Lava Cake',
        description: 'Rich dark chocolate cake with a warm liquid center, served with a scoop of vanilla bean gelato.',
        price: 350,
        category: 'Desserts',
        isVegetarian: true,
        image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?q=80&w=600&auto=format&fit=crop'
      },
      {
        restaurantId: r3._id,
        name: 'Iced Caramel Macchiato',
        description: 'Chilled espresso poured over creamy cold milk and rich caramel drizzle syrup.',
        price: 220,
        category: 'Refreshments',
        isVegetarian: true,
        image: 'https://images.unsplash.com/photo-1517701604599-bb29b565090c?q=80&w=600&auto=format&fit=crop'
      }
    ];

    await MenuItem.insertMany(items);
    console.log('Created menu items.');

    // 4. Create Reviews
    const reviews = [
      {
        customerId: owner._id,
        restaurantId: r1._id,
        rating: 5,
        comment: 'Absolutely amazing Truffle Burger. Highly recommend the taste and packaging.'
      },
      {
        customerId: owner._id,
        restaurantId: r1._id,
        rating: 4,
        comment: 'Very tasty menu selection. Delivery can occasionally be delayed during peak hours.'
      }
    ];
    await Review.insertMany(reviews);
    console.log('Created reviews.');

    console.log('Database successfully seeded!');
    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
};

seedData();
