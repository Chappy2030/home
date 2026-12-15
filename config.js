// Edit this file to add/remove icons.
// img: icon file (same as the site's browser favicon). pad:true puts a transparent icon on the navy tile.
// No img -> uses emoji on a gradient (color = [top, bottom]).
// status:true -> green/red badge from pinging the URL (use https:// URLs only).
// soon:true   -> dimmed placeholder icon.
window.HOME = {
  // Same account system as Money Thing (publishable key is meant to be public).
  supabase: { url: "https://ylmqvrefuphrbldrslvi.supabase.co", key: "sb_publishable_1vrWWfnBt5fKZrKxgurGUQ_jmiFSnhI" },

  apps: [
    { name: "Money",   desc: "Budget tracker",   url: "https://money.chappy.fish",  img: "icons/money.svg" },
    { name: "Planner", desc: "Calendar & plans", url: "https://plan.chappy.fish",   img: "icons/plan.svg" },
    { name: "Mail",    desc: "ChappyMail",       url: "https://mail.chappy.fish",   img: "icons/mail.svg" },
    { name: "People",  desc: "Contacts",         url: "https://people.chappy.fish", img: "icons/people.svg", pad: true },
    { name: "Study",   desc: "Flashcards",       url: "https://study.chappy.fish",  img: "icons/study.svg" },
    { name: "Watch",   desc: "Movies & shows",   url: "https://watch.chappy.fish",  img: "icons/watch.svg", pad: true, soon: true }
  ],

  // Proxmox server (reached through the VPS / NetBird). Replace the URLs once it's up.
  homelab: [
    { name: "Proxmox",   desc: "Hypervisor", url: "https://proxmox.chappy.fish",  icon: "🖥️", color: ["#fb923c", "#c2410c"], status: true },
    { name: "Service 1", desc: "Add me",     url: "https://example.chappy.fish",  icon: "📦", soon: true },
    { name: "Service 2", desc: "Add me",     url: "https://example2.chappy.fish", icon: "📦", soon: true }
  ]
};
