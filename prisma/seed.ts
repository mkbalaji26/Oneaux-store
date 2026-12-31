import { PrismaClient } from "@prisma/client";
import crypto from "crypto";

const prisma = new PrismaClient();

function hashSeedPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

interface SeedVariant {
  sku: string;
  title: string;
  priceCents: number;
  compareAtCents?: number | null;
  stock: number;
  size?: string | null;
  color?: string | null;
  colorHex?: string | null;
  material?: string | null;
  imageUrl?: string | null;
}

interface SeedProduct {
  slug: string;
  name: string;
  subtitle: string;
  description: string;
  category: string;
  imageUrl: string;
  gallery: string[];
  tags: string[];
  featured: boolean;
  variants: SeedVariant[];
}

const SAMPLE_PRODUCTS: SeedProduct[] = [
  {
    slug: "meridian-desk-lamp",
    name: "Meridian Desk Lamp",
    subtitle: "Adjustable architectural task light",
    description:
      "Precision-machined arm lamp designed for glare-free workspace illumination. Features touch dimming from warm amber (2700K) to crisp daylight (5000K) with weighted base stability and braided cable routing.",
    category: "Lighting",
    imageUrl: "/images/products/meridian-lamp.svg",
    gallery: [
      "/images/products/meridian-lamp.svg",
      "/images/products/meridian-lamp-detail.svg",
    ],
    tags: ["workspace", "led", "bestseller"],
    featured: true,
    variants: [
      {
        sku: "ONX-LMP-BLK-ALU-STD",
        title: "Matte Black / Standard / Aluminum",
        priceCents: 12900,
        compareAtCents: 15900,
        stock: 18,
        color: "Matte Black",
        colorHex: "#1C1F24",
        size: "Standard",
        material: "Aluminum",
      },
      {
        sku: "ONX-LMP-SLV-ALU-STD",
        title: "Brushed Silver / Standard / Aluminum",
        priceCents: 12900,
        stock: 12,
        color: "Brushed Silver",
        colorHex: "#B8BEC8",
        size: "Standard",
        material: "Aluminum",
      },
      {
        sku: "ONX-LMP-BLK-BRS-PRO",
        title: "Matte Black / Tall / Brass Accent",
        priceCents: 16900,
        stock: 4,
        color: "Matte Black",
        colorHex: "#1C1F24",
        size: "Tall",
        material: "Brass",
      },
      {
        sku: "ONX-LMP-SND-ALU-STD",
        title: "Warm Sand / Standard / Aluminum",
        priceCents: 13400,
        stock: 0,
        color: "Warm Sand",
        colorHex: "#D8CEBE",
        size: "Standard",
        material: "Aluminum",
      },
    ],
  },
  {
    slug: "arc-carry-backpack",
    name: "Arc Carry Backpack",
    subtitle: "Weather-resistant modular commuter pack",
    description:
      "Built for daily commutes and weekend carry-on travel. Includes a suspended 16-inch laptop sleeve, quick-access passport pocket, water-resistant YKK AquaGuard zippers, and breathable molded back paneling.",
    category: "Bags",
    imageUrl: "/images/products/arc-backpack.svg",
    gallery: [
      "/images/products/arc-backpack.svg",
      "/images/products/arc-backpack-alt.svg",
    ],
    tags: ["travel", "commute", "waterproof"],
    featured: true,
    variants: [
      {
        sku: "ONX-BAG-OBS-20L-NYL",
        title: "Obsidian / 20L / Recycled Nylon",
        priceCents: 14500,
        stock: 24,
        color: "Obsidian",
        colorHex: "#181B20",
        size: "20L",
        material: "Recycled Nylon",
      },
      {
        sku: "ONX-BAG-OBS-28L-NYL",
        title: "Obsidian / 28L / Recycled Nylon",
        priceCents: 17500,
        compareAtCents: 19500,
        stock: 9,
        color: "Obsidian",
        colorHex: "#181B20",
        size: "28L",
        material: "Recycled Nylon",
      },
      {
        sku: "ONX-BAG-SLT-20L-CNV",
        title: "Slate Blue / 20L / Waxed Canvas",
        priceCents: 16200,
        stock: 3,
        color: "Slate Blue",
        colorHex: "#465D7A",
        size: "20L",
        material: "Waxed Canvas",
      },
      {
        sku: "ONX-BAG-OLI-28L-CNV",
        title: "Olive / 28L / Waxed Canvas",
        priceCents: 18900,
        stock: 7,
        color: "Olive",
        colorHex: "#5B6448",
        size: "28L",
        material: "Waxed Canvas",
      },
    ],
  },
  {
    slug: "forma-ceramic-tumbler",
    name: "Forma Ceramic Tumbler",
    subtitle: "Double-wall insulated travel vessel",
    description:
      "A clean, tactile drinking vessel pairing a matte stoneware outer shell with a vacuum-insulated stainless steel core. Keeps pour-over hot for 6 hours and cold brew chilled for 12 without metallic aftertaste.",
    category: "Drinkware",
    imageUrl: "/images/products/forma-tumbler.svg",
    gallery: ["/images/products/forma-tumbler.svg"],
    tags: ["coffee", "everyday", "insulated"],
    featured: true,
    variants: [
      {
        sku: "ONX-TMB-CHK-12-CER",
        title: "Chalk White / 12oz / Ceramic-Coated",
        priceCents: 3800,
        stock: 42,
        color: "Chalk White",
        colorHex: "#EDEBE6",
        size: "12oz",
        material: "Ceramic-Coated",
      },
      {
        sku: "ONX-TMB-CHK-16-CER",
        title: "Chalk White / 16oz / Ceramic-Coated",
        priceCents: 4400,
        stock: 19,
        color: "Chalk White",
        colorHex: "#EDEBE6",
        size: "16oz",
        material: "Ceramic-Coated",
      },
      {
        sku: "ONX-TMB-TER-12-CER",
        title: "Terracotta / 12oz / Ceramic-Coated",
        priceCents: 3800,
        compareAtCents: 4500,
        stock: 5,
        color: "Terracotta",
        colorHex: "#B56045",
        size: "12oz",
        material: "Ceramic-Coated",
      },
      {
        sku: "ONX-TMB-GRP-16-STL",
        title: "Graphite / 16oz / Stainless Steel",
        priceCents: 4200,
        stock: 15,
        color: "Graphite",
        colorHex: "#3C4048",
        size: "16oz",
        material: "Stainless Steel",
      },
    ],
  },
  {
    slug: "kestrel-wool-hoodie",
    name: "Kestrel Merino Hoodie",
    subtitle: "Midweight temperature-regulating pullover",
    description:
      "Knitted from fine mulesing-free merino wool blended with subtle nylon for durability and shape retention. Naturally odor-resistant and tailored with articulated sleeves for effortless layering.",
    category: "Apparel",
    imageUrl: "/images/products/kestrel-hoodie.svg",
    gallery: ["/images/products/kestrel-hoodie.svg"],
    tags: ["apparel", "merino", "layering"],
    featured: true,
    variants: [
      {
        sku: "ONX-HDY-CHR-S-MER",
        title: "Charcoal / S / Merino Wool",
        priceCents: 11800,
        stock: 11,
        color: "Charcoal",
        colorHex: "#2F333B",
        size: "S",
        material: "Merino Wool",
      },
      {
        sku: "ONX-HDY-CHR-M-MER",
        title: "Charcoal / M / Merino Wool",
        priceCents: 11800,
        stock: 22,
        color: "Charcoal",
        colorHex: "#2F333B",
        size: "M",
        material: "Merino Wool",
      },
      {
        sku: "ONX-HDY-CHR-L-MER",
        title: "Charcoal / L / Merino Wool",
        priceCents: 11800,
        stock: 2,
        color: "Charcoal",
        colorHex: "#2F333B",
        size: "L",
        material: "Merino Wool",
      },
      {
        sku: "ONX-HDY-CHR-XL-MER",
        title: "Charcoal / XL / Merino Wool",
        priceCents: 12400,
        stock: 0,
        color: "Charcoal",
        colorHex: "#2F333B",
        size: "XL",
        material: "Merino Wool",
      },
      {
        sku: "ONX-HDY-STN-M-MER",
        title: "Stone / M / Merino Wool",
        priceCents: 11800,
        stock: 14,
        color: "Stone",
        colorHex: "#ACA89F",
        size: "M",
        material: "Merino Wool",
      },
      {
        sku: "ONX-HDY-STN-L-MER",
        title: "Stone / L / Merino Wool",
        priceCents: 11800,
        stock: 8,
        color: "Stone",
        colorHex: "#ACA89F",
        size: "L",
        material: "Merino Wool",
      },
    ],
  },
  {
    slug: "plinth-desk-tray",
    name: "Plinth Valet Organizer",
    subtitle: "Modular desktop catchall tray",
    description:
      "Keep keys, fountain pens, earbuds, and cards neatly aligned. CNC-milled from single-block timber or anodized aluminum with a micro-suede base pad to protect fine desk surfaces.",
    category: "Workspace",
    imageUrl: "/images/products/plinth-tray.svg",
    gallery: ["/images/products/plinth-tray.svg"],
    tags: ["desk", "organizer", "gift"],
    featured: false,
    variants: [
      {
        sku: "ONX-TRY-WLN-STD-WD",
        title: "Walnut / Standard / Solid Wood",
        priceCents: 5800,
        stock: 16,
        color: "Walnut",
        colorHex: "#5C4033",
        size: "Standard",
        material: "Solid Wood",
      },
      {
        sku: "ONX-TRY-OAK-STD-WD",
        title: "White Oak / Standard / Solid Wood",
        priceCents: 5600,
        stock: 9,
        color: "White Oak",
        colorHex: "#C9B08A",
        size: "Standard",
        material: "Solid Wood",
      },
      {
        sku: "ONX-TRY-BLK-LRG-ALU",
        title: "Matte Black / Large / Aluminum",
        priceCents: 7400,
        stock: 6,
        color: "Matte Black",
        colorHex: "#1C1F24",
        size: "Large",
        material: "Aluminum",
      },
    ],
  },
  {
    slug: "solstice-wireless-charger",
    name: "Solstice Mag Stand",
    subtitle: "Qi2 aluminum charging dock",
    description:
      "Weighted desktop magnetic charging stand supporting 15W fast wireless output. Weighted zinc-aluminum foot allows one-handed phone removal and holds devices vertically or horizontally.",
    category: "Tech",
    imageUrl: "/images/products/solstice-charger.svg",
    gallery: ["/images/products/solstice-charger.svg"],
    tags: ["tech", "charging", "desk"],
    featured: false,
    variants: [
      {
        sku: "ONX-CHG-SPC-STD-ALU",
        title: "Space Gray / Single / Aluminum",
        priceCents: 7900,
        stock: 20,
        color: "Space Gray",
        colorHex: "#4E545F",
        size: "Single",
        material: "Aluminum",
      },
      {
        sku: "ONX-CHG-SPC-DUO-ALU",
        title: "Space Gray / Duo / Aluminum",
        priceCents: 11900,
        compareAtCents: 13900,
        stock: 3,
        color: "Space Gray",
        colorHex: "#4E545F",
        size: "Duo",
        material: "Aluminum",
      },
      {
        sku: "ONX-CHG-SLV-STD-ALU",
        title: "Brushed Silver / Single / Aluminum",
        priceCents: 7900,
        stock: 13,
        color: "Brushed Silver",
        colorHex: "#B8BEC8",
        size: "Single",
        material: "Aluminum",
      },
    ],
  },
];

