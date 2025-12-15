import { db } from "./db";
import { foodCulture, festivals } from "@shared/schema";
import { randomUUID } from "crypto";

async function seedCultureData() {
  console.log("Seeding food culture and festivals data...");

  // Seed Food Culture
  const foods = [
    {
      id: randomUUID(),
      name: "Aloo Ke Gutke",
      nameHindi: "आलू के गुटके",
      category: "traditional",
      region: "Garhwal & Kumaon",
      description: "Spicy potato curry made with local spices. A staple dish in Uttarakhand homes.",
      ingredients: JSON.stringify(["Potatoes", "Mustard oil", "Cumin", "Coriander", "Red chili", "Turmeric"]),
      significance: "Traditional breakfast dish, represents simple mountain living",
      imageUrl: "/images/food-aloo-gutke.jpg",
      bestPlace: "Local dhabas in Almora, Nainital",
      source: "Uttarakhand Tourism",
      sourceUrl: "https://uttarakhandtourism.gov.in/food-culture",
    },
    {
      id: randomUUID(),
      name: "Kafuli",
      nameHindi: "काफुली",
      category: "traditional",
      region: "Kumaon",
      description: "Nutritious spinach curry made with fenugreek and local greens, cooked in iron kadhai.",
      ingredients: JSON.stringify(["Spinach", "Fenugreek", "Green onions", "Ginger", "Garlic", "Rice flour"]),
      significance: "Iron-rich traditional dish, promotes health in high altitudes",
      imageUrl: "/images/food-kafuli.jpg",
      bestPlace: "Homestays in Bageshwar, Pithoragarh",
      source: "Kumaon Food Culture",
      sourceUrl: "https://uttarakhandtourism.gov.in",
    },
    {
      id: randomUUID(),
      name: "Bal Mithai",
      nameHindi: "बाल मिठाई",
      category: "traditional",
      region: "Kumaon",
      description: "Brown chocolate-like fudge sweet coated with white sugar balls. Famous Kumaoni dessert.",
      ingredients: JSON.stringify(["Khoya", "Sugar", "Ghee", "Cardamom", "White sugar balls"]),
      significance: "Symbol of Kumaon hospitality, offered to guests",
      imageUrl: "/images/food-bal-mithai.jpg",
      bestPlace: "Almora Sweet Shops",
      source: "Traditional Kumaon Sweets",
      sourceUrl: "https://uttarakhandtourism.gov.in",
    },
    {
      id: randomUUID(),
      name: "Singodi",
      nameHindi: "सिंगोड़ी",
      category: "traditional",
      region: "Kumaon",
      description: "Sweet made with khoya wrapped in Malu leaves. Specialty of Uttarakhand hills.",
      ingredients: JSON.stringify(["Khoya", "Coconut", "Sugar", "Malu leaves"]),
      significance: "Eco-friendly packaging in natural leaves",
      imageUrl: "/images/food-singodi.jpg",
      bestPlace: "Nainital, Almora markets",
      source: "Kumaon Delicacies",
      sourceUrl: "https://uttarakhandtourism.gov.in",
    },
  ];

  // Seed Festivals  
  const festivalsList = [
    {
      id: randomUUID(),
      name: "Nanda Devi Raj Jat",
      nameHindi: "नंदा देवी राज जात",
      nameLocal: "नंदा देवी राज जात यात्रा",
      category: "religious",
      location: "Chamoli District",
      dateType: "lunar",
      monthOccurs: "August-September (every 12 years)",
      duration: "22 days",
      description: "Ancient pilgrimage to honor Goddess Nanda Devi, covering 280 km through Himalayan terrain.",
      significance: "UNESCO Intangible Cultural Heritage. Most important festival of Uttarakhand, celebrating harvest and mountain deity.",
      rituals: JSON.stringify(["Doli procession", "Traditional folk dances", "Sacred offerings", "Pilgrimage to Homkund Lake"]),
      attractions: JSON.stringify(["Cultural performances", "Traditional costumes", "Folk music", "Mountain trekking"]),
      imageUrl: "/images/festival-nanda-devi.jpg",
      source: "UNESCO Heritage",
      sourceUrl: "https://ich.unesco.org",
    },
    {
      id: randomUUID(),
      name: "Maha Shivaratri",
      nameHindi: "महाशिवरात्रि",
      nameLocal: "शिव की महारात्रि",
      category: "religious",
      location: "All Shiva temples (especially Kedarnath region)",
      dateType: "lunar",
      monthOccurs: "February-March",
      duration: "1 night",
      description: "Night of Lord Shiva, celebrated with night-long prayers and fasting.",
      significance: "Most important festival for Shiva devotees. Marks the day Shiva performed Tandava dance.",
      rituals: JSON.stringify(["All-night vigil", "Rudrabhishek", "Chanting Om Namah Shivaya", "Fasting"]),
      attractions: JSON.stringify(["Temple decorations", "Cultural programs", "Spiritual discourses", "Bel leaves offering"]),
      imageUrl: "/images/festival-shivaratri.jpg",
      source: "Hindu Calendar",
      sourceUrl: "https://uttarakhandtourism.gov.in",
    },
    {
      id: randomUUID(),
      name: "Harela Festival",
      nameHindi: "हरेला",
      nameLocal: "हरेला त्योहार",
      category: "harvest",
      location: "Entire Uttarakhand",
      dateType: "solar",
      monthOccurs: "July (Shravan month)",
      duration: "3 times a year",
      description: "Agricultural festival celebrating greenery and harvest. Seeds of barley, wheat sown 10 days before.",
      significance: "Celebrates nature and agriculture. Marks beginning of rainy season.",
      rituals: JSON.stringify(["Sowing seeds", "Worshipping sprouted grains", "Placing Dikara (harvest symbol)", "Family blessings"]),
      attractions: JSON.stringify(["Folk dances", "Traditional songs", "Green decorations", "Community feasts"]),
      imageUrl: "/images/festival-harela.jpg",
      source: "Uttarakhand Traditions",
      sourceUrl: "https://uttarakhandtourism.gov.in",
    },
  ];

  try {
    // Insert food culture
    for (const food of foods) {
      await db.insert(foodCulture as any).values(food);
    }
    console.log(`✅ Seeded ${foods.length} food items`);

    // Insert festivals
    for (const festival of festivalsList) {
      await db.insert(festivals as any).values(festival);
    }
    console.log(`✅ Seeded ${festivalsList.length} festivals`);

    console.log("Culture data seeding complete!");
  } catch (error) {
    console.error("Seeding error:", error);
  }

  process.exit(0);
}

seedCultureData();
