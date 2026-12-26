export const includeStyles = process.env.NEXT_PUBLIC_SAMPLE_STYLES !== "false";
const samples = [
  ["Tops", "Sunday Rib Tee", 1199, "Cotton jersey", "Chalk", "#f5f3ed", "tee"],
  [
    "Dresses",
    "Tide Maxi Dress",
    3990,
    "Chiffon",
    "Sea glass",
    "#b0c9d4",
    "sky",
  ],
  [
    "Layers",
    "Atelier Blazer",
    5490,
    "Linen blend",
    "Sand",
    "#b2805a",
    "tailor",
  ],
  [
    "Denim",
    "Indigo Straight",
    2890,
    "Cotton denim",
    "Faded indigo",
    "#a3b5d0",
    "jeans",
  ],
  [
    "Dresses",
    "Cove Mini Dress",
    2490,
    "Cotton voile",
    "Ivory",
    "#f3efe4",
    "sunday",
  ],
  ["Layers", "Wrap Trench", 6490, "Cotton twill", "Camel", "#ae8254", "wrap"],
  [
    "Denim",
    "Highland Jacket",
    3690,
    "Lined denim",
    "Stonewash",
    "#3d6a8c",
    "jacket",
  ],
  [
    "Tops",
    "Dune Stripe Knit",
    1890,
    "Fine knit",
    "Ochre",
    "#b8813a",
    "stripes",
  ],
  [
    "Dresses",
    "Riviera Wrap",
    3290,
    "Printed voile",
    "Petal",
    "#efc0ac",
    "coast",
  ],
] as const;
export const styles = samples.map(
  ([category, name, rupees, fabric, colour, hex, photo]) => {
    const pricePaise = rupees * 100;
    return {
      category,
      sampleImage: photo,
      item: {
        id: photo,
        name,
        fabric,
        pricePaise,
        slug: photo,
        variants: (photo === "jeans"
          ? ["26", "28", "30", "32"]
          : ["XS", "S", "M", "L", "XL"]
        ).map((size) => ({
          colour,
          size,
          hex,
          pricePaise,
          id: photo + size,
          available: !(photo === "sky" && size === "XS"),
        })),
      },
    };
  },
);

export const departments = includeStyles
  ? [...new Set(styles.map((style) => style.category))]
  : [];

// Falls back to the campaign photo for departments added later.
const departmentPhotos: Record<string, string> = {
  Tops: "tee",
  Dresses: "sky",
  Layers: "tailor",
  Denim: "jeans",
};
export function departmentPhoto(category: string) {
  return departmentPhotos[category]
    ? "/edit/shop/" + departmentPhotos[category] + ".webp"
    : "/edit/rail.webp";
}

export function departmentLink(category: string) {
  return "/shop?category=" + encodeURIComponent(category.toLowerCase());
}
