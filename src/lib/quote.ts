/* The iLens quote form: shoot types and the questions each one asks. */

export type Question = {
  id: string;
  label: string;
  // seg = pill buttons (pick one, or several with `multi`); areas = tick boxes with a quantity each
  type: "text" | "number" | "select" | "textarea" | "seg" | "areas";
  required?: boolean;
  options?: string[];
  placeholder?: string;
  hint?: string;
  multi?: boolean;
};

export type ShootIcon = "i-car" | "i-hotel" | "i-food" | "i-box" | "i-event" | "i-person";
export type Shoot = { id: string; name: string; icon: ShootIcon; line: string; examples: string; questions: Question[] };

export const SHOOTS: Shoot[] = [
  {
    id: "auto",
    name: "Automotive",
    icon: "i-car",
    line: "Showroom, outdoor and detail shots of vehicles.",
    examples: "Car sales · launches · detailing",
    questions: [
      { id: "vehicles", label: "How many vehicles?", type: "number", required: true, placeholder: "e.g. 5" },
      { id: "loc", label: "Where should we shoot?", type: "seg", required: true, options: ["At your showroom", "Outdoor location", "Studio", "Not sure"] },
      { id: "out", label: "What do you need?", type: "seg", multi: true, options: ["Exterior", "Interior", "Detail close-ups", "360° spins"] },
    ],
  },
  {
    id: "hotel",
    name: "Hotels & Property",
    icon: "i-hotel",
    line: "Rooms, villas, pools and spaces that make people book.",
    examples: "Hotels · villas · real estate",
    questions: [
      { id: "prop", label: "Property name", type: "text", required: true, placeholder: "e.g. Ayu by Tara" },
      { id: "ptype", label: "Property type", type: "select", required: true, options: ["Hotel", "Resort", "Villa", "Boutique stay", "Apartment", "Private property", "Restaurant", "Commercial building", "Other"] },
      { id: "beds", label: "Number of bedrooms", type: "number", placeholder: "e.g. 5", hint: "If it applies to your property." },
      { id: "loc", label: "Property location", type: "text", required: true, placeholder: "e.g. Mirissa, Sri Lanka" },
      {
        id: "areas",
        label: "Areas to be shot",
        type: "areas",
        required: true,
        options: ["Exterior", "Lobby", "Reception", "Bedrooms", "Bathrooms", "Restaurant", "Bar area", "Poolside", "Rooftop", "Spa", "Gym", "Gardens", "Common areas", "Banquet halls", "Conference rooms", "Kitchen"],
        hint: "Tick each area and set how many of it we should shoot.",
      },
      { id: "other", label: "Other areas", type: "textarea", placeholder: "e.g. Wine cellar (1), private beach (1), helipad (1)" },
      { id: "aerial", label: "Aerial (drone) photography required?", type: "seg", required: true, options: ["Yes", "No", "Not sure"] },
      {
        id: "fpv",
        label: "FPV cinematic single-take property tour video required?",
        type: "seg",
        required: true,
        options: ["Yes", "No", "Not sure"],
        hint: "A small drone flies through the whole property in one continuous shot. Great for Reels and booking pages.",
      },
      { id: "light", label: "Time of day", type: "seg", options: ["Daylight", "Golden hour", "Night", "All of these"] },
    ],
  },
  {
    id: "food",
    name: "Food & Drink",
    icon: "i-food",
    line: "Menus, dishes and drinks styled to look as good as they taste.",
    examples: "Restaurants · cafés · bakeries",
    questions: [
      { id: "dishes", label: "How many dishes or drinks?", type: "number", required: true, placeholder: "e.g. 20" },
      { id: "venue", label: "Venue name and area", type: "text", placeholder: "e.g. The World Plate, Colombo 7" },
      { id: "style", label: "Do you need food styling?", type: "seg", required: true, options: ["Yes, please", "No, our chef will plate", "Not sure"] },
    ],
  },
  {
    id: "product",
    name: "Product",
    icon: "i-box",
    line: "Clean e-commerce and lifestyle shots of what you sell.",
    examples: "E-commerce · catalogues · packaging",
    questions: [
      { id: "items", label: "How many products?", type: "number", required: true, placeholder: "e.g. 30" },
      { id: "per", label: "Photos per product", type: "select", options: ["1 photo", "2–3 photos", "4–6 photos", "Not sure"] },
      { id: "bg", label: "Type of shots", type: "seg", required: true, options: ["White background", "Lifestyle scenes", "Both"] },
    ],
  },
  {
    id: "event",
    name: "Events",
    icon: "i-event",
    line: "Launches, parties, live music and corporate events.",
    examples: "Club nights · launches · corporate",
    questions: [
      { id: "etype", label: "What kind of event?", type: "text", required: true, placeholder: "e.g. Live music night, product launch" },
      { id: "hours", label: "Hours of coverage", type: "select", required: true, options: ["Up to 2 hours", "2–4 hours", "4–6 hours", "Full day"] },
      { id: "guests", label: "Expected guests", type: "number", placeholder: "e.g. 150" },
    ],
  },
  {
    id: "people",
    name: "Fashion & Portraits",
    icon: "i-person",
    line: "Clothing lookbooks, team headshots and personal shoots.",
    examples: "Lookbooks · headshots · personal",
    questions: [
      { id: "ptype", label: "Type of shoot", type: "seg", required: true, options: ["Fashion / lookbook", "Corporate headshots", "Personal portraits"] },
      { id: "count", label: "Number of people or looks", type: "number", required: true, placeholder: "e.g. 12" },
      { id: "models", label: "Do you need models?", type: "seg", options: ["Yes, please arrange", "No, we have our own", "Not sure"] },
    ],
  },
];

export const BUDGETS = ["Under LKR 25,000", "LKR 25,000 – 50,000", "LKR 50,000 – 100,000", "LKR 100,000 – 250,000", "Above LKR 250,000", "Not sure yet"];
export const DRONE_EXTRA = "Drone shots";
export const EXTRAS = ["Short video or reel", "Social media posts designed", DRONE_EXTRA, "Same-day previews"];
export const SOURCES = ["Instagram", "Facebook", "TikTok", "Google search", "A friend or client", "Other"];

export const emailOk = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
export const telOk = (v: string) => v.replace(/\D/g, "").length >= 9;
