import { calculateSAW } from '../services/sawEngine.js';

/**
 * GET /api/saw/calculate
 * Eksekusi perhitungan SAW & audit langkah matematis
 */
export async function calculate(req, res, next) {
  try {
    const result = await calculateSAW();

    if (!result.isValid) {
      return res.status(400).json({
        success: false,
        message: result.message
      });
    }

    return res.status(200).json({
      success: true,
      data: result
    });
  } catch (error) {
    next(error);
  }
}
