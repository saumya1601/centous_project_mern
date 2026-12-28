// seeded tickets


const tickets = [
  {
    title: "Cannot log in to my account",
    description: "Login page says invalid password after a reset.",
    priority: "high",
    status: "open"
  },
  {
    title: "Payment failed but money deducted",
    description: "Card was charged but the order is not showing.",
    priority: "high",
    status: "in_progress"
  },
  {
    title: "Update my billing address",
    description: "I moved and need a new address on invoices.",
    priority: "low",
    status: "open"
  },
  {
    title: "App crashes on image upload",
    description: "Uploading a photo over 5 MB closes the app.",
    priority: "high",
    status: "open"
  },
  {
    title: "Dark mode text is hard to read",
    description: "Grey text on the settings page has low contrast.",
    priority: "low", status: "resolved"
  },
  {
    title: "Invoice PDF does not download",
    description: "The download button does nothing in Firefox.",
    priority: "medium",
    status: "open"
  },
  {
    title: "Email notifications arrive late",
    description: "Alerts come about two hours after the event.",
    priority: "medium",
    status: "in_progress"
  },
  {
    title: "Request for a refund",
    description: "Order was cancelled last week, refund not received.",
    priority: "high",
    status: "resolved"
  },
  {
    title: "Search returns no results",
    description: "Searching by order number always shows an empty list.",
    priority: "medium",
    status: "open"
  },
  {
    title: "Change account email address",
    description: "I no longer have access to my old email.",
    priority: "medium",
    status: "resolved"
  },
  {
    title: "Dashboard loads very slowly",
    description: "It takes around 20 seconds to open.",
    priority: "high",
    status: "in_progress"
  },
  {
    title: "Typo on the pricing page",
    description: "The word monthly is misspelled.",
    priority: "low",
    status: "open"
  },
  {
    title: "Two-factor code not received",
    description: "No SMS arrives when I try to sign in.",
    priority: "high", status: "open"
  },
  {
    title: "Export tickets to CSV",
    description: "We need a monthly export for reporting.",
    priority: "low", status: "in_progress"
  },
  {
    title: "Wrong time zone in reports",
    description: "Reports show UTC instead of local time.",
    priority: "medium",
    status: "resolved"
  },
  {
    title: "Profile picture is not saved",
    description: "The old picture comes back after a refresh.",
    priority: "low",
    status: "open"
  },
];

export default tickets;
