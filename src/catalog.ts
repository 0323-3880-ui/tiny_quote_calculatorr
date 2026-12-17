export interface Product {
  id: string;
  name: string;
  unitPriceCents: number;
}

export const PRODUCTS: Product[] = [
  { id: 'notebook', name: 'Pocket Notebook', unitPriceCents: 450 },
  { id: 'pen', name: 'Gel Pen', unitPriceCents: 175 },
  { id: 'mug', name: 'Ceramic Mug', unitPriceCents: 950 },
  { id: 'tote', name: 'Canvas Tote Bag', unitPriceCents: 1_250 },
  { id: 'hoodie', name: 'Pullover Hoodie', unitPriceCents: 3_500 },
  { id: 'bottle', name: 'Insulated Bottle', unitPriceCents: 2_400 },
];
