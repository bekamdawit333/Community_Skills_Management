import * as teamsService from './teams.service.js';

export async function getTeam(req, res) {
  return res.status(200).json(await teamsService.getTeam(Number(req.params.projectId)));
}

export async function setRoleTitle(req, res) {
  const result = await teamsService.setRoleTitle(
    Number(req.params.projectId),
    Number(req.params.memberId),
    req.body.roleTitle,
  );
  return res.status(200).json(result);
}

export async function removeMember(req, res) {
  const result = await teamsService.removeMember(
    req.member,
    Number(req.params.projectId),
    Number(req.params.memberId),
    req.body.reason,
  );
  return res.status(200).json(result);
}

export async function leave(req, res) {
  await teamsService.leaveProject(req.member, Number(req.params.projectId), req.body?.reason);
  return res.status(200).json({ message: 'You have left the project' });
}

export async function handOver(req, res) {
  const result = await teamsService.handOverLeadership(
    req.member,
    Number(req.params.projectId),
    req.body.newLeadId,
  );
  return res.status(200).json(result);
}