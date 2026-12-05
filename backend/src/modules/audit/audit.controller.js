import * as auditService from './audit.service.js';

export async function listAuditEntries(req, res) {
  const filters = {
    ...req.query,
    from: req.query.from ? new Date(req.query.from) : undefined,
    to: req.query.to ? new Date(req.query.to) : undefined,
  };
  const result = await auditService.listAuditEntries(req.member, filters);
  return res.status(200).json(result);
}