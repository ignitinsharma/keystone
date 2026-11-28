export const propertyTypes = ["apartment", "villa", "studio", "house", "pg"] as const;
export const propertyTypeLabels = { apartment: "Apartment", villa: "Villa", studio: "Studio", house: "House", pg: "PG" };
export const publicStatusLabels = { available: "Available", partially_occupied: "Partially occupied", fully_occupied: "Fully occupied" };
export const sorts = ["newest", "price_asc", "price_desc"] as const;
export const sortLabels = { newest: "Newest first", price_asc: "Rent: low to high", price_desc: "Rent: high to low" };

export type PropertyFilters = {
  city?: string; type?: typeof propertyTypes[number]; minPrice?: number; maxPrice?: number;
  beds?: number; q?: string; sort: typeof sorts[number]; page: number;
};

export function listingHref(filters: Partial<PropertyFilters>) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (value !== undefined && value !== "" && !(key === "page" && value === 1) && !(key === "sort" && value === "newest")) params.set(key, String(value));
  }
  return params.size ? `/properties?${params}` : "/properties";
}
