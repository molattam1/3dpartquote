export type BlogPost = {
  slug: string;
  title: string;
  description: string;
  date: string;
  category: string;
  readTime: number;
  content: BlogSection[];
};

export type BlogSection = {
  type: "h2" | "h3" | "p" | "ul" | "ol";
  text?: string;
  items?: string[];
};

const post1: BlogPost = {
  slug: "pla-vs-abs-vs-petg",
  title: "PLA vs ABS vs PETG: Complete 3D Printing Material Guide",
  description:
    "A practical comparison of PLA+, ABS, and PETG for FDM 3D printing. Learn which material is right for your application — from prototypes to end-use parts.",
  date: "2026-01-15",
  category: "Materials",
  readTime: 8,
  content: [
    {
      type: "p",
      text: "Choosing the right filament material is one of the most important decisions in FDM 3D printing. The material you choose directly impacts print quality, mechanical strength, heat resistance, and cost. In this guide, we break down the three most popular options: PLA+, ABS, and PETG.",
    },
    {
      type: "h2",
      text: "PLA+ — The Versatile Workhorse",
    },
    {
      type: "p",
      text: "PLA+ (polylactic acid, enhanced) is the most widely used 3D printing filament. It is derived from renewable resources like corn starch and is biodegradable. PLA+ improves on standard PLA with higher impact resistance and better layer bonding.",
    },
    {
      type: "h3",
      text: "Best uses for PLA+",
    },
    {
      type: "ul",
      items: [
        "Detailed prototypes and presentation models",
        "Architectural scale models",
        "Educational and exhibition parts",
        "Low-stress mechanical assemblies",
        "Consumer product mockups",
      ],
    },
    {
      type: "h3",
      text: "PLA+ Properties",
    },
    {
      type: "ul",
      items: [
        "Print temperature: 200–220°C",
        "Heat deflection: ~60°C (low)",
        "Tensile strength: ~60 MPa",
        "Shrinkage: Minimal — easy to print",
        "Surface finish: Excellent, smooth",
      ],
    },
    {
      type: "p",
      text: "The main limitation of PLA+ is its low heat resistance. Parts left in a hot car or exposed to direct sunlight can warp. For functional parts that experience heat or impact, consider PETG or ABS.",
    },
    {
      type: "h2",
      text: "ABS — The Industrial Standard",
    },
    {
      type: "p",
      text: "ABS (acrylonitrile butadiene styrene) is the material used in LEGO bricks and automotive dashboards. It offers superior heat resistance and impact toughness compared to PLA+. However, it is more challenging to print — it requires a heated enclosure to prevent warping.",
    },
    {
      type: "h3",
      text: "Best uses for ABS",
    },
    {
      type: "ul",
      items: [
        "Electronic enclosures and housings",
        "Automotive interior components",
        "Functional parts exposed to moderate heat (up to 100°C)",
        "Parts that need post-processing (sanding, painting, acetone smoothing)",
        "Impact-resistant brackets and fixtures",
      ],
    },
    {
      type: "h3",
      text: "ABS Properties",
    },
    {
      type: "ul",
      items: [
        "Print temperature: 230–250°C",
        "Heat deflection: ~98°C",
        "Tensile strength: ~40 MPa",
        "Shrinkage: High — requires enclosure",
        "Surface finish: Good, can be acetone-smoothed to near-injection-mold quality",
      ],
    },
    {
      type: "p",
      text: "At thecybernav, we print ABS in an enclosed environment to minimize warping and delamination. We recommend ABS for clients who need heat resistance or plan to apply post-processing finishes.",
    },
    {
      type: "h2",
      text: "PETG — The Professional Balance",
    },
    {
      type: "p",
      text: "PETG (polyethylene terephthalate glycol) sits between PLA+ and ABS in terms of properties. It combines the ease of printing of PLA+ with the toughness and chemical resistance of ABS. PETG is the go-to material for mechanical parts that need to last.",
    },
    {
      type: "h3",
      text: "Best uses for PETG",
    },
    {
      type: "ul",
      items: [
        "Mechanical parts and jigs",
        "Waterproof and food-safe containers",
        "Outdoor fixtures (UV-resistant grades)",
        "Medical device prototypes",
        "Parts exposed to chemicals or moisture",
      ],
    },
    {
      type: "h3",
      text: "PETG Properties",
    },
    {
      type: "ul",
      items: [
        "Print temperature: 230–245°C",
        "Heat deflection: ~80°C",
        "Tensile strength: ~50 MPa",
        "Shrinkage: Very low — warping-resistant",
        "Surface finish: Slightly glossy, slight stringing",
      ],
    },
    {
      type: "h2",
      text: "PETG-CF — When You Need Maximum Rigidity",
    },
    {
      type: "p",
      text: "PETG-CF (carbon fiber-reinforced PETG) is our premium material for industrial applications. The chopped carbon fiber reinforcement dramatically increases stiffness and reduces weight compared to standard PETG. It also offers a sleek, professional matte-black aesthetic.",
    },
    {
      type: "ul",
      items: [
        "Stiffness: 2–3× higher than standard PETG",
        "Weight: ~15% lighter than solid PETG",
        "Zero warping even on large prints",
        "High-end industrial matte finish",
        "Ideal for: drone frames, robotics, structural brackets",
      ],
    },
    {
      type: "h2",
      text: "Quick Comparison Table",
    },
    {
      type: "ul",
      items: [
        "PLA+: Easy to print, great finish, low heat resistance — best for prototypes",
        "ABS: Hard to print, high heat resistance, post-process friendly — best for functional parts",
        "PETG: Easy to print, good strength, chemical resistant — best for mechanical parts",
        "PETG-CF: Maximum stiffness, professional look, industrial-grade — best for load-bearing applications",
      ],
    },
    {
      type: "h2",
      text: "Which Material Should You Choose?",
    },
    {
      type: "p",
      text: "If you are building a prototype or presentation model: use PLA+. If your part needs heat resistance above 60°C or post-processing: use ABS. If your part is mechanical and must survive daily use: use PETG. If stiffness and weight ratio are critical: use PETG-CF.",
    },
    {
      type: "p",
      text: "Not sure which material is right for your application? Use our instant quote tool and our engineering team will help you select the optimal material for your specific requirements — at no extra cost.",
    },
  ],
};

