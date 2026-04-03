<template>
  <div class="chart-wrapper">
    <canvas ref="canvasRef" class="price-canvas"></canvas>
    <div v-if="hoveredPoint" class="chart-tooltip" :style="tooltipStyle">
      <span class="tooltip-price">
        ${{ hoveredPoint.price.toLocaleString(undefined, { 
          minimumFractionDigits: 2, 
          maximumFractionDigits: hoveredPoint.price < 1 ? 6 : 2 
        }) }}
      </span>
      <span class="tooltip-date">{{ hoveredPoint.date }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted, nextTick } from 'vue';

const props = defineProps<{
  prices: number[][];
  isPositive: boolean;
}>();

const canvasRef = ref<HTMLCanvasElement | null>(null);
const hoveredPoint = ref<{ x: number; y: number; price: number; date: string } | null>(null);
const hoveredIdx = ref<number | null>(null);

let resizeObserver: ResizeObserver | null = null;

// Keep tooltip above the dot, clamped so it doesn't overflow
const tooltipStyle = computed(() => {
  if (!hoveredPoint.value) return {};
  return {
    left: hoveredPoint.value.x + 'px',
    top: (hoveredPoint.value.y - 75) + 'px',
  };
});

const draw = () => {
  const canvas = canvasRef.value;
  if (!canvas || !props.prices || props.prices.length === 0) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  canvas.width = rect.width * dpr;
  canvas.height = rect.height * dpr;
  ctx.scale(dpr, dpr);

  const w = rect.width;
  const h = rect.height;
  const padding = { top: 20, bottom: 30, left: 10, right: 10 };

  const chartW = w - padding.left - padding.right;
  const chartH = h - padding.top - padding.bottom;

  const priceValues = props.prices.map(p => p[1]);
  const minPrice = Math.min(...priceValues);
  const maxPrice = Math.max(...priceValues);
  const priceRange = maxPrice - minPrice || 1;

  ctx.clearRect(0, 0, w, h);

  // Build path points
  const points: { x: number; y: number }[] = [];
  for (let i = 0; i < props.prices.length; i++) {
    const x = padding.left + (i / (props.prices.length - 1)) * chartW;
    const y = padding.top + chartH - ((priceValues[i] - minPrice) / priceRange) * chartH;
    points.push({ x, y });
  }

  const lineColor = props.isPositive ? '#3fb950' : '#ff6b6b';

  // Gradient fill under the line
  const gradientFill = ctx.createLinearGradient(0, padding.top, 0, h - padding.bottom);
  gradientFill.addColorStop(0, props.isPositive ? 'rgba(63, 185, 80, 0.15)' : 'rgba(255, 107, 107, 0.15)');
  gradientFill.addColorStop(1, 'rgba(0, 0, 0, 0)');

  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  for (let i = 1; i < points.length; i++) {
    ctx.lineTo(points[i].x, points[i].y);
  }
  ctx.lineTo(points[points.length - 1].x, h - padding.bottom);
  ctx.lineTo(points[0].x, h - padding.bottom);
  ctx.closePath();
  ctx.fillStyle = gradientFill;
  ctx.fill();

  // The line itself
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  for (let i = 1; i < points.length; i++) {
    ctx.lineTo(points[i].x, points[i].y);
  }
  ctx.strokeStyle = lineColor;
  ctx.lineWidth = 2;
  ctx.lineJoin = 'round';
  ctx.stroke();

  // Horizontal grid lines
  const gridLines = 4;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
  ctx.lineWidth = 1;
  for (let i = 1; i < gridLines; i++) {
    const y = padding.top + (chartH / gridLines) * i;
    ctx.beginPath();
    ctx.moveTo(padding.left, y);
    ctx.lineTo(w - padding.right, y);
    ctx.stroke();
  }

  // ===== HOVER OVERLAY (Steam-style) =====
  if (hoveredIdx.value !== null && hoveredIdx.value >= 0 && hoveredIdx.value < points.length) {
    const hx = points[hoveredIdx.value].x;
    const hy = points[hoveredIdx.value].y;

    // Vertical dashed line from top to bottom
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(hx, padding.top);
    ctx.lineTo(hx, h - padding.bottom);
    ctx.stroke();
    ctx.restore();

    // Outer glow ring
    ctx.beginPath();
    ctx.arc(hx, hy, 10, 0, Math.PI * 2);
    ctx.fillStyle = props.isPositive ? 'rgba(63, 185, 80, 0.15)' : 'rgba(255, 107, 107, 0.15)';
    ctx.fill();

    // White outer circle
    ctx.beginPath();
    ctx.arc(hx, hy, 6, 0, Math.PI * 2);
    ctx.fillStyle = '#0d1117';
    ctx.fill();
    ctx.strokeStyle = lineColor;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Colored inner dot
    ctx.beginPath();
    ctx.arc(hx, hy, 3, 0, Math.PI * 2);
    ctx.fillStyle = lineColor;
    ctx.fill();
  }
};

