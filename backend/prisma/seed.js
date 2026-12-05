import 'dotenv/config';
import bcrypt from 'bcryptjs';
import {
  AuditAction,
  JoinRequestStatus,
  PrismaClient,
  ProficiencyLevel,
  ProjectRole,
  ProjectStatus,
  SystemRole,
} from '../src/generated/prisma/index.js';

const prisma = new PrismaClient();

function normalizeNameKey(name) {
  return name.trim().replace(/\s+/g, ' ').toLowerCase();
}

async function seedMembers(passwordHash) {
  const adminEmail = String(process.env.SEED_ADMIN_EMAIL || 'admin@community.local')
    .trim()
    .toLowerCase();
  const adminName = String(process.env.SEED_ADMIN_NAME || 'System Administrator')
    .trim()
    .replace(/\s+/g, ' ');
  const memberInputs = [
    {
      fullName: adminName,
      email: adminEmail,
      systemRole: SystemRole.ADMIN,
      department: 'Computer Science',
      yearOfStudy: 4,
      biography: 'Platform administrator overseeing community skills and projects.',
    },
    {
      fullName: 'Alice Johnson',
      email: 'alice@community.local',
      systemRole: SystemRole.MEMBER,
      department: 'Software Engineering',
      yearOfStudy: 3,
      biography: 'Full-stack developer interested in APIs and distributed systems.',
    },
    {
      fullName: 'Bob Smith',
      email: 'bob@community.local',
      systemRole: SystemRole.MEMBER,
      department: 'Computer Science',
      yearOfStudy: 2,
      biography: 'Frontend engineer focused on accessible UI and design systems.',
    },
    {
      fullName: 'Carol Lee',
      email: 'carol@community.local',
      systemRole: SystemRole.MEMBER,
      department: 'Data Science',
      yearOfStudy: 4,
      biography: 'Database and analytics enthusiast.',
    },
  ];

  const members = {};
  for (const data of memberInputs) {
    const member = await prisma.member.upsert({
      where: { email: data.email },
      update: {},
      create: {
        ...data,
        passwordHash,
        isActive: true,
      },
    });
    members[data.email] = member;
  }

  const admin = members[adminEmail];
  if (!admin.isActive || admin.systemRole !== SystemRole.ADMIN) {
    throw new Error('The configured seed administrator must be an active administrator');
  }
  return { members, admin };
}

async function seedSkills() {
  const skillInputs = [
    { name: 'Node.js', category: 'Backend' },
    { name: 'PostgreSQL', category: 'Database' },
    { name: 'React', category: 'Frontend' },
    { name: 'TypeScript', category: 'Language' },
    { name: 'Docker', category: 'DevOps' },
    { name: 'UI/UX Design', category: 'Design' },
  ];

  const skills = {};
  for (const { name, category } of skillInputs) {
    const nameKey = normalizeNameKey(name);
    const skill = await prisma.skill.upsert({
      where: { nameKey },
      update: {},
      create: {
        name,
        nameKey,
        category,
        isActive: true,
      },
    });
    skills[nameKey] = skill;
  }

  return skills;
}

async function seedMemberSkills(members, skills) {
  const entries = [
    { email: 'alice@community.local', skill: 'node.js', level: ProficiencyLevel.ADVANCED },
    { email: 'alice@community.local', skill: 'postgresql', level: ProficiencyLevel.INTERMEDIATE },
    { email: 'bob@community.local', skill: 'react', level: ProficiencyLevel.ADVANCED },
    { email: 'bob@community.local', skill: 'typescript', level: ProficiencyLevel.INTERMEDIATE },
    { email: 'bob@community.local', skill: 'ui/ux design', level: ProficiencyLevel.BEGINNER },
    { email: 'carol@community.local', skill: 'postgresql', level: ProficiencyLevel.ADVANCED },
    { email: 'carol@community.local', skill: 'docker', level: ProficiencyLevel.INTERMEDIATE },
  ];

  for (const entry of entries) {
    const member = members[entry.email];
    const skill = skills[entry.skill];
    await prisma.memberSkill.upsert({
      where: {
        memberId_skillId: {
          memberId: member.id,
          skillId: skill.id,
        },
      },
      update: {},
      create: {
        memberId: member.id,
        skillId: skill.id,
        level: entry.level,
      },
    });
  }
}