async function main() {
  console.log("Seeding Oneaux catalog database...");

  for (const item of SAMPLE_PRODUCTS) {
    const existing = await prisma.product.findUnique({
      where: { slug: item.slug },
    });

    if (existing) {
      console.log(`  • Skipping existing product: ${item.name}`);
      continue;
    }

    await prisma.product.create({
      data: {
        slug: item.slug,
        name: item.name,
        subtitle: item.subtitle,
        description: item.description,
        category: item.category,
        imageUrl: item.imageUrl,
        galleryJson: JSON.stringify(item.gallery),
        tagsJson: JSON.stringify(item.tags),
        featured: item.featured,
        active: true,
        variants: {
          create: item.variants.map((v) => ({
            sku: v.sku,
            title: v.title,
            priceCents: v.priceCents,
            compareAtCents: v.compareAtCents ?? null,
            stock: v.stock,
            size: v.size ?? null,
            color: v.color ?? null,
            colorHex: v.colorHex ?? null,
            material: v.material ?? null,
            imageUrl: v.imageUrl ?? null,
            active: true,
          })),
        },
      },
    });
    console.log(`  ✓ Created ${item.name} (${item.variants.length} variants)`);
  }

  // Seed demo user accounts for immediate login testing
  const demoUsers = [
    {
      name: "Alex Morgan",
      email: "demo@oneaux.example",
      password: "demo1234",
      role: "user",
    },
    {
      name: "Oneaux Admin",
      email: "admin@oneaux.example",
      password: "admin1234",
      role: "admin",
    },
  ];

  for (const u of demoUsers) {
    const exists = await prisma.user.findUnique({ where: { email: u.email } });
    if (!exists) {
      await prisma.user.create({
        data: {
          name: u.name,
          email: u.email,
          passwordHash: hashSeedPassword(u.password),
          role: u.role,
        },
      });
      console.log(`  ✓ Created demo ${u.role}: ${u.email}`);
    } else {
      console.log(`  • Skipping existing user: ${u.email}`);
    }
  }

  console.log("Seed complete.");
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
