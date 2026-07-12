const PRODUCTS_DATA = [
  {
    id: "p1",
    title: "Gulbahar Embroidered Silk Lawn",
    category: "Lawn Collection",
    subcategories: ["New Arrivals", "Best Sellers"],
    price: 6850,
    discount: 15,
    rating: 4.9,
    reviewsCount: 32,
    stock: 14,
    fabric: "100% Pure Pima Lawn & Silk Dupatta",
    desc: "An exquisite creation blending premium Egyptian Pima lawn with a luxurious pure silk dupatta. Features intricate Kashmiri floral embroidery along the neckline and sleeves, accompanied by embroidered organza borders for a truly majestic aesthetic.",
    sizes: ["S", "M", "L", "XL"],
    colors: [
      { name: "Forest Green", hex: "#1b4332" },
      { name: "Creamy Beige", hex: "#f4f1de" },
      { name: "Soft Peach", hex: "#fbc4b6" }
    ],
    images: [
      "images/product_p1_model.jpg",
      "images/product_p1_model.jpg",
      "images/product_p1_model.jpg",
      "images/product_p1_model.jpg"
    ],
    tryOnImage: "images/product_p1_model.jpg",
    details: {
      "Fabric Composition": "Lawn Shirt, Pure Silk Dupatta, Cambric Cotton Trousers",
      "Care Instructions": "Dry clean recommended. Iron at moderate temperature. Do not dry in direct sunlight.",
      "Package Content": "1 x Embroidered Shirt (3m), 1 x Silk Dupatta (2.5m), 1 x Dyed Trousers (2.5m)"
    },
    reviews: [
      {
        id: "r1",
        userName: "Ayesha Khan",
        rating: 5,
        date: "2026-06-15",
        verified: true,
        content: "Absolutely stunning! The lawn fabric is so soft and cool for the summer, and the embroidery detail is flawless. Highly recommend Mehtab Garments!",
        likes: 12,
        replies: [
          {
            author: "Mehtab Support",
            content: "Thank you, Ayesha! We are thrilled to hear you loved the quality. Enjoy your outfit!"
          }
        ]
      },
      {
        id: "r2",
        userName: "Zaynab Malik",
        rating: 4,
        date: "2026-06-20",
        verified: true,
        content: "Very beautiful dress. The silk dupatta is incredibly soft. Deducted one star because shipping took 4 days instead of 3, but the dress is worth it.",
        likes: 5,
        replies: []
      }
    ]
  },
  {
    id: "p2",
    title: "Zeenat Velvet Shawl & Karandi Suite",
    category: "Winter Collection",
    subcategories: ["Formal Wear", "Embroidered Suits"],
    price: 14500,
    discount: null,
    rating: 4.8,
    reviewsCount: 18,
    stock: 5,
    fabric: "Premium Karandi Cotton & Silk Velvet Shawl",
    desc: "Welcome winter in royal fashion. This Karandi suit features deep maroon hues adorned with heavy tilla gold embroidery. Accompanied by a plush silk velvet shawl with detailed scalloped borders that radiate elegance and warmth.",
    sizes: ["S", "M", "L"],
    colors: [
      { name: "Deep Maroon", hex: "#5c0612" },
      { name: "Rich Olive", hex: "#3f5e30" }
    ],
    images: [
      "images/product_p2_model.jpg",
      "images/product_p2_model.jpg",
      "images/product_p2_model.jpg",
      "images/product_p2_model.jpg"
    ],
    tryOnImage: "images/product_p2_model.jpg",
    details: {
      "Fabric Composition": "Embroidered Karandi Shirt, Silk Velvet Shawl, Dyed Karandi Trousers",
      "Care Instructions": "Dry clean only. Store in a garment bag away from damp spaces.",
      "Package Content": "1 x Embroidered Karandi Shirt (3.2m), 1 x Velvet Shawl (2.5m), 1 x Trousers (2.5m)"
    },
    reviews: [
      {
        id: "r3",
        userName: "Maryam N.",
        rating: 5,
        date: "2026-05-10",
        verified: true,
        content: "The velvet shawl is a masterpiece! It feels extremely premium and heavy. Perfect for winter weddings.",
        likes: 8,
        replies: []
      }
    ]
  },
  {
    id: "p3",
    title: "Shehnai Luxury Bridal Trousseau",
    category: "Party Wear",
    subcategories: ["Formal Wear", "Best Sellers"],
    price: 24500,
    discount: 10,
    rating: 5.0,
    reviewsCount: 14,
    stock: 3,
    fabric: "Pure Raw Silk & Embroidered Organza Net",
    desc: "A breathtaking bridal wear designed for special occasions. Tailored from premium 80gm Raw Silk with intensive hand-crafted Zardozi, pearls, and crystals embroidery. Paired with a gossamer organza net dupatta that features gold dust prints.",
    sizes: ["S", "M", "L", "XL"],
    colors: [
      { name: "Antique Gold", hex: "#c5a059" },
      { name: "Rose Peach", hex: "#f0b4a4" }
    ],
    images: [
      "images/product_p3_model.jpg",
      "images/product_p3_model.jpg",
      "images/product_p3_model.jpg",
      "images/product_p3_model.jpg"
    ],
    tryOnImage: "images/product_p3_model.jpg",
    details: {
      "Fabric Composition": "Raw Silk Shirt, Organza Dupatta with Gold Dust, Raw Silk Trouser",
      "Care Instructions": "Strictly dry clean. Handled with care due to heavy hand embellishments.",
      "Package Content": "1 x Embellished Raw Silk Shirt, 1 x Finished Organza Dupatta, 1 x Trouser"
    },
    reviews: [
      {
        id: "r4",
        userName: "Sana Tariq",
        rating: 5,
        date: "2026-06-02",
        verified: true,
        content: "The handwork is absolutely beautiful! I wore this to my brother's wedding and received dozens of compliments. The fit was perfect.",
        likes: 21,
        replies: [
          {
            author: "Mehtab Support",
            content: "We are honored to be a part of your celebrations, Sana! Thank you for sharing your experience."
          }
        ]
      }
    ]
  },
  {
    id: "p4",
    title: "Mehrunisa Block Print Pret",
    category: "Pret Collection",
    subcategories: ["Casual Wear", "New Arrivals"],
    price: 4950,
    discount: null,
    rating: 4.7,
    reviewsCount: 22,
    stock: 25,
    fabric: "Premium Khadi Cotton",
    desc: "Effortlessly elegant everyday wear. This ready-to-wear digital and hand block printed Khadi cotton shirt is inspired by ancient Indus Valley pottery patterns. Clean, minimalist tailoring with button details makes it perfect for university or office wear.",
    sizes: ["XS", "S", "M", "L", "XL"],
    colors: [
      { name: "Indigo Blue", hex: "#2b4b7c" },
      { name: "Terracotta Brown", hex: "#9a4f3b" }
    ],
    images: [
      "images/product_p4_model.jpg",
      "images/product_p4_model.jpg",
      "images/product_p4_model.jpg",
      "images/product_p4_model.jpg"
    ],
    tryOnImage: "images/product_p4_model.jpg",
    details: {
      "Fabric Composition": "100% Khadi Cotton Shirt (Stitched)",
      "Care Instructions": "Hand wash separately in cold water. Color bleeding may occur on first wash.",
      "Package Content": "1 x Stitched Shirt / Kurta"
    },
    reviews: [
      {
        id: "r5",
        userName: "Hina J.",
        rating: 4,
        date: "2026-06-18",
        verified: true,
        content: "Very comfortable cotton. Stitched details are neat and standard size M fits nicely.",
        likes: 3,
        replies: []
      }
    ]
  },
  {
    id: "p5",
    title: "Nur Jahan Embroidered Organza Formal",
    category: "Formal Wear",
    subcategories: ["Embroidered Suits", "Best Sellers"],
    price: 18900,
    discount: 20,
    rating: 4.8,
    reviewsCount: 9,
    stock: 6,
    fabric: "Embroidered Organza & Silk Slip",
    desc: "A sheer display of elegance. Features a premium organza shirt completely embroidered with delicate metallic tilla thread and sequins. Includes a dyed matching raw silk inner slip and pants, along with an organza jacquard dupatta.",
    sizes: ["S", "M", "L"],
    colors: [
      { name: "Sage Olive", hex: "#8c9b7e" },
      { name: "Pastel Ivory", hex: "#fdfbf7" }
    ],
    images: [
      "images/product_p5_model.jpg",
      "images/product_p5_model.jpg",
      "images/product_p5_model.jpg",
      "images/product_p5_model.jpg"
    ],
    tryOnImage: "images/product_p5_model.jpg",
    details: {
      "Fabric Composition": "Organza Shirt, Raw Silk Trouser, Silk Slip, Jacquard Dupatta",
      "Care Instructions": "Dry clean only. Iron inside out with a low temperature press.",
      "Package Content": "1 x Embroidered Shirt, 1 x Trouser, 1 x Silk Slip, 1 x Jacquard Dupatta"
    },
    reviews: []
  },
  {
    id: "p6",
    title: "Darya Linen Casual Daily",
    category: "Casual Wear",
    subcategories: ["Summer Collection", "Sale"],
    price: 3850,
    discount: 25,
    rating: 4.6,
    reviewsCount: 15,
    stock: 30,
    fabric: "Breathable Slub Linen",
    desc: "Stay cool and comfortable in Mehtab's Slub Linen casual line. Solid colors with contrast piping details along the collar and pockets. Highly breathable and perfect for the scorching summer months.",
    sizes: ["S", "M", "L", "XL"],
    colors: [
      { name: "Soft Charcoal", hex: "#4a4a4a" },
      { name: "Warm Mustard", hex: "#e5b842" },
      { name: "Peach Coral", hex: "#e9967a" }
    ],
    images: [
      "images/product_p6_model.jpg",
      "images/product_p6_model.jpg",
      "images/product_p6_model.jpg",
      "images/product_p6_model.jpg"
    ],
    tryOnImage: "images/product_p6_model.jpg",
    details: {
      "Fabric Composition": "Slub Linen Stitched Co-Ord Set (Shirt & Trousers)",
      "Care Instructions": "Machine washable. Avoid bleach. Tumble dry on low.",
      "Package Content": "1 x Stitched Shirt, 1 x Stitched Trouser"
    },
    reviews: []
  }
];

