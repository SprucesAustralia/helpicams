export const roles = [
  { value: "admin", label: "Admin", allow: ["admin"] },
  { value: "owner", label: "Building Owner", allow: ["admin", "owner"] },
  {
    value: "supervisor",
    label: "Building Supervisor",
    allow: ["admin", "owner"],
  },
  {
    value: "cleaner",
    label: "Helpee",
    allow: ["admin", "owner", "supervisor"],
  },
];
