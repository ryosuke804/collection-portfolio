import { create } from "zustand";
import type { SearchCategory } from "../services/snkrdunk";

interface SelectedProduct {
  snkrdunkId: string;
  name: string;
  setName: string;
  cardNumber: string;
  imageUrl: string | null;
  category: SearchCategory;
}

interface CardFormStore {
  selectedProduct: SelectedProduct | null;
  setSelectedProduct: (product: SelectedProduct) => void;
  clearSelectedProduct: () => void;
}

export const useCardFormStore = create<CardFormStore>((set) => ({
  selectedProduct: null,
  setSelectedProduct: (product) => set({ selectedProduct: product }),
  clearSelectedProduct: () => set({ selectedProduct: null }),
}));
