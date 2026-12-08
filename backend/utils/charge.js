// charge = Rs 50 + Rs 20 x weightKg; x1.5 for express; rounded to nearest rupee
function calculateCharge(weightKg, serviceType) {
  const base = 50 + 20 * weightKg;
  const total = serviceType === 'express' ? base * 1.5 : base;
  return Math.round(total);
}

module.exports = { calculateCharge };
