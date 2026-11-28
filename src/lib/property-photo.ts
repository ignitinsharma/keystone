export function unsplashPhoto(id: string) {
  return `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1600&q=80`;
}

export const loginPhoto = unsplashPhoto("1600596542815-ffad4c1539a9");
