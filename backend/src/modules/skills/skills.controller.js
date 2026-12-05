import * as skillsService from './skills.service.js';

export async function listSkills(req, res) {
  return res.status(200).json(await skillsService.listSkills(req.query));
}

export async function getSkill(req, res) {
  return res.status(200).json({ skill: await skillsService.getSkill(Number(req.params.skillId)) });
}

export async function createSkill(req, res) {
  const skill = await skillsService.createSkill(req.member, req.body);
  return res.status(201).json({ skill });
}

export async function renameSkill(req, res) {
  const skill = await skillsService.renameSkill(req.member, Number(req.params.skillId), req.body.name);
  return res.status(200).json({ skill });
}

export async function deactivateSkill(req, res) {
  const skill = await skillsService.setSkillActive(req.member, Number(req.params.skillId), false);
  return res.status(200).json({ skill });
}

export async function reactivateSkill(req, res) {
  const skill = await skillsService.setSkillActive(req.member, Number(req.params.skillId), true);
  return res.status(200).json({ skill });
}

export async function deleteSkill(req, res) {
  await skillsService.deleteSkill(req.member, Number(req.params.skillId));
  return res.status(200).json({ message: 'Skill deleted successfully' });
}