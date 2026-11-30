const express = require('express');
const repo = require('../db/repository');
const { authenticate, authorizeRoles } = require('../middlewares/auth');

const router = express.Router();

router.use(authenticate, authorizeRoles('admin'));

// Dashboard analítico con métricas y series para gráficas
router.get('/analytics', async (_req, res, next) => {
  try {
    const [cat, apts, coupons, inv] = await Promise.all([
      repo.getCatalog(),
      repo.listAppointments(),
      repo.listCoupons(),
      repo.listInventory(),
    ]);
    const enriched = await repo.enrichAppointments(apts);
    const activeApts = enriched.filter(a => a.status !== 'cancelada');
    const paidApts = activeApts.filter(a => a.payment_status === 'pagado');

    const totalRevenue = paidApts.reduce((s, a) => s + Number(a.total_mxn || 0), 0);
    const onlineDiscountGiven = activeApts.reduce((s, a) => s + Number(a.online_discount_mxn || 0), 0);

    const byHospital = cat.hospitals.map(h => {
      const list = activeApts.filter(a => a.hospital_id === h.id);
      const rev = list.filter(a => a.payment_status === 'pagado').reduce((s, a) => s + Number(a.total_mxn || 0), 0);
      return { name: h.zone, citas: list.length, ingresos: Math.round(rev) };
    });

    const bySpecialty = cat.specialties
      .map(sp => ({
        name: sp.name,
        citas: activeApts.filter(a => a.specialty_id === sp.id).length,
      }))
      .filter(x => x.citas > 0)
      .sort((a, b) => b.citas - a.citas);

    res.json({
      kpis: {
        total_hospitals: cat.hospitals.length,
        total_specialties: cat.specialties.length,
        total_doctors: cat.doctors.length,
        total_appointments: activeApts.length,
        paid_appointments: paidApts.length,
        total_revenue_mxn: Math.round(totalRevenue * 100) / 100,
        online_discount_given_mxn: Math.round(onlineDiscountGiven * 100) / 100,
        low_stock_alerts: inv.filter(i => i.quantity < i.min_stock).length,
      },
      charts: {
        by_hospital: byHospital,
        by_specialty: bySpecialty,
      },
      recent_appointments: enriched.slice().reverse().slice(0, 25),
      coupons,
    });
  } catch (err) {
    next(err);
  }
});

// CRUD de cupones de descuento
router.get('/coupons', async (_req, res, next) => {
  try {
    res.json({ coupons: await repo.listCoupons() });
  } catch (err) {
    next(err);
  }
});

router.post('/coupons', async (req, res, next) => {
  try {
    const { code, description, discount_type, discount_value, max_uses, expires_at } = req.body || {};
    if (!code || !discount_value) {
      return res.status(400).json({ error: 'Código y valor de descuento son obligatorios.' });
    }
    const created = await repo.createCoupon({
      code,
      description,
      discount_type: discount_type === 'fixed' ? 'fixed' : 'percent',
      discount_value: Number(discount_value),
      max_uses: Number(max_uses || 100),
      expires_at,
    });
    res.status(201).json({ coupon: created });
  } catch (err) {
    next(err);
  }
});

router.patch('/coupons/:id', async (req, res, next) => {
  try {
    const updated = await repo.updateCoupon(req.params.id, req.body || {});
    res.json({ coupon: updated });
  } catch (err) {
    next(err);
  }
});

router.delete('/coupons/:id', async (req, res, next) => {
  try {
    await repo.deleteCoupon(req.params.id);
    res.json({ deleted: true });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