const handleMouseMove = (e: MouseEvent) => {
  const canvas = canvasRef.value;
  if (!canvas || !props.prices || props.prices.length === 0) return;

  const rect = canvas.getBoundingClientRect();
  const mouseX = e.clientX - rect.left;
  const padding = { left: 10, right: 10 };
  const chartW = rect.width - padding.left - padding.right;

  const ratio = (mouseX - padding.left) / chartW;
  const idx = Math.max(0, Math.min(props.prices.length - 1, Math.round(ratio * (props.prices.length - 1))));

  const priceValues = props.prices.map(p => p[1]);
  const minPrice = Math.min(...priceValues);
  const maxPrice = Math.max(...priceValues);
  const priceRange = maxPrice - minPrice || 1;

  const chartH = rect.height - 50;
  const x = padding.left + (idx / (props.prices.length - 1)) * chartW;
  const y = 20 + chartH - ((priceValues[idx] - minPrice) / priceRange) * chartH;

  const timestamp = props.prices[idx][0];
  const date = new Date(timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });

  hoveredIdx.value = idx;
  hoveredPoint.value = { x, y, price: priceValues[idx], date };

  // Redraw canvas so the dot + crosshair appear
  draw();
};

const handleMouseLeave = () => {
  hoveredIdx.value = null;
  hoveredPoint.value = null;
  draw();
};

onMounted(() => {
  const canvas = canvasRef.value;
  if (canvas) {
    canvas.addEventListener('mousemove', handleMouseMove);
    canvas.addEventListener('mouseleave', handleMouseLeave);

    resizeObserver = new ResizeObserver(() => {
      draw();
    });
    resizeObserver.observe(canvas.parentElement!);
  }
  nextTick(draw);
});

onUnmounted(() => {
  const canvas = canvasRef.value;
  if (canvas) {
    canvas.removeEventListener('mousemove', handleMouseMove);
    canvas.removeEventListener('mouseleave', handleMouseLeave);
  }
  resizeObserver?.disconnect();
});

watch(() => props.prices, () => nextTick(draw), { deep: true });
</script>

<style scoped>
.chart-wrapper {
  position: relative;
  width: 100%;
  height: 300px;
  cursor: crosshair;
}

.price-canvas {
  width: 100%;
  height: 100%;
  display: block;
}

.chart-tooltip {
  position: absolute;
  transform: translateX(-50%);
  background: rgba(22, 27, 34, 0.95);
  border: 1px solid var(--panel-border);
  border-radius: 10px;
  padding: 8px 14px;
  pointer-events: none;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  z-index: 10;
  backdrop-filter: blur(8px);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.4);
}

.tooltip-price {
  font-weight: 700;
  font-size: 14px;
  color: var(--text-primary);
}

.tooltip-date {
  font-size: 11px;
  color: var(--text-secondary);
}
</style>
