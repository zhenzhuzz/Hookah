
import { Product } from './types';
import productsData from './products.json';

// 产品数据 - 从 JSON 文件导入
export const PRODUCTS: Product[] = productsData as Product[];

// 3D 模型 fallback（如果没有真实模型时使用）
export const FALLBACK_MODEL_URL = "https://modelviewer.dev/shared-assets/models/Astronaut.glb";
