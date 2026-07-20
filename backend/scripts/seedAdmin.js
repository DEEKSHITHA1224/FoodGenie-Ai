import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: join(__dirname, '../.env') });

const ADMIN = {
  name: 'Admin',
  email: 'admin@foodgenie.com',
  password: 'Admin@1234',
  role: 'admin'
};

async function seedAdmin() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB Atlas');

    const db = mongoose.connection.db;
    const usersCollection = db.collection('users');

    // Check if admin already exists
    const existing = await usersCollection.findOne({ email: ADMIN.email });
    if (existing) {
      console.log('⚠️  Admin user already exists:', ADMIN.email);
      process.exit(0);
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(ADMIN.password, salt);

    // Insert admin
    await usersCollection.insertOne({
      name: ADMIN.name,
      email: ADMIN.email,
      password: hashedPassword,
      role: 'admin',
      favorites: [],
      createdAt: new Date(),
      updatedAt: new Date()
    });

    console.log('🎉 Admin user created successfully!');
    console.log('   Email   :', ADMIN.email);
    console.log('   Password:', ADMIN.password);
    console.log('   Role    : admin');
  } catch (error) {
    console.error('❌ Error seeding admin:', error.message);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Disconnected from MongoDB');
    process.exit(0);
  }
}

seedAdmin();
