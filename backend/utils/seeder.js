const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('../models/User');
const Product = require('../models/Product');
const Ingredient = require('../models/Ingredient');
const SoapBase = require('../models/SoapBase');
const SoapColor = require('../models/SoapColor');
const SoapShape = require('../models/SoapShape');
const Order = require('../models/Order');

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    // Clear existing data
    await Promise.all([
      User.deleteMany(), Product.deleteMany(), Ingredient.deleteMany(),
      SoapBase.deleteMany(), SoapColor.deleteMany(), SoapShape.deleteMany(), Order.deleteMany()
    ]);
    console.log('Cleared existing data');

    // Create admin user
    // const adminPassword = await bcrypt.hash('admin123', 12);
    const admin = await User.create({
      name: 'Khushi Admin',
      email: 'admin@khushienterprise.com',
      password: 'admin123',
      role: 'admin',
      isVerified: true,
    });

    // Create sample user
    // const userPassword = await bcrypt.hash('user123', 12);
    await User.create({
      name: 'Priya Sharma',
      email: 'priya@example.com',
      phone: '9876543210',
      password: 'user123',
      role: 'user',
      isVerified: true,
    });

    console.log('✅ Users created');

    // Create ingredients
    const ingredients = await Ingredient.insertMany([
      { name: 'Rose Petals', type: 'additive', description: 'Romantic floral touch', benefits: ['Moisturizing', 'Anti-inflammatory'], skinSuitable: ['dry', 'sensitive', 'normal'], compatibleBases: ['shea_butter', 'goat_milk', 'aloe_vera', 'olive_oil'], priceAdd: 30, color: '#FFB6C1' },
      { name: 'Neem Extract', type: 'additive', description: 'Powerful antibacterial', benefits: ['Acne-fighting', 'Antibacterial'], skinSuitable: ['oily', 'combination'], compatibleBases: ['coconut_oil', 'charcoal', 'turmeric'], priceAdd: 25, color: '#90EE90' },
      { name: 'Oats Powder', type: 'exfoliant', description: 'Gentle natural scrub', benefits: ['Exfoliating', 'Soothing'], skinSuitable: ['sensitive', 'dry', 'normal', 'all'], compatibleBases: [], priceAdd: 20, color: '#DEB887' },
      { name: 'Turmeric Powder', type: 'additive', description: 'Brightening spice', benefits: ['Brightening', 'Anti-inflammatory'], skinSuitable: ['normal', 'oily', 'combination'], compatibleBases: ['coconut_oil', 'olive_oil', 'turmeric'], priceAdd: 15, color: '#FFD700' },
      { name: 'Almond Powder', type: 'exfoliant', description: 'Nourishing exfoliant', benefits: ['Gentle scrub', 'Nourishing'], skinSuitable: ['dry', 'sensitive', 'normal'], compatibleBases: ['shea_butter', 'goat_milk', 'olive_oil'], priceAdd: 35, color: '#F5DEB3' },
      { name: 'Activated Charcoal', type: 'additive', description: 'Deep pore cleansing', benefits: ['Detoxifying', 'Pore cleansing'], skinSuitable: ['oily', 'combination'], compatibleBases: ['coconut_oil', 'charcoal'], priceAdd: 30, color: '#333333' },
      { name: 'Coffee Grounds', type: 'exfoliant', description: 'Energizing scrub', benefits: ['Exfoliating', 'Anti-cellulite'], skinSuitable: ['oily', 'normal', 'combination'], compatibleBases: [], priceAdd: 25, color: '#6F4E37' },
      { name: 'Cocoa Butter', type: 'butter', description: 'Rich moisturizer', benefits: ['Deep moisturizing', 'Anti-aging'], skinSuitable: ['dry', 'normal'], compatibleBases: ['shea_butter', 'olive_oil', 'goat_milk'], priceAdd: 40, color: '#D2691E' },
      { name: 'Lavender Essential Oil', type: 'essential_oil', description: 'Calming floral scent', benefits: ['Calming', 'Antiseptic'], skinSuitable: ['sensitive', 'dry', 'normal', 'all'], compatibleBases: [], priceAdd: 50, color: '#E6E6FA' },
      { name: 'Tea Tree Oil', type: 'essential_oil', description: 'Powerful antimicrobial', benefits: ['Antibacterial', 'Antifungal'], skinSuitable: ['oily', 'combination'], compatibleBases: [], priceAdd: 45, color: '#90EE90' },
      { name: 'Rose Essential Oil', type: 'essential_oil', description: 'Luxurious floral fragrance', benefits: ['Anti-aging', 'Moisturizing'], skinSuitable: ['dry', 'sensitive', 'normal'], compatibleBases: [], priceAdd: 80, color: '#FFB6C1' },
      { name: 'Peppermint Oil', type: 'essential_oil', description: 'Refreshing cooling sensation', benefits: ['Cooling', 'Energizing'], skinSuitable: ['oily', 'normal', 'combination'], compatibleBases: [], priceAdd: 40, color: '#98FF98' },
      { name: 'Sandalwood Oil', type: 'essential_oil', description: 'Earthy, woody aroma', benefits: ['Anti-aging', 'Calming'], skinSuitable: ['dry', 'normal', 'all'], compatibleBases: [], priceAdd: 70, color: '#D2B48C' },
      { name: 'Kaolin Clay', type: 'clay', description: 'Gentle purifying clay', benefits: ['Pore minimizing', 'Oil control'], skinSuitable: ['oily', 'combination', 'normal'], compatibleBases: [], priceAdd: 30, color: '#F5F5DC' },
      { name: 'French Green Clay', type: 'clay', description: 'Deep cleansing mineral clay', benefits: ['Deep cleansing', 'Detoxifying'], skinSuitable: ['oily', 'combination'], compatibleBases: [], priceAdd: 35, color: '#8FBC8F' },
    ]);

    // Set some incompatibility rules
    const neem = ingredients.find(i => i.name === 'Neem Extract');
    const roseAdditive = ingredients.find(i => i.name === 'Rose Petals');
    const charcoalIng = ingredients.find(i => i.name === 'Activated Charcoal');
    const turmericIng = ingredients.find(i => i.name === 'Turmeric Powder');
    const cocoaButter = ingredients.find(i => i.name === 'Cocoa Butter');

    // Neem and Rose Petals are incompatible
    await Ingredient.findByIdAndUpdate(neem._id, { incompatibleWith: [roseAdditive._id] });
    await Ingredient.findByIdAndUpdate(roseAdditive._id, { incompatibleWith: [neem._id, charcoalIng._id] });
    await Ingredient.findByIdAndUpdate(turmericIng._id, { incompatibleWith: [charcoalIng._id] });

    console.log('✅ Ingredients created with compatibility rules');

    // Create products
    const products = [
      {
        name: 'Rose Glow Luxury Soap',
        description: 'Indulge in the luxurious lather of our Rose Glow soap, crafted with pure rose petals and shea butter for a radiant, moisturized complexion.',
        shortDescription: 'Luxurious rose & shea butter soap for glowing skin',
        price: 299,
        discountPrice: 249,
        category: 'luxury',
        images: [{ url: 'https://images.unsplash.com/photo-1583248369069-9d91f1640fe6?w=500', alt: 'Rose Glow Soap' }],
        ingredients: ['Rose Petals', 'Shea Butter', 'Glycerin', 'Vitamin E'],
        essentialOils: ['Rose Essential Oil', 'Lavender Oil'],
        skinTags: ['dry_skin', 'moisturizing', 'brightening'],
        skinType: ['dry', 'normal', 'sensitive'],
        ageGroup: ['adults', 'seniors'],
        gender: 'female',
        weight: 100,
        stock: 50,
        isFeatured: true,
        salesCount: 154,
        benefits: ['Deep moisturizing', 'Natural glow', 'Gentle cleansing', 'Anti-aging'],
        howToUse: 'Lather well with water, apply on wet skin, massage gently for 30 seconds, rinse thoroughly.',
        shelfLife: '24 months from manufacture date',
      },
      {
        name: 'Neem & Charcoal Detox Bar',
        description: 'Deep cleansing power of activated charcoal combined with neem extract to fight acne and purify pores for clear, healthy skin.',
        shortDescription: 'Powerful detox soap for acne-prone skin',
        price: 249,
        category: 'medicated',
        images: [{ url: 'https://images.unsplash.com/photo-1607006344380-b6775a0824a7?w=500', alt: 'Neem Charcoal Soap' }],
        ingredients: ['Activated Charcoal', 'Neem Extract', 'Tea Tree Oil', 'Coconut Oil'],
        essentialOils: ['Tea Tree Oil'],
        skinTags: ['acne', 'oily_skin'],
        skinType: ['oily', 'combination'],
        ageGroup: ['teens', 'adults'],
        gender: 'unisex',
        weight: 100,
        stock: 75,
        isFeatured: true,
        salesCount: 120,
        benefits: ['Fights acne', 'Unclogs pores', 'Controls oil', 'Antibacterial'],
        howToUse: 'Use twice daily. Lather and leave on skin for 1-2 minutes before rinsing for best results.',
        shelfLife: '18 months',
      },
      {
        name: 'Goat Milk Honey Soap',
        description: 'The gentle nourishment of goat milk combined with natural honey creates a supremely moisturizing soap perfect for sensitive and dry skin.',
        shortDescription: 'Ultra-gentle soap for sensitive & dry skin',
        price: 329,
        discountPrice: 279,
        category: 'herbal',
        images: [{ url: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=500', alt: 'Goat Milk Soap' }],
        ingredients: ['Goat Milk', 'Raw Honey', 'Oat Flour', 'Vitamin E'],
        essentialOils: ['Lavender Essential Oil'],
        skinTags: ['sensitive', 'dry_skin', 'moisturizing'],
        skinType: ['sensitive', 'dry', 'normal'],
        ageGroup: ['kids', 'adults', 'seniors'],
        gender: 'unisex',
        weight: 110,
        stock: 40,
        isFeatured: true,
        salesCount: 95,
        benefits: ['Ultra gentle', 'Deep nourishment', 'Soothes irritation', 'Soft skin'],
        shelfLife: '18 months',
      },
      {
        name: 'Turmeric Glow Soap',
        description: 'Ancient Ayurvedic wisdom in every bar. Pure turmeric and sandalwood work together to brighten skin tone and reduce dark spots naturally.',
        shortDescription: 'Brightening Ayurvedic turmeric soap',
        price: 199,
        category: 'herbal',
        images: [{ url: 'https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?w=500', alt: 'Turmeric Soap' }],
        ingredients: ['Turmeric', 'Sandalwood', 'Chickpea Flour', 'Coconut Oil'],
        essentialOils: ['Sandalwood Oil'],
        skinTags: ['brightening', 'dark_spots', 'oily_skin'],
        skinType: ['normal', 'oily', 'combination'],
        ageGroup: ['adults'],
        gender: 'female',
        weight: 100,
        stock: 60,
        isFeatured: false,
        salesCount: 30,
        benefits: ['Brightens skin', 'Fades dark spots', 'Even skin tone', 'Natural glow'],
        shelfLife: '12 months',
      },
      {
        name: 'Lavender Dream Soap',
        description: 'Drift into relaxation with our soothing lavender soap. Perfect for your bedtime skincare ritual, it calms the senses and deeply moisturizes.',
        shortDescription: 'Calming lavender soap for bedtime ritual',
        price: 279,
        category: 'handmade',
        images: [{ url: 'https://images.unsplash.com/photo-1571781926291-c477ebfd024b?w=500', alt: 'Lavender Soap' }],
        ingredients: ['Lavender Petals', 'Shea Butter', 'Olive Oil', 'Cocoa Butter'],
        essentialOils: ['Lavender Essential Oil'],
        skinTags: ['sensitive', 'moisturizing', 'dry_skin'],
        skinType: ['dry', 'sensitive', 'normal', 'all'],
        ageGroup: ['adults', 'seniors'],
        gender: 'unisex',
        weight: 100,
        stock: 45,
        isFeatured: true,
        salesCount: 110,
        benefits: ['Stress relieving', 'Deep moisturizing', 'Calming', 'Gentle cleansing'],
        shelfLife: '24 months',
      },
      {
        name: 'Coffee Scrub Energizer',
        description: 'Wake up your skin with the invigorating power of coffee grounds and coconut oil. Exfoliates dead skin cells while boosting circulation.',
        shortDescription: 'Energizing coffee exfoliant soap bar',
        price: 229,
        category: 'organic',
        images: [{ url: 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=500', alt: 'Coffee Soap' }],
        ingredients: ['Coffee Grounds', 'Coconut Oil', 'Cocoa Butter', 'Vanilla Extract'],
        essentialOils: ['Peppermint Oil'],
        skinTags: ['exfoliating', 'oily_skin', 'normal'],
        skinType: ['normal', 'oily', 'combination'],
        ageGroup: ['teens', 'adults'],
        gender: 'unisex',
        weight: 120,
        stock: 55,
        isFeatured: false,
        benefits: ['Exfoliation', 'Improves circulation', 'Reduces cellulite', 'Energizing'],
        shelfLife: '12 months',
      },
      {
        name: 'Baby Soft Gentle Soap',
        description: 'Specially formulated for the delicate skin of babies and toddlers. Free from harsh chemicals, with only the purest natural ingredients.',
        shortDescription: 'Ultra-gentle, chemical-free soap for babies',
        price: 249,
        category: 'kids',
        images: [{ url: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=500', alt: 'Baby Soap' }],
        ingredients: ['Goat Milk', 'Chamomile Extract', 'Aloe Vera', 'Calendula'],
        essentialOils: ['Lavender Essential Oil'],
        skinTags: ['sensitive', 'moisturizing'],
        skinType: ['sensitive', 'normal', 'all'],
        ageGroup: ['kids'],
        gender: 'unisex',
        weight: 80,
        stock: 35,
        isFeatured: false,
        benefits: ['Tear-free formula', 'Hypoallergenic', 'Gentle cleansing', 'Pediatrician tested'],
        shelfLife: '18 months',
      },
      {
        name: 'Aloe Vera Fresh Mint Soap',
        description: 'The cooling duo of aloe vera and mint creates a refreshingly clean sensation. Ideal for summers and oily skin types.',
        shortDescription: 'Refreshing aloe & mint soap for summer',
        price: 189,
        category: 'organic',
        images: [{ url: 'https://images.unsplash.com/photo-1556229010-6c3f2c9ca5f8?w=500', alt: 'Aloe Vera Soap' }],
        ingredients: ['Aloe Vera Gel', 'Peppermint Leaves', 'Cucumber Extract', 'Glycerin'],
        essentialOils: ['Peppermint Oil', 'Tea Tree Oil'],
        skinTags: ['oily_skin', 'acne', 'normal'],
        skinType: ['oily', 'combination', 'normal'],
        ageGroup: ['teens', 'adults'],
        gender: 'unisex',
        weight: 100,
        stock: 70,
        isFeatured: false,
        benefits: ['Oil control', 'Cooling sensation', 'Pore tightening', 'Refreshing'],
        shelfLife: '12 months',
      },
    ];

   for (const product of products) {
   await Product.create(product);
}
// Create mock orders for dashboard visualization
    console.log('Generating mock orders...');
    const user = await User.findOne({ email: 'priya@example.com' });
    const statuses = ['pending', 'processing', 'shipped', 'delivered'];
    const mockOrders = [];
    const today = new Date();
    
    for (let i = 0; i < 40; i++) {
      // Random date within last 30 days
      const daysAgo = Math.floor(Math.random() * 30);
      const orderDate = new Date();
      orderDate.setDate(today.getDate() - daysAgo);
      
      const numItems = Math.floor(Math.random() * 3) + 1;
      const orderItems = [];
      let orderTotal = 0;
      
      for (let j = 0; j < numItems; j++) {
        const randomProduct = products[Math.floor(Math.random() * products.length)];
        const quantity = Math.floor(Math.random() * 2) + 1;
        const price = randomProduct.discountPrice || randomProduct.price;
        orderTotal += price * quantity;
        
        orderItems.push({
          product: null,
          name: randomProduct.name,
          quantity,
          price,
          image: randomProduct.images[0].url
        });
      }
      
      const isPaid = Math.random() > 0.2;
      const orderStatus = isPaid ? statuses[Math.floor(Math.random() * statuses.length)] : 'pending';
      const shippingPrice = 50;
      
      mockOrders.push({
        user: user._id,
        orderNumber: 'ORD' + Math.floor(100000 + Math.random() * 900000) + i,
        items: orderItems,
        shippingAddress: {
          fullName: user.name,
          street: '123 Fake St',
          city: 'Mumbai',
          state: 'MH',
          pincode: '400001',
          phone: user.phone
        },
        paymentMethod: isPaid ? 'razorpay' : 'cod',
        itemsPrice: orderTotal,
        shippingPrice,
        totalPrice: orderTotal + shippingPrice,
        isPaid,
        paidAt: isPaid ? orderDate : undefined,
        status: orderStatus,
        createdAt: orderDate
      });
    }
    
    // We need objectIds for products so let's fetch them
    const dbProducts = await Product.find();
    for (let o of mockOrders) {
      for (let item of o.items) {
        const dbProduct = dbProducts.find(p => p.name === item.name);
        item.product = dbProduct._id;
      }
    }
    
    await Order.insertMany(mockOrders);
    console.log('✅ Mock Orders created');


    const bases = await SoapBase.insertMany([
      { name: 'Shea Butter', key: 'shea_butter', description: 'Ultra-moisturizing white base.', price: 150, color: '#fdfbf7', isActive: true, benefits: 'Moisturizing, Smoothing' },
      { name: 'Goat Milk', key: 'goat_milk', description: 'Gentle, creamy and nourishing.', price: 180, color: '#fff9e6', isActive: true, benefits: 'Gentle, Nourishing' },
      { name: 'Aloe Vera', key: 'aloe_vera', description: 'Clear, cooling and refreshing.', price: 160, color: '#e6fae8', isActive: true, benefits: 'Soothing, Cooling' },
      { name: 'Clear Glycerin', key: 'glycerin', description: 'High lather, cleansing clear base.', price: 120, color: '#f5f5f5', isActive: true, benefits: 'Clarifying, Lathering' },
    ]);
    console.log('✅ Soap Bases created');

    const shapes = await SoapShape.insertMany([
      { name: 'Classic Oval', key: 'classic_oval', icon: '🥚', priceAdd: 0, sortOrder: 1, isActive: true },
      { name: 'Perfect Square', key: 'perfect_square', icon: '⬛', priceAdd: 0, sortOrder: 2, isActive: true },
      { name: 'Heart', key: 'heart', icon: '🤍', priceAdd: 20, sortOrder: 3, isActive: true },
      { name: 'Flower', key: 'flower', icon: '🌸', priceAdd: 30, sortOrder: 4, isActive: true },
    ]);
    console.log('✅ Soap Shapes created');

    const colors = await SoapColor.insertMany([
      { name: 'Natural White', key: 'natural_white', hex: '#FFFFFF', priceAdd: 0, sortOrder: 1, isActive: true },
      { name: 'Lavender Purple', key: 'lavender_purple', hex: '#E6E6FA', priceAdd: 10, sortOrder: 2, isActive: true },
      { name: 'Rose Pink', key: 'rose_pink', hex: '#FFB6C1', priceAdd: 10, sortOrder: 3, isActive: true },
      { name: 'Mint Green', key: 'mint_green', hex: '#98FF98', priceAdd: 10, sortOrder: 4, isActive: true },
      { name: 'Turmeric Yellow', key: 'turmeric_yellow', hex: '#FFD700', priceAdd: 15, sortOrder: 5, isActive: true },
      { name: 'Charcoal Black', key: 'charcoal_black', hex: '#333333', priceAdd: 20, sortOrder: 6, isActive: true },
    ]);
    console.log('✅ Soap Colors created');

    console.log('\n🎉 Database seeded successfully!');
    console.log('═══════════════════════════════');
    console.log('Admin: admin@khushienterprise.com / admin123');
    console.log('User:  priya@example.com / user123');
    console.log('═══════════════════════════════');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seeder error:', error);
    process.exit(1);
  }
};

seedData();

// NOTE: The seeder above only seeds Users, Products, Ingredients.
// Run seedBuilderOptions() separately or call it from seedData().