async function seedEndorsements(members, skills) {
  const endorsements = [
    {
      endorserEmail: 'bob@community.local',
      receiverEmail: 'alice@community.local',
      skill: 'node.js',
    },
    {
      endorserEmail: 'alice@community.local',
      receiverEmail: 'bob@community.local',
      skill: 'react',
    },
    {
      endorserEmail: 'alice@community.local',
      receiverEmail: 'carol@community.local',
      skill: 'postgresql',
    },
  ];

  for (const item of endorsements) {
    const endorser = members[item.endorserEmail];
    const receiver = members[item.receiverEmail];
    const skill = skills[item.skill];

    await prisma.endorsement.upsert({
      where: {
        endorserId_receiverId_skillId: {
          endorserId: endorser.id,
          receiverId: receiver.id,
          skillId: skill.id,
        },
      },
      update: {},
      create: {
        endorserId: endorser.id,
        receiverId: receiver.id,
        skillId: skill.id,
      },
    });
  }
}

async function seedProjects(members, skills) {
  const existing = await prisma.project.findFirst({
    where: { title: 'Community Skills Portal' },
  });
  if (existing) {
    return existing;
  }

  const alice = members['alice@community.local'];
  const bob = members['bob@community.local'];
  const carol = members['carol@community.local'];

  const project = await prisma.project.create({
    data: {
      title: 'Community Skills Portal',
      description:
        'A collaborative platform for students to showcase skills, endorse peers, and form project teams.',
      status: ProjectStatus.ACTIVE,
      maxTeamSize: 5,
      startDate: new Date('2026-11-01'),
      targetEndDate: new Date('2027-02-01'),
      createdById: alice.id,
      createdByName: alice.fullName,
      createdByEmail: alice.email,
      requiredSkills: {
        create: [
          { skillId: skills['node.js'].id, minLevel: ProficiencyLevel.INTERMEDIATE },
          { skillId: skills['react'].id, minLevel: ProficiencyLevel.INTERMEDIATE },
          { skillId: skills['postgresql'].id, minLevel: ProficiencyLevel.BEGINNER },
        ],
      },
      team: {
        create: [
          {
            memberId: alice.id,
            projectRole: ProjectRole.LEAD,
            roleTitle: 'Backend Lead',
          },
          {
            memberId: bob.id,
            projectRole: ProjectRole.MEMBER,
            roleTitle: 'Frontend Developer',
          },
        ],
      },
      joinRequests: {
        create: [
          {
            memberId: carol.id,
            message: 'I would love to help with PostgreSQL schema optimization and analytics.',
            status: JoinRequestStatus.PENDING,
          },
        ],
      },
    },
  });

  return project;
}

async function seedInitialAudit(admin, project) {
  const count = await prisma.auditEntry.count();
  if (count > 0) {
    return;
  }

  await prisma.auditEntry.create({
    data: {
      actorId: admin.id,
      actorName: admin.fullName,
      actorEmail: admin.email,
      action: AuditAction.PROJECT_CREATED,
      targetType: 'PROJECT',
      targetId: project.id,
      targetLabel: project.title,
      projectId: project.id,
      note: 'Initial seed project created.',
    },
  });
}

async function main() {
  const defaultPassword = process.env.SEED_ADMIN_PASSWORD;
  if (
    !defaultPassword ||
    defaultPassword.length < 8 ||
    Buffer.byteLength(defaultPassword, 'utf8') > 72 ||
    !/[A-Za-z]/.test(defaultPassword) ||
    !/[0-9]/.test(defaultPassword)
  ) {
    throw new Error('SEED_ADMIN_PASSWORD must be at least 8 characters and include a letter and a number');
  }
  const passwordHash = await bcrypt.hash(defaultPassword, 10);

  const { members, admin } = await seedMembers(passwordHash);
  const skills = await seedSkills();
  await seedMemberSkills(members, skills);
  await seedEndorsements(members, skills);
  const project = await seedProjects(members, skills);
  await seedInitialAudit(admin, project);

  console.log('Database seeded successfully.');
}

main()
  .catch((error) => {
    console.error('Failed to seed database:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
