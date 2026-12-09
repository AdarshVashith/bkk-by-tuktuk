export type ExperienceCategoryId =
  | "all"
  | "day-tour"
  | "night-tour"
  | "shell-shuan-shim"
  | "michelin-food";

export interface CategoryMeta {
  id: Exclude<ExperienceCategoryId, "all">;
  badgeVariant: "orange" | "purple" | "teal" | "yellow";
  image: string;
  anchor: string;
}

export const experienceCategories: CategoryMeta[] = [
  {
    id: "day-tour",
    badgeVariant: "orange",
    image: "/images/experiences/day-tour.jpg",
    anchor: "#day-tours",
  },
  {
    id: "night-tour",
    badgeVariant: "purple",
    image: "/images/experiences/night-tour.jpg",
    anchor: "#night-tours",
  },
  {
    id: "shell-shuan-shim",
    badgeVariant: "teal",
    image: "/images/food/shell-shuan-shim.jpg",
    anchor: "#food-tours",
  },
  {
    id: "michelin-food",
    badgeVariant: "yellow",
    image: "/images/food/michelin-food.jpg",
    anchor: "#michelin-tours",
  },
];
