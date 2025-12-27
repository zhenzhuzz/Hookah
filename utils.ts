import { Order, OrderStatus, TrackingEvent, CartItem, ShippingAddress } from './types';
import { PRODUCTS } from './constants';

/**
 * 生成唯一ID
 */
export function generateId(): string {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
}

/**
 * 生成订单号
 */
export function generateOrderNumber(): string {
  const prefix = 'ART';
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `${prefix}-${timestamp}-${random}`;
}

/**
 * 生成物流单号
 */
export function generateTrackingNumber(): string {
  const prefix = '1Z';
  const random = Array.from({ length: 16 }, () =>
    Math.random().toString(36).charAt(2).toUpperCase()
  ).join('');
  return `${prefix}${random}`;
}

/**
 * 订单状态顺序
 */
const STATUS_ORDER: OrderStatus[] = [
  'processing',
  'shipped',
  'in_transit',
  'out_for_delivery',
  'delivered'
];

/**
 * 生成随机的物流历史
 */
function generateTrackingHistory(currentStatus: OrderStatus, createdAt: Date): TrackingEvent[] {
  const history: TrackingEvent[] = [];
  const currentIndex = STATUS_ORDER.indexOf(currentStatus);
  const locations = [
    'Shenzhen, China',
    'Hong Kong Hub',
    'Los Angeles, CA',
    'Phoenix, AZ',
    'Local Delivery Center'
  ];

  const descriptions: Record<OrderStatus, { en: string; zh: string }> = {
    processing: {
      en: 'Order is being prepared',
      zh: '订单正在准备中'
    },
    shipped: {
      en: 'Package has been shipped',
      zh: '包裹已发货'
    },
    in_transit: {
      en: 'Package arrived at transit hub',
      zh: '包裹已到达中转站'
    },
    out_for_delivery: {
      en: 'Package is out for delivery',
      zh: '包裹正在派送中'
    },
    delivered: {
      en: 'Package has been delivered',
      zh: '包裹已签收'
    }
  };

  for (let i = 0; i <= currentIndex; i++) {
    const status = STATUS_ORDER[i];
    const hoursAgo = (currentIndex - i) * 24 + Math.random() * 12;
    const timestamp = new Date(Date.now() - hoursAgo * 60 * 60 * 1000);

    history.push({
      status,
      timestamp,
      location: locations[i],
      description: descriptions[status]
    });
  }

  return history.reverse(); // 最新的在前
}

/**
 * 生成模拟订单
 */
export function generateMockOrder(): Order {
  // 随机选择1-3个产品
  const numItems = Math.floor(Math.random() * 3) + 1;
  const shuffled = [...PRODUCTS].sort(() => Math.random() - 0.5);
  const selectedProducts = shuffled.slice(0, numItems);

  const items: CartItem[] = selectedProducts.map(product => ({
    ...product,
    quantity: Math.floor(Math.random() * 2) + 1
  }));

  // 随机状态
  const statusIndex = Math.floor(Math.random() * STATUS_ORDER.length);
  const status = STATUS_ORDER[statusIndex];

  // 随机日期（1-7天前创建）
  const daysAgo = Math.floor(Math.random() * 7) + 1;
  const createdAt = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000);

  // 预计送达（创建后7-14天）
  const deliveryDays = Math.floor(Math.random() * 7) + 7;
  const estimatedDelivery = new Date(createdAt.getTime() + deliveryDays * 24 * 60 * 60 * 1000);

  // 计算金额
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shipping = subtotal >= 500 ? 0 : 25;
  const tax = Math.round(subtotal * 0.08 * 100) / 100;
  const total = subtotal + shipping + tax;

  // 随机地址
  const addresses: ShippingAddress[] = [
    {
      firstName: 'John',
      lastName: 'Doe',
      email: 'john.doe@email.com',
      phone: '+1 (555) 123-4567',
      address: '123 Main Street, Apt 4B',
      city: 'New York',
      state: 'NY',
      zipCode: '10001',
      country: 'United States'
    },
    {
      firstName: 'Emma',
      lastName: 'Wilson',
      email: 'emma.w@email.com',
      phone: '+1 (555) 987-6543',
      address: '456 Oak Avenue',
      city: 'Los Angeles',
      state: 'CA',
      zipCode: '90001',
      country: 'United States'
    },
    {
      firstName: '张',
      lastName: '伟',
      email: 'zhangwei@email.com',
      phone: '+86 138 8888 8888',
      address: '北京市朝阳区建国路88号',
      city: '北京',
      state: '北京市',
      zipCode: '100022',
      country: '中国'
    }
  ];

  const shippingAddress = addresses[Math.floor(Math.random() * addresses.length)];

  return {
    id: generateId(),
    orderNumber: generateOrderNumber(),
    createdAt,
    items,
    shippingAddress,
    subtotal,
    shipping,
    tax,
    total,
    status,
    trackingNumber: generateTrackingNumber(),
    estimatedDelivery,
    trackingHistory: generateTrackingHistory(status, createdAt)
  };
}

