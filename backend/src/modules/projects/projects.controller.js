import * as projectsService from './projects.service.js';

export async function listProjects(req, res) {
  return res.status(200).json(await projectsService.listProjects(req.query));
}

export async function getProject(req, res) {
  const project = await projectsService.getProject(Number(req.params.projectId));
  return res.status(200).json({ project });
}

export async function createProject(req, res) {
  const project = await projectsService.createProject(req.member, req.body);
  return res.status(201).json({ project });
}

export async function updateProject(req, res) {
  const project = await projectsService.updateProject(Number(req.params.projectId), req.body);
  return res.status(200).json({ project });
}

export async function changeStatus(req, res) {
  const project = await projectsService.changeStatus(
    req.member,
    Number(req.params.projectId),
    req.body.status,
  );
  return res.status(200).json({ project });
}

export async function addRequiredSkill(req, res) {
  const project = await projectsService.addRequiredSkill(Number(req.params.projectId), req.body);
  return res.status(201).json({ project });
}

export async function changeRequiredSkill(req, res) {
  const project = await projectsService.changeRequiredSkillLevel(
    Number(req.params.projectId),
    Number(req.params.skillId),
    req.body.minLevel,
  );
  return res.status(200).json({ project });
}

export async function removeRequiredSkill(req, res) {
  const project = await projectsService.removeRequiredSkill(
    Number(req.params.projectId),
    Number(req.params.skillId),
  );
  return res.status(200).json({ project });
}

export async function deleteProject(req, res) {
  await projectsService.deleteProject(req.member, Number(req.params.projectId));
  return res.status(200).json({ message: 'Project deleted successfully' });
}