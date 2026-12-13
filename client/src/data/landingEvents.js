// Hardcoded showcase events for the landing page (no API call). Images live in /public/events.
export const EVENT_TABS = [
  { id: "featured", label: "Featured" },
  { id: "upcoming", label: "Upcoming" },
  { id: "music", label: "Music & Entertainment" },
  { id: "tech", label: "Technology & Conferences" },
  { id: "workshops", label: "Workshops & Networking" },
];

export const LANDING_EVENTS = [
  { id: "e1", title: "Neon Nights Live", category: "music", tags: ["featured", "upcoming"], date: "Fri, 19 Jan", time: "7:30 PM", venue: "Phoenix Arena, Bengaluru", price: "₹1,499", image: "/events/neon-nights.jpg" },
  { id: "e2", title: "Sunset Sessions Festival", category: "music", tags: ["featured"], date: "Sat, 3 Feb", time: "4:00 PM", venue: "Palace Grounds, Bengaluru", price: "₹2,299", image: "/events/sunset-sessions.jpg" },
  { id: "e3", title: "Rooftop Jazz Evenings", category: "music", tags: ["upcoming"], date: "Sun, 11 Feb", time: "6:00 PM", venue: "Skyline Terrace, Hyderabad", price: "₹899", image: "/events/jazz-rooftop.jpg" },
  { id: "e4", title: "AI & Future Summit 2026", category: "tech", tags: ["featured", "upcoming"], date: "Thu, 22 Feb", time: "9:00 AM", venue: "Convention Centre, Bengaluru", price: "₹3,499", image: "/events/ai-summit.jpg" },
  { id: "e5", title: "DevCon Southern India", category: "tech", tags: ["upcoming"], date: "Sat, 2 Mar", time: "10:00 AM", venue: "Tech Park Hall, Visakhapatnam", price: "₹1,299", image: "/events/devcon.jpg" },
  { id: "e6", title: "Product Design Workshop", category: "workshops", tags: ["upcoming"], date: "Sun, 10 Mar", time: "11:00 AM", venue: "The Studio, Bengaluru", price: "₹799", image: "/events/design-workshop.jpg" },
  // { id: "e7", title: "Founders & Friends Mixer", category: "workshops", tags: ["featured"], date: "Fri, 15 Mar", time: "6:30 PM", venue: "The Loft, Hyderabad", price: "Free", image: "/events/founders-mixer.jpg" },
  { id: "e8", title: "Golden Hour Photo Walk", category: "workshops", tags: ["upcoming"], date: "Sat, 23 Mar", time: "5:00 PM", venue: "Lalbagh, Bengaluru", price: "₹499", image: "/events/photo-walk.jpg" },
  { id: "e9", title: "Startup Pitch Night", category: "tech", tags: ["upcoming"], date: "Thu, 28 Mar", time: "6:00 PM", venue: "Innovation Hub, Chennai", price: "₹299", image: "/events/startup-pitch.jpg" },
];

export const CATEGORY_LABEL = { music: "Music", tech: "Technology", workshops: "Workshop" };
