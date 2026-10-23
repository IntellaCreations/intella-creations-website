export const CONTACT = {
  phone: "077 177 1525",
  email: "intellacreations@gmail.com",
  whatsapp: "https://wa.me/94771771525",
};

export const SOCIALS = {
  instagram: "https://www.instagram.com/intellacreations/",
  facebook: "https://www.facebook.com/profile.php?id=61567673250516",
  tiktok: "https://www.tiktok.com/@intella.creations",
  ilensInstagram: "https://www.instagram.com/ilensbyintella/",
  ilensFacebook: "https://www.facebook.com/profile.php?id=61567830194758",
};

export type Client = { name: string; slug: string; tint: string };

// tint = the background colour each logo sits on when shown in its own colours
export const CLIENTS: Client[] = [
  ["Foton", "foton", "#ffffff"],
  ["80 Club", "80-club", "#ffffff"],
  ["Anchusa", "anchusa", "#ffffff"],
  ["APIIT", "apiit", "#f9f9f9"],
  ["Auto Traders", "auto-traders", "#ffffff"],
  ["Batiq", "batiq", "#221e1e"],
  ["Auto Arcade", "auto-arcade", "#000000"],
  ["Caravan Fresh", "caravan-fresh", "#ffffff"],
  ["DKR Automobiles", "dkr-automobiles", "#ffffff"],
  ["Escape Lounge", "escape-lounge", "#020202"],
  ["Go Gap Adventures", "go-gap-adventures", "#ffffff"],
  ["Green Lion", "green-lion", "#ffffff"],
  ["Hewage Food", "hewage-food", "#fefefe"],
  ["Red Lion", "red-lion", "#ffffff"],
  ["Warehouse", "warehouse", "#ffffff"],
  ["Prodex", "prodex", "#fefefe"],
  ["Indra Traders", "indra-traders", "#ffffff"],
  ["Kandy Myst by Cinnamon", "kandy-myst-by-cinnamon", "#9b1681"],
  ["Extreme Auto Detailing", "extreme-auto-detailing", "#ffffff"],
  ["Otter Aquatic Club", "otter-aquatic-club", "#ffffff"],
  ["PNA Construction", "pna-construction", "#000000"],
  ["Senilka Clothing", "senilka-clothing", "#ffffff"],
  ["The World Plate", "the-world-plate", "#182030"],
  ["Cravies", "cravies", "#ffffff"],
  ["Study Abroad CTL", "study-abroad-ctl", "#ffffff"],
  ["Euphoria", "euphoria", "#000000"],
  ["Adigar's Manor", "adigar-s-manor", "#142407"],
  ["Be Positive", "be-positive", "#000000"],
  ["LPMA International", "lpma-international", "#484341"],
  ["Out of the Blue", "out-of-the-blue", "#0089cf"],
  ["Hewage", "hewage", "#ffffff"],
  ["78-Global", "78-global", "#ffffff"],
  ["Electro Laugh", "electro-laugh", "#ffffff"],
].map(([name, slug, tint]) => ({ name, slug, tint }));

export type Work = { file: string; client: string; title: string; services: string; aspect: string };

export const WORK: Work[] = [
  ["indra-suzuki-hustler", "Indra Traders", "Suzuki Hustler mystery offer", "Social media design", "1122/1402"],
  ["ayu-unhurried-mornings", "Ayu by Tara", "Designed for unhurried mornings", "Social media · Photo editing", "1/1"],
  ["foton-aumark", "Foton × Indra Traders", "Foton Aumark launch", "Product creative", "1/1"],
  ["world-plate-cakes", "The World Plate", "A cake for every craving", "Social media design", "1/1"],
  ["pna-construction", "PNA Construction", "Brand key visual", "Graphic design", "3/2"],
  ["otter-live-night", "Otter Aquatic Club", "R U Ready Boys, live", "Event poster", "1753/2480"],
  ["80club-bbq-night", "80 Club", "Friday BBQ night", "Social media design", "1/1"],
  ["indra-toyota-raize", "Indra Traders", "Toyota Raize Z offer", "Social media design", "4/5"],
  ["80club-new-years-eve", "80 Club × Waters Edge", "New Year's Eve", "Event campaign", "1/1"],
  ["80club-womens-day", "80 Club", "Women's Day at 80 Club", "Social media design", "1/1"],
  ["otter-events-brochure", "Otter Aquatic Club", "Book your event", "Brochure design", "1/1"],
  ["indra-dream-vehicle", "Indra Traders × Commercial Bank", "Drive away your dream vehicle", "Partner promotion", "1/1"],
  ["ayu-guest-review", "Ayu by Tara", "Guest review series", "Social media design", "1/1"],
].map(([file, client, title, services, aspect]) => ({ file, client, title, services, aspect }));

export const SERVICES = [
  "Photography (iLens)",
  "Videography",
  "Social Media Marketing",
  "Content Creation",
  "AI Content Creation",
  "Influencer Marketing",
  "Web Development",
  "Software Development",
  "CRM / POS System",
  "Graphic Design / Video Editing",
];

export const TICKER = [
  "iLens Photography",
  "Videography",
  "Social Media",
  "Content Creation",
  "AI Content",
  "Influencer Marketing",
  "Web Development",
  "Software",
  "CRM / POS",
  "Design & Editing",
];

export const STEPS = [
  ["Discover", "A free call to understand your business, your customers and the goal behind the project."],
  ["Plan", "Scope, timeline and price agreed in writing, so there are no surprises later."],
  ["Create", "Shoots, designs and first drafts, shared with you early for feedback."],
  ["Build", "We develop, edit and polish until every piece is ready to go live."],
  ["Launch", "We publish, deploy or hand over, and check everything works on day one."],
  ["Grow", "Monthly content, ads and support that keep results moving up."],
];