const post2: BlogPost = {
  slug: "how-to-get-instant-3d-printing-quote-egypt",
  title: "How to Get an Instant 3D Printing Quote in Egypt",
  description:
    "A step-by-step guide to getting an instant 3D printing price online in Egypt. Upload your STL, choose your settings, and receive a fixed price in seconds — no emails required.",
  date: "2026-01-28",
  category: "Guide",
  readTime: 5,
  content: [
    {
      type: "p",
      text: "Getting a 3D printing quote in Egypt used to mean sending emails, waiting days for responses, and often receiving vague or inconsistent pricing. thecybernav built a fully automated quoting system that eliminates all of that. Here is exactly how it works.",
    },
    {
      type: "h2",
      text: "Step 1: Prepare Your 3D Model File",
    },
    {
      type: "p",
      text: "Our quote engine accepts STL files. STL (stereolithography) is the standard format exported by virtually every CAD tool — SolidWorks, Fusion 360, CATIA, FreeCAD, and TinkerCAD all export STL. For assemblies or more complex parts, we also accept OBJ, 3MF, and STEP files.",
    },
    {
      type: "h3",
      text: "Tips for a clean STL export:",
    },
    {
      type: "ul",
      items: [
        "Export at medium or high resolution (chord tolerance ≤ 0.1mm)",
        "Make sure the model is watertight (no open surfaces or holes)",
        "Scale correctly before exporting — our system reads millimeters",
        "Separate multi-body assemblies into individual parts if needed",
      ],
    },
    {
      type: "h2",
      text: "Step 2: Upload to the Quote Engine",
    },
    {
      type: "p",
      text: "Go to thecybernav.com/quote and drag your STL file onto the upload zone, or click to browse. Our backend immediately sends the file to our analysis engine, which calculates volume, surface area, bounding box, and printability within seconds.",
    },
    {
      type: "p",
      text: "No account is required for your first quote. If you want to save your quote, add it to a cart, or access your history, you can register for free — it takes under one minute.",
    },
    {
      type: "h2",
      text: "Step 3: Configure Your Print Settings",
    },
    {
      type: "p",
      text: "Once the analysis completes, you will see a panel on the right side of the screen. Here you configure:",
    },
    {
      type: "ul",
      items: [
        "Material: PLA+, ABS, PETG, or PETG-CF",
        "Infill density: 15% (light), 25% (standard), 50% (structural), or 75–100% (maximum strength)",
        "Layer height: 0.1mm (fine detail), 0.2mm (standard), or 0.3mm (fast/draft)",
        "Support structures: on or off",
        "Color: choose from our available colors per material",
      ],
    },
    {
      type: "p",
      text: "Each change you make instantly recalculates the price. The price you see is the final price — no hidden fees, no surprises at checkout.",
    },
    {
      type: "h2",
      text: "Step 4: Review Your Instant Price",
    },
    {
      type: "p",
      text: "The quote panel shows your total project cost in EGP, broken down by material cost, support material, labor, and machine setup. It also shows the estimated production time.",
    },
    {
      type: "p",
      text: "Our pricing includes: industrial-grade FDM printing, professional quality inspection, impact-resistant packaging, and basic post-processing. Delivery is arranged separately during checkout.",
    },
    {
      type: "h2",
      text: "Step 5: Order or Save Your Quote",
    },
    {
      type: "p",
      text: "If you are happy with the price, click 'Proceed to Order' to add the item to your cart. From there, you can add multiple items, adjust quantities, and proceed to checkout.",
    },
    {
      type: "p",
      text: "Checkout asks for your delivery address, contact information, and preferred payment method. We accept Cash on Delivery, Vodafone Cash, and InstaPay.",
    },
    {
      type: "h2",
      text: "Payment and Delivery",
    },
    {
      type: "p",
      text: "Most orders enter production within a few hours of confirmation. Standard delivery across Egypt is handled via Wassalha. For urgent orders, we offer direct express shipping coordinated via WhatsApp.",
    },
    {
      type: "ul",
      items: [
        "Cash on Delivery (COD): pay when the package arrives",
        "Vodafone Cash: transfer to our registered wallet before production starts",
        "InstaPay: instant Egyptian bank transfer",
      ],
    },
    {
      type: "h2",
      text: "Why Use an Instant Quote Instead of Email?",
    },
    {
      type: "ul",
      items: [
        "No waiting: get your price in seconds, not days",
        "Transparent pricing: see every line item in the cost breakdown",
        "Fixed price: the quote you see is what you pay — guaranteed",
        "Iterate freely: change material or settings as many times as you like",
        "No sales pressure: browse and configure at your own pace",
      ],
    },
    {
      type: "p",
      text: "Ready to try it? Upload your first STL file now at thecybernav.com/quote. Your first quote is completely free, with no account required.",
    },
  ],
};

export const blogPosts: BlogPost[] = [post2, post1];

export function getPost(slug: string): BlogPost | undefined {
  return blogPosts.find((post) => post.slug === slug);
}

export function getAllPosts(): BlogPost[] {
  return blogPosts;
}
