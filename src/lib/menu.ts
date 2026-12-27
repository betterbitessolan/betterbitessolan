import bb1 from "@/assets/menu/bb1.jpg.asset.json";
import bb2 from "@/assets/menu/bb2.jpg.asset.json";
import bb3 from "@/assets/menu/bb3.jpg.asset.json";
import bb4 from "@/assets/menu/bb4.jpg.asset.json";
import bb5 from "@/assets/menu/bb5.jpg.asset.json";
import bb6 from "@/assets/menu/bb6.jpg.asset.json";
import bb7 from "@/assets/menu/bb7.jpg.asset.json";
import bb8 from "@/assets/menu/bb8.jpg.asset.json";
import bb9 from "@/assets/menu/bb9.jpg.asset.json";
import bb10 from "@/assets/menu/bb10.jpg.asset.json";
import bb11 from "@/assets/menu/bb11.jpg.asset.json";
import bb12 from "@/assets/menu/bb12.jpg.asset.json";
import avocadoSandwich from "@/assets/menu/jumbo-avocado-sandwich.webp.asset.json";
import paneerSandwich from "@/assets/menu/jumbo-paneer-sandwich.webp.asset.json";
import cornSandwich from "@/assets/menu/jumbo-veg-corn-sandwich.webp.asset.json";
import paneerWrap from "@/assets/menu/paneer-crunch-wrap.webp.asset.json";
import cornWrap from "@/assets/menu/veg-corn-burst-wrap.webp.asset.json";

export type Category = "Bowls" | "Rice cakes" | "Sandwiches" | "Subs" | "Wraps" | "Combos";

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: Category;
  image: string;
  options?: string[] | undefined; // required single choice
  kcal?: number | null;
  protein?: number | null;
  carbs?: number | null;
  fat?: number | null;
}

export const NEW_MENU_ITEMS: MenuItem[] = [
  { id: "jumbo-organic-avocado-sandwich", name: "Jumbo Organic Avocado Sandwich", category: "Sandwiches", price: 240, image: avocadoSandwich.url, description: "Organic avocado spread, lettuce, tomato and red onion on grilled multigrain bread.", kcal: 460, protein: 13, carbs: 52, fat: 22 },
  { id: "jumbo-paneer-crunch-sandwich", name: "Jumbo Paneer Crunch Sandwich", category: "Sandwiches", price: 200, image: paneerSandwich.url, description: "Grilled paneer cubes, bell peppers, lettuce and creamy sauce.", kcal: 540, protein: 26, carbs: 48, fat: 27 },
  { id: "jumbo-veg-corn-delight-sandwich", name: "Jumbo Veg & Corn Delight Sandwich", category: "Sandwiches", price: 200, image: cornSandwich.url, description: "Sweet corn, bell peppers, onion, lettuce and creamy sauce.", kcal: 460, protein: 15, carbs: 62, fat: 17 },
  { id: "paneer-crunch-wrap", name: "Paneer Crunch Wrap", category: "Wraps", price: 160, image: paneerWrap.url, description: "A vegetarian wrap with paneer and crunchy vegetables.", kcal: 430, protein: 20, carbs: 42, fat: 20 },
  { id: "veg-corn-burst-wrap", name: "Veg & Corn Burst Wrap", category: "Wraps", price: 130, image: cornWrap.url, description: "A vegetarian wrap with sweet corn and vegetables.", kcal: 360, protein: 11, carbs: 50, fat: 12 },
];

export const MENU: MenuItem[] = [
  ...NEW_MENU_ITEMS,
  { id: "protein-fruit-bowl", name: "Protein Fruit Bowl", category: "Bowls", price: 200, image: bb10.url, description: "Infused with granola, milk, banana, apple, strawberries, blueberries, peanut butter, almonds and chia seeds." },
  { id: "protein-oats-bowl", name: "Protein Oats Bowl", category: "Bowls", price: 200, image: bb9.url, description: "Rolled protein oats with protein powder, peanut butter, fresh fruits, and crunchy seeds and nuts." },
  { id: "protein-muesli-bowl", name: "Protein Muesli Bowl", category: "Bowls", price: 200, image: bb12.url, description: "A wholesome blend of protein-rich muesli, fresh seasonal fruits, banana, berries, crunchy nuts, chia seeds and milk." },
  { id: "muesli-bowl", name: "Muesli Bowl", category: "Bowls", price: 170, image: bb8.url, description: "Crunchy muesli with fresh fruits, seeds and milk/Greek yogurt.", options: ["Milk", "Greek Yogurt"] },
  { id: "overnight-oats", name: "Overnight Oats", category: "Bowls", price: 150, image: bb7.url, description: "Creamy oats soaked with milk, fruits, seeds and a touch of honey." },
  { id: "basic-fruit-bowl", name: "Basic Fruit Bowl", category: "Bowls", price: 140, image: bb11.url, description: "A refreshing mix of fresh seasonal fruits, including apple, banana, kiwi, strawberries, grapes, blueberries and pomegranate." },
  { id: "choc-protein-pb-rice-cake", name: "Chocolate Protein Peanut Butter Rice Cake", category: "Rice cakes", price: 150, image: bb6.url, description: "Rice cakes with chocolate peanut butter, nuts, seeds mix and a hint of honey." },
  { id: "banana-pb-rice-cake", name: "Banana Peanut Butter Rice Cake", category: "Rice cakes", price: 130, image: bb5.url, description: "Rice cakes with peanut butter, fresh bananas, nuts, seeds mix and a hint of honey." },
  { id: "layered-pb-rice-cake", name: "Layered Peanut Butter Rice Cake", category: "Rice cakes", price: 100, image: bb4.url, description: "Double layered crispy rice cakes with creamy peanut butter, nuts, seeds mix and honey." },
  { id: "choc-protein-pb-sandwich", name: "Chocolate Protein Peanut Butter Sandwich", category: "Sandwiches", price: 150, image: bb3.url, description: "Triple layered sandwich with chocolate peanut butter, fresh bananas, nuts, seeds mix, honey and protein powder. (Made with protein bread)" },
  { id: "banana-pb-sandwich", name: "Banana Peanut Butter Sandwich", category: "Sandwiches", price: 130, image: bb2.url, description: "Triple layered sandwich with peanut butter, fresh bananas, nuts, seeds mix and honey." },
  { id: "triple-layer-pb-sandwich", name: "Triple Layer Peanut Butter Sandwich", category: "Sandwiches", price: 100, image: bb1.url, description: "Triple layer sandwich paired with creamy peanut butter." },
];

export interface AddOn {
  id: string;
  name: string;
  price: number;
  protein?: number | null;
}

export const ADDONS: AddOn[] = [
  { id: "additional-strawberry", name: "Additional Strawberry", price: 20 },
  { id: "additional-blue-berry", name: "Additional Blue Berry", price: 35 },
  { id: "extra-pb", name: "Extra peanut butter", price: 30 },
  { id: "extra-fruits", name: "Extra fruits", price: 30 },
  { id: "extra-muesli", name: "Extra muesli", price: 30 },
  { id: "nuts-seeds", name: "Mixed nuts & seeds", price: 30 },
  { id: "chia", name: "Chia seeds", price: 20 },
  { id: "honey", name: "Honey", price: 20 },
];

export const WHATSAPP_NUMBER = "919317050565";
