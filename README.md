# 🍔 Food Genie

> **Food Genie** is an AI-powered smart food ordering platform that combines intelligent food recommendations, an AI chatbot, seamless ordering, real-time order tracking, and a comprehensive admin dashboard.

![Python](https://img.shields.io/badge/Python-3.12-blue)
![Streamlit](https://img.shields.io/badge/Streamlit-Latest-red)
![SQLite](https://img.shields.io/badge/Database-SQLite-green)
![License](https://img.shields.io/badge/License-MIT-yellow)

---

# 📖 Overview

Food Genie is a modern food ordering application developed using **Python** and **Streamlit**. It enhances the traditional food ordering experience by integrating an intelligent AI assistant capable of answering menu-related queries, recommending dishes, and assisting customers throughout the ordering process.

The platform includes:

- 🤖 AI-powered chatbot
- 🍽️ Personalized food recommendations
- 🛒 Smart ordering system
- 📍 Delivery location support
- 📦 Real-time order tracking
- ⭐ Customer reviews & ratings
- 👨‍💼 Admin dashboard
- 📊 Business analytics

---

# ✨ Features

## 👤 Customer Features

### 🔐 Authentication

- User Registration
- Secure Login
- Logout
- Profile Management

---

### 🤖 AI Food Assistant

The integrated chatbot can:

- Answer menu-related questions
- Recommend dishes based on preferences
- Explain ingredients
- Display pricing information
- Suggest meals
- Assist during ordering
- Automatically use newly added menu data

---

### 🍽️ Food Ordering

Customers can:

- Browse menu categories
- Search for dishes
- View food details
- Add items to cart
- Update quantities
- Remove items
- Place orders

---

### 📍 Delivery Details

Before confirming an order, users provide:

- Delivery Address
- Contact Number
- Delivery Instructions (Optional)

---

### 📦 Order Tracking

Every order progresses through the following stages:

```
Order Confirmed
        ↓
Preparing
        ↓
Cooking
        ↓
Out for Delivery
        ↓
Delivered
```

A **5-minute simulated delivery timer** automatically updates the order status.

---

### ⭐ Ratings & Reviews

After delivery, customers can:

- Rate their order
- Submit reviews
- Provide feedback

All reviews are stored and displayed in the Admin Dashboard.

---

# 👨‍💼 Admin Dashboard

The Admin Dashboard provides complete control over the application.

## 📋 Order Management

Every new order automatically creates an entry containing:

- Order ID
- Customer Name
- User ID
- Ordered Items
- Delivery Address
- Total Amount
- Payment Status
- Delivery Status
- Order Time
- Review Status

---

## 🍔 Menu Management

Administrators can:

- Add new food items
- Update food details
- Delete menu items
- Change prices
- Upload food images
- Organize categories

Any menu updates are immediately reflected in the AI chatbot.

---

## 📊 Analytics Dashboard

Monitor key business metrics including:

- Total Orders
- Revenue
- Pending Orders
- Delivered Orders
- Most Ordered Foods
- Popular Categories
- Average Customer Rating

---

## ⭐ Review Management

View:

- Customer Ratings
- Reviews
- Feedback History
- Average Ratings

---

# 🧠 AI Chatbot

The AI chatbot automatically utilizes available menu data.

Whenever an administrator:

- Adds new food
- Updates prices
- Changes descriptions
- Deletes menu items

the chatbot instantly responds using the latest information without manual retraining.

### Chatbot Capabilities

- Food recommendations
- Ingredient information
- Price inquiries
- Menu assistance
- Ordering support
- Frequently Asked Questions

---

# 📂 Project Structure

```
FoodGenie/
│
├── app.py
├── requirements.txt
├── README.md
│
├── assets/
│
├── database/
│   ├── database.db
│   ├── models.py
│   └── schema.py
│
├── pages/
│   ├── Home.py
│   ├── Menu.py
│   ├── Cart.py
│   ├── Orders.py
│   ├── Chatbot.py
│   ├── Login.py
│   └── Admin.py
│
├── chatbot/
│   ├── chatbot.py
│   ├── rag.py
│   ├── retriever.py
│   └── embeddings.py
│
├── services/
│   ├── authentication.py
│   ├── menu.py
│   ├── orders.py
│   ├── reviews.py
│   └── analytics.py
│
├── utils/
│
└── data/
    └── menu_data.csv
```

---

# 🛠️ Technology Stack

| Technology | Purpose |
|------------|----------|
| Python | Backend Development |
| Streamlit | Web Interface |
| SQLite | Database |
| Pandas | Data Processing |
| LangChain | AI Framework |
| FAISS / Chroma | Vector Database |
| Gemini / OpenAI | Large Language Model |
| Sentence Transformers | Embeddings |

---

# 🚀 Installation

## Clone the Repository

```bash
git clone https://github.com/yourusername/FoodGenie.git
```

## Navigate to the Project

```bash
cd FoodGenie
```

## Install Dependencies

```bash
pip install -r requirements.txt
```

## Run the Application

```bash
streamlit run app.py
```

---

# 💾 Database

The application stores information about:

- Users
- Food Items
- Categories
- Orders
- Order Items
- Delivery Information
- Reviews
- Ratings

---

# 🔄 Application Workflow

```
User Login
      │
      ▼
Browse Menu
      │
      ▼
Chat with AI Assistant
      │
      ▼
Add Items to Cart
      │
      ▼
Enter Delivery Address
      │
      ▼
Place Order
      │
      ▼
Admin Receives Order
      │
      ▼
Order Tracking
      │
      ▼
Delivered
      │
      ▼
Customer Review
      │
      ▼
Stored in Admin Dashboard
```

---

# 🚀 Future Enhancements

- 💳 Online Payment Gateway
- 📍 Google Maps Integration
- 🚚 Live Delivery Tracking
- 🎙️ Voice-Based Ordering
- 🎁 Coupon & Rewards System
- 🔔 Push Notifications
- 🌍 Multi-language Support
- 📱 Mobile Application
- 📈 Advanced AI Recommendations

---

# 🤝 Contributing

Contributions are welcome!

1. Fork the repository
2. Create a new feature branch
3. Commit your changes
4. Push your branch
5. Open a Pull Request

---

# 📄 License

This project is licensed under the **MIT License**.

---

# 👩‍💻 Author

**Deekshitha**

MERN Stack Enthusiast | Passionate about building modern web applications and continuously exploring new technologies.

## ⭐ Support

If you found this project useful, consider giving it a ⭐ on GitHub. Your support helps the project grow!
