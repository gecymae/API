const { Note } = require('../models');
const { sequelize } = require('../config/database');

const getNoteStats = async (req, res) => {
  try {
    const [totalNotes, pinnedNotes, archivedNotes] = await Promise.all([
      Note.count(),
      Note.count({ where: { isPinned: true } }),
      Note.count({ where: { isArchived: true } }),
    ]);

    const categoryCounts = await Note.findAll({
      attributes: [
        'category',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count'],
      ],
      group: ['category'],
      raw: true,
    });

    const priorityCounts = await Note.findAll({
      attributes: [
        'priority',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count'],
      ],
      group: ['priority'],
      raw: true,
    });

    res.json({
      success: true,
      data: {
        overview: {
          total: totalNotes,
          pinned: pinnedNotes,
          archived: archivedNotes,
          active: totalNotes - archivedNotes,
        },
        categories: categoryCounts,
        priorities: priorityCounts,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = { getNoteStats };

const bulkDeleteNotes = async (req, res) => {
  try {
    const { noteIds } = req.body;

    if (!Array.isArray(noteIds) || noteIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'noteIds array is required',
        example: { noteIds: ['uuid1', 'uuid2', 'uuid3'] },
      });
    }

    const deletedCount = await Note.destroy({
      where: {
        id: {
          [Op.in]: noteIds,
        },
      },
    });

    res.json({
      success: true,
      message: `${deletedCount} notes deleted successfully`,
      deletedCount,
      requestedCount: noteIds.length,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
