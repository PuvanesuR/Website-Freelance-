const express = require('express');
const Project = require('../models/Project');
const { protect, restrictTo } = require('../middleware/auth');

const router = express.Router();

// GET /api/projects — list projects (public, with filters)
router.get('/', async (req, res) => {
  try {
    const { category, urgency, status, search } = req.query;
    const filter = {};
    if (category) filter.category = category;
    if (urgency)  filter.urgency  = urgency;
    filter.status = status || 'open';
    if (search)   filter.$text    = { $search: search };

    const projects = await Project.find(filter)
      .populate('client', 'name company avatar')
      .select('-bids')   // hide bids in list view
      .sort({ createdAt: -1 });

    res.json(projects);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/projects/:id — get one project with all bids
router.get('/:id', async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('client', 'name company avatar')
      .populate('bids.freelancer', 'name skills avatar hourlyRate');
    if (!project) return res.status(404).json({ error: 'Project not found' });
    res.json(project);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/projects — create project (clients only)
router.post('/', protect, restrictTo('client'), async (req, res) => {
  try {
    const project = await Project.create({ ...req.body, client: req.user._id });
    res.status(201).json(project);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// PATCH /api/projects/:id — update project (owner only)
router.patch('/:id', protect, restrictTo('client'), async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ error: 'Project not found' });
    if (project.client.toString() !== req.user._id.toString())
      return res.status(403).json({ error: 'Not your project' });

    Object.assign(project, req.body);
    await project.save();
    res.json(project);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// DELETE /api/projects/:id — delete project (owner only)
router.delete('/:id', protect, restrictTo('client'), async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ error: 'Project not found' });
    if (project.client.toString() !== req.user._id.toString())
      return res.status(403).json({ error: 'Not your project' });
    await project.deleteOne();
    res.json({ message: 'Project deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/projects/:id/bids — submit a bid (freelancers only)
router.post('/:id/bids', protect, restrictTo('freelancer'), async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ error: 'Project not found' });
    if (project.status !== 'open')
      return res.status(400).json({ error: 'Project is not open for bids' });

    const alreadyBid = project.bids.some(
      (b) => b.freelancer.toString() === req.user._id.toString()
    );
    if (alreadyBid)
      return res.status(400).json({ error: 'You have already bid on this project' });

    project.bids.push({ freelancer: req.user._id, ...req.body });
    await project.save();
    res.status(201).json({ message: 'Bid submitted', bidCount: project.bids.length });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// PATCH /api/projects/:id/bids/:bidId — accept or reject a bid (client only)
router.patch('/:id/bids/:bidId', protect, restrictTo('client'), async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ error: 'Project not found' });
    if (project.client.toString() !== req.user._id.toString())
      return res.status(403).json({ error: 'Not your project' });

    const bid = project.bids.id(req.params.bidId);
    if (!bid) return res.status(404).json({ error: 'Bid not found' });

    bid.status = req.body.status; // 'accepted' or 'rejected'
    if (req.body.status === 'accepted') project.status = 'in-progress';
    await project.save();
    res.json({ message: `Bid ${bid.status}`, project });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;
