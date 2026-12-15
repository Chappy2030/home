// Edit this file to add/remove icons. color = [top, bottom] gradient of the icon.
// status:true -> green/red badge from pinging the URL (use https:// URLs only).
// soon:true   -> dimmed placeholder icon.
window.HOME = {
  apps: [
    { name: "Money",   desc: "Budget tracker",   url: "https://money.chappy.fish",  icon: "💸", color: ["#34d399", "#047857"] },
    { name: "Planner", desc: "Calendar & plans", url: "https://plan.chappy.fish",   icon: "🗓️", color: ["#fb7185", "#be123c"] },
    { name: "Mail",    desc: "ChappyMail",       url: "https://mail.chappy.fish",   icon: "✉️", color: ["#60a5fa", "#1d4ed8"] },
    { name: "People",  desc: "Contacts",         url: "https://people.chappy.fish", icon: "👥", color: ["#fbbf24", "#d97706"] },
    { name: "Study",   desc: "Flashcards",       url: "https://study.chappy.fish",  icon: "🧠", color: ["#c084fc", "#7e22ce"] },
    { name: "Watch",   desc: "Movies & shows",   url: "https://watch.chappy.fish",  icon: "🎬", color: ["#f87171", "#7f1d1d"], soon: true }
  ],

  // Proxmox server (reached through the VPS / NetBird). Replace the URLs once it's up.
  homelab: [
    { name: "Proxmox",   desc: "Hypervisor", url: "https://proxmox.chappy.fish",  icon: "🖥️", color: ["#fb923c", "#c2410c"], status: true },
    { name: "Service 1", desc: "Add me",     url: "https://example.chappy.fish",  icon: "📦", soon: true },
    { name: "Service 2", desc: "Add me",     url: "https://example2.chappy.fish", icon: "📦", soon: true }
  ]
};
