export const propertyStatuses = ["draft", "available", "partially_occupied", "fully_occupied"] as const;
export const inquiryStatuses = ["new", "contacted", "closed"] as const;
export const unitStatuses = ["vacant", "occupied", "maintenance"] as const;
export const statusLabels = { draft: "Draft", available: "Available", partially_occupied: "Partially occupied", fully_occupied: "Fully occupied", new: "New", contacted: "Contacted", closed: "Closed", vacant: "Vacant", occupied: "Occupied", maintenance: "Maintenance" };
