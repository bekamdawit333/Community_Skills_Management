import * as membersService from './members.service.js';

export async function listMembers(req, res) {
  return res.status(200).json(await membersService.listMembers(req.query));
}

export async function getMember(req, res) {
  const member = await membersService.getMemberProfile(Number(req.params.memberId));
  return res.status(200).json({ member });
}

export async function updateProfile(req, res) {
  const member = await membersService.updateOwnProfile(req.member, Number(req.params.memberId), req.body);
  return res.status(200).json({ member });
}

export async function addSkill(req, res) {
  const member = await membersService.addMemberSkill(Number(req.params.memberId), req.body);
  return res.status(200).json({ member });
}

export async function changeSkill(req, res) {
  const member = await membersService.changeMemberSkill(
    Number(req.params.memberId),
    Number(req.params.skillId),
    req.body.level,
  );
  return res.status(200).json({ member });
}

export async function removeSkill(req, res) {
  const member = await membersService.removeMemberSkill(
    Number(req.params.memberId),
    Number(req.params.skillId),
  );
  return res.status(200).json({ member });
}