const CATEGORIES_DATA = [
  { name: "Lawn Collection", count: 24, image: "images/cat_lawn.jpg", desc: "Pure breathable fabrics with premium embroidery for summer." },
  { name: "Summer Collection", count: 48, image: "images/cat_summer.jpg", desc: "Vibrant designs and lightweight cottons for the warm season." },
  { name: "Winter Collection", count: 32, image: "images/cat_winter.jpg", desc: "Warm Karandi, linen, and rich velvet suites for cozy styling." },
  { name: "Party Wear", count: 16, image: "images/cat_party.jpg", desc: "Hand-embellished luxury silk, chiffon, and organza formal dresses." },
  { name: "Casual Wear", count: 50, image: "images/cat_casual.jpg", desc: "Minimalist everyday shirts and co-ord sets." },
  { name: "Formal Wear", count: 18, image: "images/cat_formal.jpg", desc: "Exquisite couture and heavy embroidered bridal trousseaus." },
  { name: "Embroidered Suits", count: 40, image: "images/cat_embroidered.jpg", desc: "Dazzling tilla, zardozi and thread embroidery panels." },
  { name: "Pret Collection", count: 35, image: "images/cat_pret.jpg", desc: "Stitched ready-to-wear kurtas and coordinates." }
];

const SIZE_CHART = {
  "S": { chest: "36 inches", shoulder: "14 inches", waist: "32 inches", hips: "38 inches", length: "40 inches" },
  "M": { chest: "40 inches", shoulder: "15 inches", waist: "36 inches", hips: "42 inches", length: "42 inches" },
  "L": { chest: "44 inches", shoulder: "16 inches", waist: "40 inches", hips: "46 inches", length: "44 inches" },
  "XL": { chest: "48 inches", shoulder: "17.5 inches", waist: "44 inches", hips: "50 inches", length: "45 inches" }
};
