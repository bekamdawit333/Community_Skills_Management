# Software Requirements Specification: Community Skills Management System

**Keeping track of what members can do, and forming project teams from it**

| Field | Value |
| :--- | :--- |
| **Project** | Community Skills Management System |
| **Document** | Software Requirements Specification |
| **Version** | 1.0 |
| **Date** | November 23, 2026 |
| **Development team** | 4 members |
| **Prepared for** | The project development team |

## Contents

1. [Introduction](#1-introduction)
2. [Problem Statement and Objectives](#2-problem-statement-and-objectives)
3. [Users and Roles](#3-users-and-roles)
4. [Functional Requirements](#4-functional-requirements)
5. [Business Rules](#5-business-rules)
6. [Data Requirements](#6-data-requirements)
7. [Non-Functional Requirements](#7-non-functional-requirements)
8. [Acceptance Checklist](#8-acceptance-checklist)
9. [Work Areas and Delivery Checklist](#9-work-areas-and-delivery-checklist)
10. [Assumptions](#10-assumptions)

---

## 1. Introduction

### 1.1 Purpose

This document sets out the requirements for the Community Skills Management System, a system that keeps track of the skills held by the members of an informatics community and uses that information to form project teams.

It is written for the four-member team that will build the system. It also serves as the reference against which the finished work is reviewed and tested.

### 1.2 Scope

The system covers the following areas.

- Member accounts, sign-in and role-based access
- Member profiles and the skills each member holds, with proficiency levels
- A catalogue of skills maintained by administrators
- Projects, their required skills, their teams and the role each member plays in them
- Requests to join a project and the decisions made on them
- Skill endorsements between members
- Ranked team suggestions for a project
- Reports on skill gaps for a project and across the community
- A permanent audit trail of important actions

The following are outside the scope of this document.

- Screens or any visual interface. The system is checked through test requests only.
- Messaging or chat between members
- Email or phone notifications
- File or image uploads
- Payments of any kind

### 1.3 Definitions

| Term | Meaning |
| :--- | :--- |
| **Member** | A registered person in the community who has an account. |
| **System role** | The role an account holds across the whole system: Member or Administrator. |
| **Skill** | A named ability in the skill catalogue, such as data analysis or public speaking, placed in a category. |
| **Proficiency level** | How well a member says they know a skill: Beginner, Intermediate or Advanced. |
| **Project** | A piece of community work with a title, a status (Planned, Active, Paused or Completed), a team and a set of required skills. |
| **Project role** | The part a member plays in a project's team: Lead or Member. Every project has exactly one Lead. |
| **Project lead** | The team member who holds the Lead role. The member who creates a project starts as its lead, and leadership can be handed to another team member. |
| **Role title** | A short free description of what a team member does in a project, such as designer or tester. |
| **Team** | The members who have joined a project, including its lead. |
| **Required skill** | A skill a project needs, together with the minimum level a member must hold. |
| **Join request** | A member's request to become part of a project's team. |
| **Endorsement** | A statement by one member that another member really does hold a listed skill. |
| **Skill gap** | A required skill that no current team member holds at the required level. |
| **Audit entry** | A permanent record of one important action: who did it, what was done, to which record, and when. |

---

## 2. Problem Statement and Objectives

### 2.1 The problem

The community has members with a wide range of skills and a steady flow of projects that need them. At present, knowledge of who can do what is held informally. It sits in conversations, personal memory and scattered lists, and it is only as current as the last person who updated it.

This causes the following difficulties.

- Project leads cannot tell which members have the skills a project needs, so teams are formed from whoever happens to be known or available.
- Members join projects by asking in a chat or in person. No record is kept of who asked, who agreed, or why a request was turned down.
- Skills are declared by the members themselves. Nothing shows whether other members would vouch for them.
- Nobody can see which skills are missing from a project team, or which skills the community as a whole is short of.
- When a project changes hands or a member is removed, nothing records who made the change or why.

### 2.2 Objectives

The system is intended to meet the following objectives.

- Hold a single, current record of members, skills, projects and teams.
- Let a project lead see which members best match what a project needs.
- Make joining a project a traceable process with a clear decision.
- Give members a way to confirm each other's skills.
- Show where skills are missing, for one project and for the whole community.
- Keep a permanent record of important changes, so that decisions can be explained later.

---

## 3. Users and Roles

| Role | Description | Main permissions |
| :--- | :--- | :--- |
| **Visitor** | A person who has not signed in. | Can register and sign in. Nothing else. |
| **Member** | Any registered, active person in the community. | Maintains their own profile and skills. Creates projects. Sends join requests. Leaves projects they belong to. Endorses other members. Browses members, skills and projects. |
| **Project Lead** | The team member who holds the Lead role in a particular project. | Edits the project, its required skills and its status. Decides join requests. Sets role titles. Removes team members. Hands over leadership. Requests team suggestions, the project gap report and the project's audit entries. |
| **Administrator** | A member who looks after the community's records. | Manages the skill catalogue, accounts and system roles. Can change any project and decide any join request. Views the community skill report and the full audit trail. |

Project Lead is not a separate account type. It is the role a member holds inside each project they lead. A member may lead several projects while being an ordinary team member in others. Administrator is the only role held at system level beyond Member.

---

## 4. Functional Requirements

Priority shows whether a requirement must be delivered (Must) or should be delivered if time allows (Should).

### 4.1 Accounts and Access

| ID | Requirement | Priority |
| :--- | :--- | :--- |
| **FR-AC-01** | A visitor can register with a full name, email address and password. Every new account holds the Member role. | Must |
| **FR-AC-02** | Extra spaces are removed from names and email addresses, and email addresses are treated as the same when they differ only in capital letters. The email address must be unique. The password must have at least 8 characters and include a letter and a number. | Must |
| **FR-AC-03** | A registered, active member can sign in with email and password and receives a session that expires after a period of inactivity set by the administrator. | Must |
| **FR-AC-04** | A member can renew an expiring session for up to 7 days without entering the password again. | Should |
| **FR-AC-05** | A member can sign out, after which the ended session can no longer be used. | Must |
| **FR-AC-06** | After 5 consecutive failed sign-in attempts on one account, further attempts on that account are refused for 15 minutes. | Must |
| **FR-AC-07** | A member can change their own password by supplying the current password. | Must |
| **FR-AC-08** | An administrator can change a member's system role and can deactivate or reactivate an account, subject to rule BR-11. | Must |
| **FR-AC-09** | Every operation checks the role of the person making it and refuses it when the role does not permit it. | Must |

### 4.2 Member Profiles

| ID | Requirement | Priority |
| :--- | :--- | :--- |
| **FR-MP-01** | A member can view and edit their own profile: full name, short biography, department and year of study. | Must |
| **FR-MP-02** | A member can add a skill to their profile with a proficiency level of Beginner, Intermediate or Advanced. | Must |
| **FR-MP-03** | A member can change the level of a skill on their own profile, or remove the skill. | Must |
| **FR-MP-04** | Signed-in members can browse the member list and open any member's profile. | Must |
| **FR-MP-05** | The member list can be filtered by skill and by minimum level, and searched by any part of a name, ignoring capital letters. | Must |
| **FR-MP-06** | Lists are paged and can be sorted by name or by date joined. | Should |

### 4.3 Skill Catalogue

| ID | Requirement | Priority |
| :--- | :--- | :--- |
| **FR-SK-01** | An administrator can create a skill with a name and a category, and can rename or deactivate it. | Must |
| **FR-SK-02** | Skill names must be unique, ignoring capital letters and extra spaces. | Must |
| **FR-SK-03** | A skill that is not used on any profile or project can be deleted by an administrator. A skill that is used can only be deactivated, as set out in rule BR-13. | Must |
| **FR-SK-04** | A deactivated skill cannot be added to new profiles or projects but stays visible where it is already used. | Should |
| **FR-SK-05** | Signed-in members can search the catalogue by any part of a name, or by category. | Must |

### 4.4 Projects and Teams

| ID | Requirement | Priority |
| :--- | :--- | :--- |
| **FR-PR-01** | A member can create a project with a title, description, maximum team size, optional start date and target end date, and a set of required skills, each with a minimum level. The project starts as Planned. | Must |
| **FR-PR-02** | When a project is created, its creator becomes the project lead and the first team member in the same step. The creator and the date of creation are recorded and never change. | Must |
| **FR-PR-03** | A project lead can edit the project and change its status as allowed by rule BR-05. | Must |
| **FR-PR-04** | A project lead can add or remove required skills, except on a Completed project. | Must |
| **FR-PR-05** | A project lead can give each team member a role title of up to 40 characters. | Should |
| **FR-PR-06** | A project lead can remove a member from the team and must record a reason. The lead cannot be removed, as set out in rule BR-12. | Must |
| **FR-PR-07** | A team member who is not the lead can leave a project. | Must |
| **FR-PR-08** | A project lead can hand over leadership to another team member. The former lead stays on the team as a Member. | Must |
| **FR-PR-09** | Signed-in members can browse and search projects by status, any part of a title, and required skill. Lists can be sorted by title, status, date created or team size, and are paged. | Must |
| **FR-PR-10** | The project list shows, for every project, the number of team members and the number of open places. A project whose team is only its lead shows one member. | Must |
| **FR-PR-11** | A project's page shows its lead, team members with their role titles, open places, status and required skills. | Must |
| **FR-PR-12** | An administrator can delete a project only when rule BR-13 allows it. | Should |

### 4.5 Join Requests

| ID | Requirement | Priority |
| :--- | :--- | :--- |
| **FR-JR-01** | A member can send a request to join a Planned or Active project, with a short message. | Must |
| **FR-JR-02** | A request has one of four statuses: Pending, Approved, Rejected or Withdrawn. | Must |
| **FR-JR-03** | Only the project lead or an administrator can approve or reject a pending request. | Must |
| **FR-JR-04** | A member can withdraw their own pending request. | Must |
| **FR-JR-05** | Approving a request adds the member to the team in the same step. If the team is full, the approval is refused and the request stays pending. | Must |
| **FR-JR-06** | A member cannot hold more than one pending request for the same project and cannot request a project they already belong to. | Must |
| **FR-JR-07** | Each decision records who made it and when. A rejection can carry a short note. | Must |
| **FR-JR-08** | A member can view the history of their own requests. A project lead can view all requests for their projects. | Must |
| **FR-JR-09** | When a project becomes Completed, its pending requests are closed as Rejected with a note saying the project is complete. | Should |

### 4.6 Endorsements

| ID | Requirement | Priority |
| :--- | :--- | :--- |
| **FR-EN-01** | A member can endorse a skill listed on another member's profile. | Must |
| **FR-EN-02** | A member cannot endorse their own skills. | Must |
| **FR-EN-03** | A member can endorse a given skill of a given member only once. | Must |
| **FR-EN-04** | A member can withdraw an endorsement they gave. | Should |
| **FR-EN-05** | A profile shows, for each skill, the number of endorsements received. | Must |
| **FR-EN-06** | When a member removes a skill from their profile, the endorsements given for that skill are removed with it. | Must |

### 4.7 Team Suggestions

| ID | Requirement | Priority |
| :--- | :--- | :--- |
| **FR-TS-01** | A project lead can request a ranked list of members who suit a project. | Must |
| **FR-TS-02** | Each member receives a score based on the project's required skills, calculated as set out in rule BR-06. | Must |
| **FR-TS-03** | Members already on the team and deactivated members are left out. Members with a pending request for the project are marked as such. | Must |
| **FR-TS-04** | Each entry shows the required skills the member matches and the ones they lack. | Must |

### 4.8 Skill Gap Reports

| ID | Requirement | Priority |
| :--- | :--- | :--- |
| **FR-GR-01** | For any project, the system lists the required skills that no current team member holds at the required level. | Must |
| **FR-GR-02** | For the whole community, the system ranks skills by shortage, as defined in rule BR-07. | Must |
| **FR-GR-03** | The project report is available to the project lead and to administrators. The community report is available to administrators and project leads. | Must |
| **FR-GR-04** | Both reports can be filtered by skill category. | Should |

### 4.9 Audit Trail

| ID | Requirement | Priority |
| :--- | :--- | :--- |
| **FR-AU-01** | The system records an audit entry for each of these actions: a change of system role, the deactivation or reactivation of an account, a change to the skill catalogue, the creation, status change or deletion of a project, a member added to, removed from or leaving a team, a handover of leadership, and every decision on a join request. | Must |
| **FR-AU-02** | Each entry shows who acted, what was done, the record concerned, the date and time and, where one was given, the reason or note. | Must |
| **FR-AU-03** | No one can change or remove an audit entry. | Must |
| **FR-AU-04** | An administrator can view the audit trail, filter it by person, action, record and date range, and page through it with the newest entries first. | Must |
| **FR-AU-05** | A project lead can view the audit entries that concern their own project. | Should |
| **FR-AU-06** | An account locked after failed sign-in attempts is recorded in the audit trail. | Should |

---

## 5. Business Rules

| ID | Rule |
| :--- | :--- |
| **BR-01** | Proficiency levels are ordered. Beginner is lower than Intermediate, and Intermediate is lower than Advanced. |
| **BR-02** | A member meets a project's required skill when they hold that skill at or above the minimum level set for the project. |
| **BR-03** | The project lead counts as a team member. A team can never exceed the maximum size set for the project. The maximum size cannot be set below the current number of team members and must be at least 2. |
| **BR-04** | A member can appear on a project's team only once. Every project has exactly one lead, and the lead is always a member of the team. |
| **BR-05** | Project status can change only in these ways: Planned to Active, Active to Paused, Paused to Active, and Active to Completed. Every other change is refused, for administrators as well. Completed is final. Paused and Completed projects do not accept join requests. The team and required skills of a Completed project cannot be changed. |
| **BR-06** | Suggestion score for a member and a project: 10 points for each required skill the member meets, 4 points for each required skill held below the minimum level, and 1 point for each endorsement received on a required skill, up to 5 points per skill. Members are ranked from the highest score to the lowest. Equal scores are ordered by the earlier date joined. |
| **BR-07** | Skill shortage is the number of Planned and Active projects that require the skill, minus the number of active members who hold it at any level. Skills are listed from the largest shortage to the smallest. Skills with no shortage follow, in alphabetical order. |
| **BR-08** | A member whose join request was rejected may send a new request for the same project only after 7 days. |
| **BR-09** | A deactivated account cannot sign in, cannot be added to a team and does not appear in suggestions. Its records, including past decisions, endorsements and place on earlier teams, are kept. |
| **BR-10** | Only the lead of a project, or an administrator, can change that project or decide its join requests. |
| **BR-11** | The system must always have at least one active administrator. The last active administrator cannot be given the Member role or be deactivated. |
| **BR-12** | The lead of a project cannot leave the team or be removed from it. Leadership must first be handed to another team member. A project whose team is only its lead can be set to Paused or Completed, or deleted by an administrator under rule BR-13. |
| **BR-13** | A record that other records refer to cannot be deleted. Members are never deleted, only deactivated. A skill is deleted only when no profile or project uses it, and is otherwise deactivated. A project is retired by setting it to Paused or Completed. An administrator can delete a project only while its team is only its lead and it has no join requests. |
| **BR-14** | Names and email addresses are stored without extra spaces, and email addresses are stored in lower case. Skill names and email addresses are unique regardless of capital letters. |
| **BR-15** | Audit entries are permanent. They are kept when the account, skill or project they concern is deactivated or deleted. |

---

## 6. Data Requirements

The system keeps the following records.

| Record | Information held |
| :--- | :--- |
| **Member** | Full name, email address, protected password, system role (Member or Administrator), biography, department, year of study, active status, failed sign-in count, time until which sign-in is refused, date joined. |
| **Session** | The member, the time it started, the time it expires and, once signed out, the time it ended. |
| **Skill** | Name, category, active status. |
| **Member skill** | The member, the skill, the proficiency level and the date it was added. |
| **Project** | Title, description, status, maximum team size, optional start date and target end date, the creator, date created and date last changed. |
| **Required skill** | The project, the skill and the minimum level. |
| **Team membership** | The project, the member, the project role (Lead or Member), the role title and the date joined. When a member leaves or is removed, the date and the reason. |
| **Join request** | The project, the member, the message, the status, the date sent, and the decision maker, decision date and decision note once decided. |
| **Endorsement** | The member giving it, the member receiving it, the skill and the date given. |
| **Audit entry** | The person who acted, the action, the kind and identity of the record concerned, the reason or note, and the date and time. |

---

## 7. Non-Functional Requirements

| ID | Requirement |
| :--- | :--- |
| **NFR-01** | Passwords are stored only in protected form and are never shown or returned in any response. |
| **NFR-02** | Role and ownership are checked on every operation before any change is made. A refused operation returns a clear message that reveals no protected information. |
| **NFR-03** | All submitted information is checked for completeness, length and format. Error messages name the field and the problem. |
| **NFR-04** | Changes that belong together are saved together or not at all. |
| **NFR-05** | A list or search over up to 5,000 records returns within 2 seconds under normal use. |
| **NFR-06** | Lists return at most 50 entries at a time and state the total number available. |
| **NFR-07** | Every error is reported in one consistent form with a code, a message and, where relevant, the field concerned. |
| **NFR-08** | Every operation is described with its purpose, the information it needs, its possible results and an example, so that a person outside the team can use the system. |
| **NFR-09** | The team prepares sample records that are enough to demonstrate every workflow in this document. |
| **NFR-10** | Decisions that change the status of a request, claim or project record who made them and when. |
| **NFR-11** | Rules about what a record must contain, such as unique email addresses, valid statuses and a lead for every project, are kept where the information is held and not only in the program that uses it. |
| **NFR-12** | A team member who did not write the system can set it up from an empty start by following the written instructions. |

---

## 8. Acceptance Checklist

Each check is ticked once the behavior described has been demonstrated and has passed.

### 8.1 Registration and sign-in

- [ ] A new member can register, and the same email address cannot be registered a second time, even with different capital letters.
- [ ] A password shorter than 8 characters, or without both a letter and a number, is refused.
- [ ] Correct credentials give access. Wrong credentials do not.
- [ ] Five failed attempts on one account lock it for 15 minutes.
- [ ] After sign-out, the earlier session no longer works.
- [ ] A member who is not an administrator is refused every administrator action.
- [ ] The last active administrator cannot be given the Member role or be deactivated.

### 8.2 Profiles and skills

- [ ] An administrator can add a skill, and a second skill with the same name, in any capital letters or with extra spaces, is refused.
- [ ] A member can add, change and remove skills on their own profile, and cannot change another member's.
- [ ] A skill that is in use can be deactivated but not deleted. A skill that is not in use can be deleted.
- [ ] The member list can be filtered by skill and minimum level, and searched by part of a name.

### 8.3 Endorsements

- [ ] A member can endorse another member's skill once.
- [ ] Endorsing one's own skill is refused.
- [ ] A repeated endorsement of the same skill by the same member is refused.
- [ ] Withdrawing an endorsement lowers the count shown on the profile.
- [ ] Removing a skill from a profile removes the endorsements given for it.

### 8.4 Projects and teams

- [ ] Creating a project makes the creator its lead and first team member, and a project never exists without a lead.
- [ ] A status change that rule BR-05 does not allow is refused, including a change out of Completed.
- [ ] A team cannot grow past its maximum size, and the maximum cannot be set below the current team size.
- [ ] The lead can neither leave nor be removed. After leadership is handed over, the former lead can leave.
- [ ] A removal from the team is refused without a reason.
- [ ] A role title longer than 40 characters is refused.
- [ ] Only the lead or an administrator can change a project. Any other member is refused.
- [ ] The team and required skills of a Completed project cannot be changed.
- [ ] A project with other team members or any join requests cannot be deleted, and one with only its lead and no requests can be deleted by an administrator.
- [ ] The project list shows team size and open places, and a project with only its lead shows one member.
- [ ] Projects can be searched by part of a title and sorted by title, status, date created and team size.

### 8.5 Join requests

- [ ] A member can send a request to a Planned or Active project they do not belong to.
- [ ] A second pending request to the same project is refused.
- [ ] Only the project lead or an administrator can approve or reject. Any other member is refused.
- [ ] Approving a request puts the member on the team and records who decided and when.
- [ ] Approval is refused when the team is already full.
- [ ] A member can withdraw a pending request but not one that has been decided.
- [ ] A member whose request was rejected cannot send another for the same project within 7 days.
- [ ] Paused and Completed projects refuse new requests.
- [ ] Setting a project to Completed closes its pending requests with a note.

### 8.6 Team suggestions and reports

- [ ] A member who meets all required skills is ranked above one who meets only some.
- [ ] Members already on the team and deactivated members do not appear in the suggestions.
- [ ] Each suggestion lists matched and missing skills.
- [ ] The project gap report names exactly the required skills that no team member meets.
- [ ] The community report lists skills from the largest shortage to the smallest.
- [ ] A member who is not a project lead or administrator is refused both reports.

### 8.7 Audit trail

- [ ] Every action listed in requirement FR-AU-01 produces an entry showing who acted, what was done, the record concerned and the time.
- [ ] An audit entry cannot be changed or removed by anyone, including administrators.
- [ ] An administrator can filter the trail by person, action, record and date range.
- [ ] A project lead sees only the entries that concern their own project.
- [ ] A member who is neither an administrator nor a project lead is refused the trail.

---

## 9. Work Areas and Delivery Checklist

Each member is responsible for the area listed against their name. Items are ticked as they are completed.

### 9.1 Member 1: Access, Accounts and Audit Trail

*Covers: FR-AC, FR-AU, rules BR-09, BR-11 and BR-15*

- [ ] Registration, sign-in, sign-out and session renewal work as specified.
- [ ] Password rules, email handling and the 15-minute lock after 5 failed attempts are in place.
- [ ] Role checks are applied to every operation in the system.
- [ ] Administrators can change roles and deactivate or reactivate accounts, and the last administrator is protected.
- [ ] Every action listed in FR-AU-01 is recorded, and the trail can be viewed and filtered as specified.
- [ ] All checks in sections 8.1 and 8.7 pass.

### 9.2 Member 2: Profiles, Skills and Endorsements

*Covers: FR-MP, FR-SK, FR-EN, rules BR-01 and BR-14*

- [ ] Profile editing and the member list with filters, search and paging are complete.
- [ ] The skill catalogue, including deactivation, deletion and the duplicate-name rule, is complete.
- [ ] Endorsements follow every rule, including the ban on endorsing oneself and removal with the skill.
- [ ] All checks in sections 8.2 and 8.3 pass.

### 9.3 Member 3: Projects and Teams

*Covers: FR-PR, rules BR-03, BR-04, BR-05, BR-10, BR-12 and BR-13*

- [ ] Projects can be created, edited, searched, sorted and retired.
- [ ] Creating a project places the creator on the team as lead in the same step.
- [ ] Status changes follow rule BR-05 and refuse every other change.
- [ ] Role titles, removal, leaving and handover of leadership work as specified.
- [ ] The lead is always protected, and deletion follows rule BR-13.
- [ ] The project list shows team size and open places.
- [ ] All checks in section 8.4 pass.

### 9.4 Member 4: Join Requests, Suggestions and Reports

*Covers: FR-JR, FR-TS, FR-GR, rules BR-02, BR-06, BR-07 and BR-08*

- [ ] The join request flow works through all four statuses.
- [ ] Approval and team placement happen together or not at all.
- [ ] Pending requests are closed when a project is completed.
- [ ] Team suggestions are scored and ranked exactly as rule BR-06 describes.
- [ ] The project gap report and the community report are complete.
- [ ] Sample records are prepared: at least 20 members, 15 skills and 6 projects.
- [ ] The description of every operation is written and checked against the finished system.
- [ ] All checks in sections 8.5 and 8.6 pass.

### 9.5 Whole team

- [ ] Every requirement marked Must has been delivered.
- [ ] Every check in section 8 has been ticked.
- [ ] The documentation of all operations is complete and reviewed by someone outside the member who wrote it.
- [ ] The whole system has been demonstrated from registration through to the community report and the audit trail.

---

## 10. Assumptions

- The system serves one community. There is a single set of skills and projects for everyone.
- Members register themselves. The first administrator account is created when the system is set up.
- Proficiency levels are declared by the members and changed by them. Endorsements are the only outside confirmation.
- The score values in rule BR-06 are starting values and may be adjusted before delivery.
- Time limits and counts in this document, such as the 7-day wait in BR-08, are starting values that may be adjusted before delivery.
- The team designs and builds its own data store for the system. This document states what must be kept and which rules must hold, and leaves the design to the team.