/**
 * 礼花粒子类
 */
interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  life: number;
  decay: number;
  shape: 'circle' | 'rect' | 'star';
}

/**
 * 触发礼花特效
 */
export function triggerConfetti(canvas: HTMLCanvasElement): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const particles: Particle[] = [];
  const colors = ['#C5A47E', '#FFD700', '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7'];

  // 创建粒子
  const centerX = canvas.width / 2;
  const centerY = canvas.height / 2;

  for (let i = 0; i < 150; i++) {
    const angle = Math.random() * Math.PI * 2;
    const velocity = Math.random() * 15 + 5;
    const shapes: ('circle' | 'rect' | 'star')[] = ['circle', 'rect', 'star'];

    particles.push({
      x: centerX,
      y: centerY,
      vx: Math.cos(angle) * velocity,
      vy: Math.sin(angle) * velocity - Math.random() * 5,
      color: colors[Math.floor(Math.random() * colors.length)],
      size: Math.random() * 8 + 4,
      life: 1,
      decay: Math.random() * 0.015 + 0.005,
      shape: shapes[Math.floor(Math.random() * shapes.length)]
    });
  }

  // 动画函数
  function animate() {
    ctx!.clearRect(0, 0, canvas.width, canvas.height);

    let hasAlive = false;

    particles.forEach(p => {
      if (p.life <= 0) return;
      hasAlive = true;

      // 更新位置
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.3; // 重力
      p.vx *= 0.99; // 阻力
      p.life -= p.decay;

      // 绘制
      ctx!.save();
      ctx!.globalAlpha = p.life;
      ctx!.fillStyle = p.color;
      ctx!.translate(p.x, p.y);
      ctx!.rotate(p.life * Math.PI * 2);

      if (p.shape === 'circle') {
        ctx!.beginPath();
        ctx!.arc(0, 0, p.size / 2, 0, Math.PI * 2);
        ctx!.fill();
      } else if (p.shape === 'rect') {
        ctx!.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
      } else {
        // 五角星
        drawStar(ctx!, 0, 0, 5, p.size / 2, p.size / 4);
        ctx!.fill();
      }

      ctx!.restore();
    });

    if (hasAlive) {
      requestAnimationFrame(animate);
    }
  }

  animate();
}

/**
 * 绘制五角星
 */
function drawStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  spikes: number,
  outerRadius: number,
  innerRadius: number
) {
  let rot = Math.PI / 2 * 3;
  const step = Math.PI / spikes;

  ctx.beginPath();
  ctx.moveTo(cx, cy - outerRadius);

  for (let i = 0; i < spikes; i++) {
    ctx.lineTo(cx + Math.cos(rot) * outerRadius, cy + Math.sin(rot) * outerRadius);
    rot += step;
    ctx.lineTo(cx + Math.cos(rot) * innerRadius, cy + Math.sin(rot) * innerRadius);
    rot += step;
  }

  ctx.lineTo(cx, cy - outerRadius);
  ctx.closePath();
}

/**
 * 格式化日期
 */
export function formatDate(date: Date, lang: 'en' | 'zh'): string {
  if (lang === 'zh') {
    return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`;
  }
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
}

/**
 * 格式化时间
 */
export function formatDateTime(date: Date, lang: 'en' | 'zh'): string {
  if (lang === 'zh') {
    return `${date.getMonth() + 1}月${date.getDate()}日 ${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
  }
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

/**
 * 格式化信用卡号
 */
export function formatCardNumber(value: string): string {
  const cleaned = value.replace(/\D/g, '');
  const groups = cleaned.match(/.{1,4}/g);
  return groups ? groups.join(' ') : cleaned;
}

/**
 * 格式化过期日期
 */
export function formatExpiryDate(value: string): string {
  const cleaned = value.replace(/\D/g, '');
  if (cleaned.length >= 2) {
    return cleaned.slice(0, 2) + '/' + cleaned.slice(2, 4);
  }
  return cleaned;
}

/**
 * 获取卡片类型
 */
export function getCardType(cardNumber: string): 'visa' | 'mastercard' | 'amex' | 'unknown' {
  const cleaned = cardNumber.replace(/\D/g, '');
  if (cleaned.startsWith('4')) return 'visa';
  if (cleaned.startsWith('5') || cleaned.startsWith('2')) return 'mastercard';
  if (cleaned.startsWith('3')) return 'amex';
  return 'unknown';
}
