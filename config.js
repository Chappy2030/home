// Edit this file to add/remove icons.
// img: icon artwork (drawn on a glass pane). tint: "r,g,b" colour of the glass.
// status:true -> green/red badge from pinging the URL (use https:// URLs only).
window.HOME = {
  // Same account system as Money Thing (publishable key is meant to be public).
  supabase: { url: "https://ylmqvrefuphrbldrslvi.supabase.co", key: "sb_publishable_1vrWWfnBt5fKZrKxgurGUQ_jmiFSnhI" },

  apps: [
    { name: "Money",   desc: "Budget tracker",   url: "https://money.chappy.fish",   img: "icons/money.svg",   tint: "34,197,94" },
    { name: "Planner", desc: "Calendar & plans", url: "https://plan.chappy.fish",    img: "icons/plan.svg",    tint: "61,120,255" },
    { name: "Mail",    desc: "ChappyMail",       url: "https://mail.chappy.fish",    img: "icons/mail.svg",    tint: "31,94,255" },
    { name: "People",  desc: "Contacts",         url: "https://people.chappy.fish",  img: "icons/people.svg",  tint: "245,158,11" },
    { name: "Study",   desc: "Flashcards",       url: "https://study.chappy.fish",   img: "icons/study.svg",   tint: "124,92,255" },
    { name: "Chess",   desc: "Play online",      url: "https://chess.chappy.fish",   img: "icons/chess.svg",   tint: "181,120,70" },
    { name: "Farm",    desc: "Prairie Ledger",   url: "https://farmgame.chappy.fish", img: "icons/farm.svg",   tint: "132,204,22" },
    { name: "Quiz",    desc: "Quiz bowl",        url: "https://quiz.chappy.fish",    img: "icons/quiz.svg",    tint: "239,68,68" },
    { name: "Proxmox", desc: "Hypervisor",       url: "https://proxmox.chappy.fish", img: "icons/proxmox.svg", tint: "249,115,22", status: true }
  ]
};
