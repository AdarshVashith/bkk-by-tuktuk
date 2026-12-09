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
    image: "/images/experiences/day-tour.svg",
    anchor: "#day-tours",
  },
  {
    id: "night-tour",
    badgeVariant: "purple",
    image: "/images/experiences/night-tour.svg",
    anchor: "#night-tours",
  },
  {
    id: "shell-shuan-shim",
    badgeVariant: "teal",
    image: "/images/food/shell-shuan-shim.svg",
    anchor: "#food-tours",
  },
  {
    id: "michelin-food",
    badgeVariant: "yellow",
    image: "/images/food/michelin-food.svg",
    anchor: "#michelin-tours",
  },
];
