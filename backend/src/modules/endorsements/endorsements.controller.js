import * as endorsementsService from './endorsements.service.js';

export async function endorse(req, res) {
  const endorsement = await endorsementsService.endorseSkill(req.member.id, req.body);
  return res.status(201).json({ endorsement });
}

export async function withdraw(req, res) {
  await endorsementsService.withdrawEndorsement(
    req.member.id,
    Number(req.params.memberId),
    Number(req.params.skillId),
  );
  return res.status(200).json({ message: 'Endorsement withdrawn successfully' });
}

export async function list(req, res) {
  const result = await endorsementsService.listEndorsements(
    Number(req.params.memberId),
    Number(req.params.skillId),
  );
  return res.status(200).json(result);
}