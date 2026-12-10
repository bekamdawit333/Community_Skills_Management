import * as authService from './auth.service.js';

export async function register(req, res) {
  const member = await authService.register(req.body);
  return res.status(201).json({ member });
}

export async function signIn(req, res) {
  const result = await authService.signIn(req.body);
  return res.status(200).json(result);
}

export async function signOut(req, res) {
  await authService.signOut(req.session.id);
  return res.status(200).json({ message: 'Signed out successfully' });
}

export async function renewSession(req, res) {
  const result = await authService.renewSession(req.get('authorization'));
  return res.status(200).json(result);
}

export async function changePassword(req, res) {
  await authService.changePassword(req.member.id, req.session.id, req.body);
  return res.status(200).json({ message: 'Password changed successfully' });
}

export function getCurrentMember(req, res) {
  return res.status(200).json({ member: req.member });
}

export async function changeMemberRole(req, res) {
  const member = await authService.changeMemberRole(
    req.member,
    Number(req.params.memberId),
    req.body.systemRole,
  );
  return res.status(200).json({ member });
}

export async function setMemberStatus(req, res) {
  const member = await authService.setMemberStatus(
    req.member,
    Number(req.params.memberId),
    req.body.isActive,
  );
  return res.status(200).json({ member });
}