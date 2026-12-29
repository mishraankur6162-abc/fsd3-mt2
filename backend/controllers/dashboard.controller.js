const { Item } = require('../models/Item');

// GET /api/dashboard
async function getDashboardStats(req, res, next) {
  try {
    const [summary] = await Item.aggregate([
      {
        $group: {
          _id: null,
          totalReports: { $sum: 1 },
          lostItems: {
            $sum: { $cond: [{ $eq: ['$reportType', 'Lost'] }, 1, 0] },
          },
          foundItems: {
            $sum: { $cond: [{ $eq: ['$reportType', 'Found'] }, 1, 0] },
          },
          openReports: {
            $sum: { $cond: [{ $eq: ['$status', 'Open'] }, 1, 0] },
          },
          returnedItems: {
            $sum: { $cond: [{ $eq: ['$status', 'Returned'] }, 1, 0] },
          },
        },
      },
    ]);

    return res.status(200).json({
      totalReports: summary ? Number(summary.totalReports) : 0,
      lostItems: summary ? Number(summary.lostItems) : 0,
      foundItems: summary ? Number(summary.foundItems) : 0,
      openReports: summary ? Number(summary.openReports) : 0,
      returnedItems: summary ? Number(summary.returnedItems) : 0,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getDashboardStats,
};
