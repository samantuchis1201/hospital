const env = require('../config/env');

function round2(n) {
  return Math.round((Number(n) + Number.EPSILON) * 100) / 100;
}

/**
 * Calcula el desglose completo de precio en MXN:
 * - Precio base de la especialidad
 * - Descuento automático del 15% por pagar en línea
 * - Descuento adicional por cupón válido (porcentaje o monto fijo)
 */
function calculateQuote({ basePriceMxn, paymentMethod = 'online', coupon = null }) {
  const base = round2(basePriceMxn);
  const onlinePct = paymentMethod === 'online' ? env.ONLINE_DISCOUNT_PERCENT : 0;
  const onlineDiscount = round2(base * (onlinePct / 100));
  const afterOnline = round2(base - onlineDiscount);

  let couponDiscount = 0;
  let couponApplied = null;
  let couponError = null;

  if (coupon) {
    const expired = coupon.expires_at && new Date(coupon.expires_at) < new Date();
    const maxed = coupon.max_uses && Number(coupon.current_uses || 0) >= Number(coupon.max_uses);
    if (!coupon.active || expired || maxed) {
      couponError = 'El cupón ha expirado o alcanzó su límite de usos.';
    } else {
      if (coupon.discount_type === 'percent') {
        couponDiscount = round2(afterOnline * (Number(coupon.discount_value) / 100));
      } else {
        couponDiscount = round2(Math.min(afterOnline, Number(coupon.discount_value)));
      }
      couponApplied = {
        code: coupon.code,
        description: coupon.description,
        discount_type: coupon.discount_type,
        discount_value: Number(coupon.discount_value),
      };
    }
  }

  const total = round2(Math.max(100, afterOnline - couponDiscount));
  return {
    currency: 'MXN',
    base_price_mxn: base,
    online_discount_percent: onlinePct,
    online_discount_mxn: onlineDiscount,
    coupon_applied: couponApplied,
    coupon_discount_mxn: couponDiscount,
    coupon_error: couponError,
    total_mxn: total,
  };
}

module.exports = { calculateQuote };
