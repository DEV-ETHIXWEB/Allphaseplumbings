/**
 * blog-cards.ts
 *
 * Lightweight card data for the static blog articles: no article bodies, so
 * the homepage and service pages can link to posts without pulling every
 * article's JSX into their bundles. Full content lives in articles.tsx; keep
 * slugs and titles in sync with it.
 */

export type BlogCard = {
  slug: string;
  title: string;
  excerpt: string;
  /** Display date, e.g. "October 27, 2026". */
  date: string;
  comments: string;
  img: string;
  imgAlt: string;
  /** Text-free crop for overlay cards and small thumbnails, when `img` has baked-in text. */
  thumb?: string;
  /** Service-page paths that link to this post as a helpful guide. */
  services?: string[];
};

export const BLOG_CARDS: BlogCard[] = [
  {
    slug: "outdoor-faucet-wont-stop-dripping",
    title: "Why Your Outdoor Faucet Won't Stop Dripping",
    excerpt:
      "When an outdoor faucet won't stop dripping, a worn washer is the most likely cause. But if it froze this winter, the pipe inside the wall may have split too…",
    date: "January 1, 2027",
    comments: "No Comments",
    img: "/images/blog/outdoor-faucet-wont-stop-dripping/outdoor-faucet-wont-stop-dripping-cover.webp",
    thumb:
      "/images/blog/outdoor-faucet-wont-stop-dripping/outdoor-faucet-wont-stop-dripping-thumb.webp",
    imgAlt: "An outdoor faucet dripping into a puddle",
    services: [
      "/services/plumbing/outdoor-faucet-repair",
      "/services/plumbing/burst-pipe-repair",
      "/services/plumbing/emergency-plumber",
    ],
  },
  {
    slug: "galvanized-pipe-replacement-cost",
    title: "Galvanized Pipe Replacement Cost and What to Expect",
    excerpt:
      "Galvanized pipe replacement cost depends on which pipes have failed, how much pipe you have and how hard it is to reach. Here is what to budget for…",
    date: "December 31, 2026",
    comments: "No Comments",
    img: "/images/blog/galvanized-pipe-replacement-cost/galvanized-pipe-replacement-cost-cover.webp",
    thumb:
      "/images/blog/galvanized-pipe-replacement-cost/galvanized-pipe-replacement-cost-thumb.webp",
    imgAlt: "An old steel pipe pouring brown water into a glass",
    services: [
      "/services/plumbing/repiping",
      "/services/plumbing/pipe-replacement",
      "/services/plumbing/water-lines",
    ],
  },
  {
    slug: "bathroom-remodel-plumbing-checklist",
    title: "Bathroom Remodel Plumbing Checklist: Run This First",
    excerpt:
      "Run this bathroom remodel plumbing checklist first, and the parts you cannot see later will be settled before demolition day…",
    date: "December 30, 2026",
    comments: "No Comments",
    img: "/images/blog/bathroom-remodel-plumbing-checklist/bathroom-remodel-plumbing-checklist-cover.webp",
    thumb:
      "/images/blog/bathroom-remodel-plumbing-checklist/bathroom-remodel-plumbing-checklist-thumb.webp",
    imgAlt: "A shower in an open wall next to a checklist clipboard",
    services: [
      "/services/plumbing/shower-installation",
      "/services/plumbing/bathtub-installation",
      "/services/plumbing/fixture-replacement",
    ],
  },
  {
    slug: "faucet-installation-cost-seattle",
    title: "Faucet Installation Cost in Seattle: What You Really Pay",
    excerpt:
      "Faucet installation cost in Seattle comes down to 2 things: the faucet you pick and what the plumber finds under the sink. Here are the local numbers…",
    date: "December 29, 2026",
    comments: "No Comments",
    img: "/images/blog/faucet-installation-cost-seattle/faucet-installation-cost-seattle-cover.webp",
    thumb:
      "/images/blog/faucet-installation-cost-seattle/faucet-installation-cost-seattle-thumb.webp",
    imgAlt: "A kitchen faucet with a price tag hanging from the spout",
    services: ["/services/plumbing/faucet-installation", "/services/plumbing/fixture-replacement"],
  },
  {
    slug: "kitchen-sink-clog-vs-main-line-clog",
    title: "Kitchen Sink Clog vs Main Line Clog: How to Tell",
    excerpt:
      "Your other drains can tell you whether the clog is in the kitchen sink or the main line. Here are 4 quick checks and what each one costs to clear…",
    date: "December 28, 2026",
    comments: "No Comments",
    img: "/images/blog/kitchen-sink-clog-vs-main-line-clog/kitchen-sink-clog-vs-main-line-clog-cover.webp",
    thumb: "/images/blog/kitchen-sink-clog-vs-main-line-clog/kitchen-sink-clog-vs-main-line-clog-thumb.webp",
    imgAlt: "A kitchen sink with 2 possible clogs marked, one in the trap and one in the main line",
    services: [
      "/services/plumbing/clogged-drain-repair",
      "/services/drain-cleaning",
      "/services/sewer-services",
    ],
  },
  {
    slug: "running-toilet-repair-cost-seattle",
    title: "What Running Toilet Repair Costs, and What Waiting Costs",
    excerpt:
      "Why a running toilet never fixes itself, what it adds to a Seattle water and sewer bill, and how to test yours in 10 minutes…",
    date: "December 21, 2026",
    comments: "No Comments",
    img: "/images/blog/running-toilet-repair-cost-seattle/running-toilet-repair-cost-seattle-cover.webp",
    thumb: "/images/blog/running-toilet-repair-cost-seattle/running-toilet-repair-cost-seattle-thumb.webp",
    imgAlt: "A running toilet tank with the flapper highlighted over a Seattle skyline",
    services: [
      "/services/plumbing/toilets",
      "/services/plumbing/toilet-installation",
      "/services/plumbing/leak-detection",
    ],
  },
  {
    slug: "do-i-need-a-sump-pump-seattle",
    title: "Does Your Seattle Home Need a Sump Pump?",
    excerpt:
      "How to tell groundwater from a plumbing leak, what a sump pump costs, and how to test the one you already have…",
    date: "December 16, 2026",
    comments: "No Comments",
    img: "/images/blog/do-i-need-a-sump-pump-seattle/sump-pump-cover.webp",
    thumb: "/images/blog/do-i-need-a-sump-pump-seattle/sump-pump-thumb.webp",
    imgAlt: "Sump pump basin cutaway with the check valve and pump labeled, over a Seattle skyline",
    services: [
      "/services/plumbing/sump-pumps",
      "/services/plumbing/leak-detection",
      "/services/plumbing/emergency-plumber",
    ],
  },
  {
    slug: "youtube-ai-plumbing-advice-diy-fixes",
    title: "YouTube and AI Plumbing Advice: Where DIY Fixes Go Wrong",
    excerpt:
      "Where online plumbing advice goes wrong, which DIY fixes are reasonable, and the signs it is time to call a plumber…",
    date: "December 9, 2026",
    comments: "No Comments",
    img: "/images/blog/youtube-ai-plumbing-advice-diy-fixes/diy-fix-backfires-cover.webp",
    thumb: "/images/blog/youtube-ai-plumbing-advice-diy-fixes/diy-fix-backfires-thumb.webp",
    imgAlt: "Four DIY plumbing fixes that backfire: drain cleaner, overtightening, the wrong water heater instructions and a leak patch",
    services: [
      "/services/drain-cleaning",
      "/services/water-heaters",
      "/services/emergency-plumber",
    ],
  },
  {
    slug: "is-your-plumber-upselling-you",
    title: "Is Your Plumber Upselling You? How to Judge Extra Recommendations",
    excerpt:
      "Which plumbing recommendations deserve a second look, which are worth the cost, and what to ask before approving extra work…",
    date: "December 7, 2026",
    comments: "No Comments",
    img: "/images/blog/is-your-plumber-upselling-you/plumber-upselling-cover.webp",
    thumb: "/images/blog/is-your-plumber-upselling-you/plumber-upselling-thumb.webp",
    imgAlt: "Photo, pressure test, camera footage and failed part to ask for before approving a repair",
    services: [
      "/services/plumbing/repiping",
      "/services/sewer-services",
      "/services/plumbing/water-filtration",
    ],
  },
  {
    slug: "signs-of-a-gas-leak-in-your-home",
    title: "What a Gas Leak Actually Smells and Sounds Like",
    excerpt:
      "Rotten eggs, a steady hiss, dead grass, odd bills. The real signs of a gas leak in your home, and what to do first…",
    date: "December 7, 2026",
    comments: "No Comments",
    img: "/images/blog/signs-of-a-gas-leak-in-your-home/gas-leak-cover.webp",
    thumb: "/images/blog/signs-of-a-gas-leak-in-your-home/gas-leak-thumb.webp",
    imgAlt: "Residential gas meter with sulfur odor and hissing sound callouts over the Seattle skyline",
    services: ["/services/plumbing/gas-line-repair", "/services/plumbing/emergency-plumber"],
  },
  {
    slug: "is-drain-cleaner-bad-for-pipes-seattle",
    title: "Stop Pouring Drain Cleaner Down Your Pipes: What Your Plumber Wishes You Knew",
    excerpt:
      "What lye drain cleaners actually do, why a clog that won't clear needs a camera, and what to try before reaching for the bottle…",
    date: "December 4, 2026",
    comments: "No Comments",
    img: "/images/blog/is-drain-cleaner-bad-for-pipes-seattle/drain-cleaner-cover.webp",
    thumb: "/images/blog/is-drain-cleaner-bad-for-pipes-seattle/drain-cleaner-thumb.webp",
    imgAlt: "Drain cleaner poured into a sink with lye releasing heat against a clog",
    services: ["/services/drain-cleaning", "/services/sewer-services", "/services/hydro-jetting"],
  },
  {
    slug: "plumbing-inspection-before-buying-home",
    title: "Buying a Home in King County? A 10-Minute Plumbing Inspection Checklist",
    excerpt:
      "What to check in the seller disclosure, the water heater, fixtures, drains and the side sewer before you close on a King County home…",
    date: "December 4, 2026",
    comments: "No Comments",
    img: "/images/blog/plumbing-inspection-before-buying-home/plumbing-inspection-cover.webp",
    thumb: "/images/blog/plumbing-inspection-before-buying-home/plumbing-inspection-thumb.webp",
    imgAlt: "Cutaway house showing where plumbing problems can hide, from wall pipes to the side sewer",
    services: [
      "/services/sewer-services",
      "/services/plumbing/leak-detection",
      "/services/water-heaters",
    ],
  },
  {
    slug: "water-heater-maintenance-checklist-seattle",
    title: "Water Heater Maintenance Checklist: What Seattle Skips",
    excerpt:
      "A real maintenance checklist covers more than an annual flush. What most Seattle homeowners skip, and what skipping it actually costs…",
    date: "December 1, 2026",
    comments: "No Comments",
    img: "/images/blog/water-heater-maintenance-checklist-seattle/water-heater-maintenance-cover.webp",
    thumb: "/images/blog/water-heater-maintenance-checklist-seattle/water-heater-maintenance-thumb.webp",
    imgAlt: "Cutaway water heater tank showing the anode rod and sediment layer over the Seattle skyline",
    services: [
      "/services/water-heaters",
      "/services/plumbing/hot-water-system-repair",
      "/services/plumbing/tankless-water-heaters",
    ],
  },
  {
    slug: "signs-hidden-water-leak",
    title: "9 Signs of a Hidden Water Leak in Your Home",
    excerpt:
      "A higher water bill with no drip in sight? The warning signs of a hidden leak, a 30-minute meter test, and when to call a plumber…",
    date: "November 23, 2026",
    comments: "No Comments",
    img: "/images/blog/signs-hidden-water-leak/hidden-water-leak-cover.webp",
    thumb: "/images/blog/signs-hidden-water-leak/hidden-water-leak-thumb.webp",
    imgAlt: "Seattle skyline with a water drop and magnifying glass emblem",
    services: [
      "/services/plumbing/leak-detection",
      "/services/plumbing/slab-leak-repair",
      "/services/plumbing/toilets",
    ],
  },
  {
    slug: "sewer-backup-after-rain-seattle",
    title: "Why Does My Drain Back Up Every Time It Rains? A Seattle Area Guide",
    excerpt:
      "Heavy rain can expose sewer line problems that have been building for months. Here is why it happens, the signs to watch for, and when to call a plumber…",
    date: "November 17, 2026",
    comments: "No Comments",
    img: "/images/blog/sewer-backup-after-rain-seattle/sewer-backup-after-rain-seattle-cover.webp",
    thumb: "/images/blog/sewer-backup-after-rain-seattle/sewer-backup-after-rain-seattle-thumb.webp",
    imgAlt: "Seattle skyline in the rain with a floor drain emblem",
    services: [
      "/services/sewer-services",
      "/services/drain-cleaning",
      "/services/plumbing/sewer-line-repair",
      "/services/plumbing/clogged-drain-repair",
    ],
  },
  {
    slug: "water-heater-replacement-cost-seattle",
    title: "How Much Does Water Heater Replacement Cost in Seattle? A Straight Answer",
    excerpt:
      "What moves the price of a water heater replacement, how to tell repair from replace, and what a same-day job should include…",
    date: "November 17, 2026",
    comments: "No Comments",
    img: "/images/blog/water-heater-replacement-cost-seattle/water-heater-replacement-cost-cover.webp",
    thumb: "/images/blog/water-heater-replacement-cost-seattle/water-heater-replacement-cost-thumb.webp",
    imgAlt: "Water heater emblem over the Seattle skyline",
    services: [
      "/services/water-heaters",
      "/services/plumbing/tankless-water-heaters",
      "/services/plumbing/hot-water-system-repair",
    ],
  },
  {
    slug: "thanksgiving-plumbing-tips",
    title: "Brown Friday Is Real: Thanksgiving Plumbing Tips Before the Guests Arrive",
    excerpt:
      "The day after Thanksgiving is the busiest day of the year for plumbers. Here is how to keep drains clear through the holiday…",
    date: "November 12, 2026",
    comments: "No Comments",
    img: "/images/blog/thanksgiving-plumbing-tips/brown-friday-thanksgiving-plumbing-cover.webp",
    thumb: "/images/blog/thanksgiving-plumbing-tips/brown-friday-thanksgiving-plumbing-thumb.webp",
    imgAlt: "Illustration of the Seattle skyline at dusk for Thanksgiving plumbing tips",
    services: [
      "/services/plumbing/garbage-disposals",
      "/services/plumbing/clogged-drain-repair",
      "/services/plumbing/emergency-plumber",
    ],
  },
  {
    slug: "winterize-plumbing-seattle",
    title: "Winterize Plumbing in Seattle: Why a Short Cold Snap Bursts Pipes",
    excerpt:
      "The forecast says two cold nights, maybe three. It doesn't sound like much to worry about. Then the temperature drops into the twenties…",
    date: "October 27, 2026",
    comments: "No Comments",
    img: "/images/blog/winterize-plumbing-seattle/short-cold-snap-burst-pipes-hero.webp",
    thumb: "/images/blog/winterize-plumbing-seattle/short-cold-snap-burst-pipes-thumb.webp",
    imgAlt: "Illustration of a frozen pipe cracking above the Seattle skyline",
    services: [
      "/services/plumbing/burst-pipe-repair",
      "/services/plumbing/pipe-repair",
      "/services/plumbing/pipe-replacement",
      "/services/plumbing/outdoor-faucet-repair",
      "/services/plumbing/emergency-plumber",
      "/services/plumbing/burst-pipe-repair",
      "/services/plumbing/emergency-plumber",
    ],
  },
  {
    slug: "puget-sound-winter-plumbing-survival-guide",
    title:
      "The 2026 Puget Sound Winter Plumbing Survival Guide: Performance, Prevention, and Technology",
    excerpt:
      "January in the Pacific Northwest is often deceptive. While our neighbors in the Midwest are…",
    date: "January 6, 2026",
    comments: "No Comments",
    img: "https://images.unsplash.com/photo-1704915171712-41bd8b5652a0?w=800&q=80",
    imgAlt: "Close-up of an icy stream of water",
    services: [
      "/services/plumbing/burst-pipe-repair",
      "/services/plumbing/outdoor-faucet-repair",
      "/services/plumbing/hot-water-system-repair",
      "/services/plumbing/repiping",
      "/services/plumbing/burst-pipe-repair",
    ],
  },
  {
    slug: "handyman-vs-professional-plumber-seattle",
    title: "The Difference Between a Handyman and a Professional Plumber in Seattle",
    excerpt:
      "As a homeowner in Seattle, you've probably faced a leaky faucet, a running toilet, or…",
    date: "November 10, 2025",
    comments: "No Comments",
    img: "https://images.unsplash.com/photo-1607472586893-edb57bdc0e39?w=800&q=80",
    imgAlt: "Professional plumber working under a kitchen sink",
    services: [
      "/services/plumbing/fixture-replacement",
      "/services/plumbing/faucet-installation",
      "/services/plumbing/toilet-installation",
      "/services/plumbing/gas-line-repair",
      "/services/plumbing/fixture-replacement",
      "/services/plumbing/toilet-installation",
      "/services/plumbing/gas-line-repair",
    ],
  },
  {
    slug: "tankless-water-heaters-seattle-worth-upgrade",
    title: "Tankless Water Heaters in Seattle: Is It Worth the Upgrade?",
    excerpt: "As a homeowner in Seattle, you're always looking for ways to make your home more…",
    date: "November 10, 2025",
    comments: "No Comments",
    img: "https://images.unsplash.com/photo-1575299737366-39c143459bc5?w=800&q=80",
    imgAlt: "Tankless water heater mounted on wall above sink",
    services: [
      "/services/plumbing/tankless-water-heaters",
      "/services/plumbing/hot-water-system-repair",
    ],
  },
  {
    slug: "preventing-tree-root-damage-sewer-lines",
    title: "Preventing Tree Root Damage in Seattle Sewer Lines",
    excerpt:
      "If you live in the Seattle Metro Area, you're surrounded by beautiful, mature trees. From…",
    date: "November 10, 2025",
    comments: "1 Comment",
    img: "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=800&q=80",
    imgAlt: "Tangled tree roots spreading across the ground",
    services: [
      "/services/plumbing/sewer-line-repair",
      "/services/plumbing/clogged-drain-repair",
      "/services/sewer-services/sewer-repair",
      "/services/sewer-services/sewer-replacement",
    ],
  },
  {
    slug: "backflow-testing-seattle-annual-guide",
    title: "Annual Backflow Testing in Seattle: 2026 Homeowner's Guide",
    excerpt:
      "If a postcard from your water district just reminded you that your annual backflow test is due, you're not alone. Every July…",
    date: "July 18, 2026",
    comments: "No Comments",
    img: "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=800&q=80",
    imgAlt: "Lawn irrigation sprinkler running on a green Seattle lawn",
    services: [
      "/services/plumbing/backflow-testing",
      "/services/plumbing/water-lines",
      "/services/plumbing/water-lines",
      "/services/plumbing/outdoor-faucet-repair",
    ],
  },
];

/** Newest first. */
export function latestBlogCards(count: number): BlogCard[] {
  return [...BLOG_CARDS]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, count);
}

/** Guides to show on a given service page. */
export function blogCardsForService(path: string): BlogCard[] {
  return BLOG_CARDS.filter((c) => c.services?.includes(path));
}
