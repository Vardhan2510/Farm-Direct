const groupService = require('../services/groupService');
const { sendSuccess } = require('../utils/response');

class GroupController {
  async getGroups(req, res, next) {
    try {
      const groups = await groupService.getAllGroups(req.query);
      return sendSuccess(res, {
        statusCode: 200,
        message: 'Group buying pools retrieved successfully',
        data: groups
      });
    } catch (error) {
      next(error);
    }
  }

  async getGroupById(req, res, next) {
    try {
      const group = await groupService.getGroupById(req.params.id);
      if (!group) {
        return res.status(404).json({ success: false, message: 'Group order not found' });
      }
      return sendSuccess(res, {
        statusCode: 200,
        message: 'Group order details retrieved successfully',
        data: group
      });
    } catch (error) {
      next(error);
    }
  }

  async createGroup(req, res, next) {
    try {
      const group = await groupService.createGroup(req.body, req.user);
      return sendSuccess(res, {
        statusCode: 201,
        message: 'Group buying pool created successfully',
        data: group
      });
    } catch (error) {
      next(error);
    }
  }

  async joinGroup(req, res, next) {
    try {
      const result = await groupService.joinGroup(req.params.id, req.body, req.user);
      return sendSuccess(res, {
        statusCode: 200,
        message: 'Successfully pledged and joined group buying pool',
        data: result
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new GroupController();
