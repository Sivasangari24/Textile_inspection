/**
 * Calculates ASTM D5430 4-Point Fabric Inspection penalty points and Pass/Fail verdict.
 *
 * Defect length categories:
 * - 1 Point:  <= 3 inches
 * - 2 Points: > 3 to 6 inches
 * - 3 Points: > 6 to 9 inches
 * - 4 Points: > 9 inches (or major holes/tears)
 *
 * Points per 100 sq. yards = (Total Penalty Points * 3600) / (Inspected Length in Yards * Fabric Width in Inches)
 */
function calculateASTMFourPoint(params) {
  const lengthMeters = Number(params.fabricLengthInspected) || 0;
  const widthInches = Number(params.fabricWidthInches) || 58;
  const d1 = Math.max(0, Number(params.defects1Pt) || 0);
  const d2 = Math.max(0, Number(params.defects2Pt) || 0);
  const d3 = Math.max(0, Number(params.defects3Pt) || 0);
  const d4 = Math.max(0, Number(params.defects4Pt) || 0);

  const totalPenaltyPoints = d1 * 1 + d2 * 2 + d3 * 3 + d4 * 4;

  // Convert meters to yards (1 meter = 1.0936133 yards)
  const lengthYards = lengthMeters * 1.0936133;
  const fourPointScore =
    lengthYards > 0 && widthInches > 0
      ? Math.round(((totalPenaltyPoints * 3600) / (lengthYards * widthInches)) * 10) / 10
      : 0;

  const maxAllowedScore = Number(params.maxAllowedScore) || 28;
  const maxShrinkageLimit = Number(params.maxShrinkageLimit) || 3.0;
  const minColorFastnessLimit = Number(params.minColorFastnessLimit) || 3.5;

  const shrinkage = Number(params.shrinkagePercent) || 0;
  const colorFastness = Number(params.colorFastness) || 5;

  const passesScore = fourPointScore <= maxAllowedScore;
  const passesShrinkage = shrinkage <= maxShrinkageLimit;
  const passesFastness = colorFastness >= minColorFastnessLimit;

  const calculatedResult = passesScore && passesShrinkage && passesFastness ? 'Pass' : 'Fail';

  return {
    totalPenaltyPoints,
    fourPointScore,
    maxAllowedScore,
    maxShrinkageLimit,
    minColorFastnessLimit,
    calculatedResult,
  };
}

module.exports = { calculateASTMFourPoint };
