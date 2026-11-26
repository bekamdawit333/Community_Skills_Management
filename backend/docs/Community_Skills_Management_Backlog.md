# Product Backlog: Community Skills Management System

**Work plan for four members, divided by member**

| Field | Value |
| :--- | :--- |
| **Project** | Community Skills Management System |
| **Document** | Product Backlog |
| **Version** | 1.0 |
| **Date** | November 25, 2026 |
| **Based on** | Software Requirements Specification, version 1.0 |
| **Development team** | 4 members |
| **Duration** | 10 working days in two sprints of 5 days |
| **Prepared for** | The project development team |

## Contents

1. [About This Backlog](#1-about-this-backlog)
2. [Sprint Plan](#2-sprint-plan)
3. [Workload Summary](#3-workload-summary)
4. [Backlog by Member](#4-backlog-by-member)
5. [Hand-offs Between Members](#5-hand-offs-between-members)
6. [Shared Items](#6-shared-items)
7. [Milestones](#7-milestones)
8. [Definition of Done](#8-definition-of-done)

---

## 1. About This Backlog

### 1.1 Purpose

This backlog turns the requirements in the Software Requirements Specification, version 1.0, into work items and divides them between the members of the team. Each member has a work area that matches the work areas in section 9 of the specification, so that every requirement has an owner.

Each member can read their own section on its own. The sections after it show how the work fits together: the sprint plan, the hand-offs between members, the shared items, and the checks that tell the team when an item is done.

### 1.2 How to read it

| Column | Meaning |
| :--- | :--- |
| **Tick box** | Ticked when the item meets the definition of done in section 8. |
| **ID** | The item number. M2-05 is the fifth item of Member 2. Shared items are numbered T-01 and up. |
| **Item** | What to build, with a short description. |
| **Covers** | The requirements the item delivers. FR is a functional requirement, BR a business rule and NFR a non-functional requirement. "SRS 8.2" means the acceptance checks in section 8.2 of the specification. |
| **Pri** | Must items have to be delivered. Should items are delivered if time allows and are dropped first. |
| **Pts** | The size of the item. One point is about one and a half hours of focused work. |
| **Day** | The working day, from 1 to 10, by which the item should be finished. |
| **Needs** | Items, from the same member or another, that must be finished first. |

---

## 2. Sprint Plan

| Sprint | Days | Goal |
| :--- | :--- | :--- |
| **Sprint 1** | 1 to 5 | Accounts and sign-in work. Skills, profiles, projects and join requests can be created and listed. Sample records are loaded. |
| **Sprint 2** | 6 to 10 | The business rules are complete: status flow, team rules, join request decisions, endorsements, suggestions, reports, audit trail and member deletion. Checks have passed and the documents are written. |

Until sign-in and the role check are ready on day 3, every member tests their work with a fixed test member agreed at the kickoff. The first demonstration of the work takes place at the end of day 5.

---

## 3. Workload Summary

*Each total includes 6 points of shared items, which every member carries equally.*

| Member | Work area | Items | Must pts | Should pts | Team items | Total pts |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Member 1** | Access, Accounts and Audit Trail | 15 | 37 | 1 | 6 | 44 |
| **Member 2** | Profiles, Skills and Endorsements | 15 | 35 | 2 | 6 | 43 |
| **Member 3** | Projects and Teams | 16 | 35 | 3 | 6 | 44 |
| **Member 4** | Join Requests, Suggestions and Reports | 15 | 37 | 2 | 6 | 45 |

Member totals run from 43 to 45 points. If a member falls behind, the Should items are moved or dropped first, and the team decides together who can take over a Must item.

---

## 4. Backlog by Member

### 4.1 Member 1: Access, Accounts and Audit Trail

*Covers: FR-AC, FR-AU, rules BR-09, BR-11, BR-15 and BR-16*

**What you will learn.** Sign-in and sessions, protecting every operation by role, the life of an account, and keeping a permanent record of what people did.

#### Sprint 1, days 1 to 5

| Done | ID | Item | Covers | Pri | Pts | Day | Needs |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| [ ] | **M1-01** | **Member and session tables**<br>Design the member and session tables, including the system role and the sign-in lock details. | FR-AC-01, 02 | Must | 3 | 1 | None |
| [ ] | **M1-02** | **Registration**<br>Names and email addresses tidied, email unique ignoring capitals, password rules checked, new accounts start as Member. | FR-AC-01, 02 | Must | 3 | 2 | M1-01 |
| [ ] | **M1-03** | **Sign-in and sessions**<br>Sign in with email and password and receive a session that expires after a period of inactivity. | FR-AC-03 | Must | 3 | 3 | M1-02 |
| [ ] | **M1-04** | **Role and ownership check**<br>One check that every operation in the system calls before it acts. Hand it to the team as soon as it works. | FR-AC-09 | Must | 3 | 3 | M1-03 |
| [ ] | **M1-05** | **Sign-out and renewal**<br>Sign-out ends the session. An expiring session can be renewed for up to 7 days. | FR-AC-04, 05 | Must | 2 | 4 | M1-03 |
| [ ] | **M1-06** | **Lock after failed attempts**<br>Refuse sign-in for 15 minutes after 5 failed attempts on one account. | FR-AC-06 | Must | 2 | 4 | M1-03 |
| [ ] | **M1-07** | **Change password**<br>A member changes their own password by giving the current one. | FR-AC-07 | Must | 1 | 5 | M1-03 |
| [ ] | **M1-08** | **Audit entries**<br>Create the audit entry table and one shared way for every member to record an entry. Entries cannot be changed or removed. | FR-AU-01, 03, BR-15 | Must | 3 | 5 | M1-01 |

#### Sprint 2, days 6 to 10

| Done | ID | Item | Covers | Pri | Pts | Day | Needs |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| [ ] | **M1-09** | **Roles and account status**<br>An administrator changes system roles and deactivates or reactivates accounts. The last active administrator stays protected. | FR-AC-08, BR-09, 11 | Must | 3 | 6 | M1-04 |
| [ ] | **M1-10** | **Record locked accounts**<br>A locked account is recorded in the audit trail. | FR-AU-06 | Should | 1 | 7 | M1-06, M1-08 |
| [ ] | **M1-11** | **Delete a member**<br>An administrator deletes a member with a reason. Apply the refusals, the removals and the kept history set out in rule BR-16. | FR-AC-10, BR-16 | Must | 4 | 7 | M1-09, M1-08, M3-12 |
| [ ] | **M1-12** | **Audit entries for members**<br>Record role changes, account changes and member deletion. A deleted member's name and email stay on the entry. | FR-AU-01, 02, 07 | Must | 2 | 8 | M1-08, M1-11 |
| [ ] | **M1-13** | **Audit trail view**<br>An administrator filters by person, action, record and date range, with paging. A project lead sees the entries for their own project. | FR-AU-04, 05 | Must | 3 | 8 | M1-08 |
| [ ] | **M1-14** | **Acceptance checks**<br>Write and run the checks for registration, sign-in and the audit trail. | SRS 8.1, 8.7 | Must | 3 | 9 | None |
| [ ] | **M1-15** | **Operation descriptions**<br>Describe every operation built: its purpose, what it needs, its possible results and an example. | NFR-08 | Must | 2 | 9 | None |

---

### 4.2 Member 2: Profiles, Skills and Endorsements

*Covers: FR-MP, FR-SK, FR-EN, rules BR-01 and BR-14*

**What you will learn.** Linking members to skills with extra information, filtering and searching, uniqueness rules, and rules that follow a record when it changes.

#### Sprint 1, days 1 to 5

| Done | ID | Item | Covers | Pri | Pts | Day | Needs |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| [ ] | **M2-01** | **Skill tables**<br>Design the skill, member skill and endorsement tables, with ordered proficiency levels. | FR-SK-02, BR-01 | Must | 3 | 1 | None |
| [ ] | **M2-02** | **Unique skill names**<br>Skill names are unique ignoring capital letters and extra spaces. | FR-SK-02, BR-14 | Must | 2 | 2 | M2-01 |
| [ ] | **M2-03** | **Skill catalogue**<br>An administrator creates, renames and deactivates skills, each with a category. | FR-SK-01 | Must | 2 | 3 | M2-02, M1-04 |
| [ ] | **M2-04** | **Catalogue search**<br>Search the catalogue by part of a name or by category. | FR-SK-05 | Must | 2 | 3 | M2-01 |
| [ ] | **M2-05** | **Own profile**<br>View and edit own name, biography, department and year of study. | FR-MP-01 | Must | 2 | 4 | M1-04 |
| [ ] | **M2-06** | **Skills on a profile**<br>Add a skill with a level, change the level, or remove the skill. | FR-MP-02, 03 | Must | 3 | 4 | M2-03 |
| [ ] | **M2-07** | **Member list and profiles**<br>List members and open any member's profile. | FR-MP-04 | Must | 2 | 5 | M2-05 |

#### Sprint 2, days 6 to 10

| Done | ID | Item | Covers | Pri | Pts | Day | Needs |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| [ ] | **M2-08** | **Deleting and deactivating skills**<br>Delete an unused skill, refuse to delete a skill in use, and stop deactivated skills being added to profiles or projects. | FR-SK-03, 04 | Must | 3 | 6 | M2-06, M3-04 |
| [ ] | **M2-09** | **Member filter and search**<br>Filter members by skill and minimum level, and search by part of a name. | FR-MP-05 | Must | 3 | 6 | M2-07, M2-06 |
| [ ] | **M2-10** | **Paging and sorting**<br>Page the member list and sort it by name or date joined. | FR-MP-06 | Should | 2 | 7 | M2-07 |
| [ ] | **M2-11** | **Endorse a skill**<br>Endorse another member's skill, never your own, and only once for each skill and member. | FR-EN-01, 02, 03 | Must | 3 | 7 | M2-06 |
| [ ] | **M2-12** | **Withdraw and count**<br>Withdraw an endorsement, and show the number received for each skill on a profile. | FR-EN-04, 05 | Must | 3 | 8 | M2-11 |
| [ ] | **M2-13** | **Endorsements follow the skill**<br>When a member removes a skill, the endorsements given for it are removed too. | FR-EN-06 | Must | 2 | 8 | M2-11 |
| [ ] | **M2-14** | **Acceptance checks**<br>Write and run the checks for profiles, skills and endorsements. | SRS 8.2, 8.3 | Must | 3 | 9 | None |
| [ ] | **M2-15** | **Operation descriptions**<br>Describe every operation built: its purpose, what it needs, its possible results and an example. | NFR-08 | Must | 2 | 9 | None |

---

### 4.3 Member 3: Projects and Teams

*Covers: FR-PR, rules BR-03, BR-04, BR-05, BR-10, BR-12 and BR-13*

**What you will learn.** Doing two things together or not at all, controlling which changes of status are allowed, and protecting rules such as one lead for each project.

#### Sprint 1, days 1 to 5

| Done | ID | Item | Covers | Pri | Pts | Day | Needs |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| [ ] | **M3-01** | **Project and team tables**<br>Design the project, required skill and team membership tables, with a project role and one lead for each project. | FR-PR-01, 02, BR-04 | Must | 3 | 1 | None |
| [ ] | **M3-02** | **Create a project**<br>Create a project and make its creator the lead and first team member in one step. Record the creator and the date. | FR-PR-01, 02 | Must | 3 | 3 | M3-01 |
| [ ] | **M3-03** | **Edit a project**<br>Only the lead or an administrator can change a project. | FR-PR-03, BR-10 | Must | 2 | 4 | M3-02, M1-04 |
| [ ] | **M3-04** | **Required skills**<br>Add and remove required skills with a minimum level. Refuse changes on a Completed project. | FR-PR-04 | Must | 2 | 5 | M3-02, M2-03 |
| [ ] | **M3-05** | **Browse and search projects**<br>Search by status, part of a title and required skill. Sort by title, status, date created or team size, with paging. | FR-PR-09 | Must | 3 | 5 | M3-02 |

#### Sprint 2, days 6 to 10

| Done | ID | Item | Covers | Pri | Pts | Day | Needs |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| [ ] | **M3-06** | **Status flow**<br>Allow only Planned to Active, Active to Paused, Paused to Active and Active to Completed. Refuse everything else. | FR-PR-03, BR-05 | Must | 3 | 6 | M3-03 |
| [ ] | **M3-07** | **Team size rules**<br>Keep the team within the maximum size, and refuse a maximum below the current team. | FR-PR-01, BR-03 | Must | 2 | 6 | M3-02 |
| [ ] | **M3-08** | **Project list and page**<br>Show team size and open places in the list. The project page shows the lead, the team with role titles, the status and the required skills. | FR-PR-10, 11 | Must | 3 | 7 | M3-05 |
| [ ] | **M3-09** | **Remove a team member**<br>The lead removes a member and records a reason. The lead cannot be removed. | FR-PR-06, BR-12 | Must | 3 | 7 | M3-02, M3-07 |
| [ ] | **M3-10** | **Leave a project**<br>A team member who is not the lead can leave. | FR-PR-07, BR-12 | Must | 1 | 7 | M3-09 |
| [ ] | **M3-11** | **Role titles**<br>The lead gives each team member a role title of up to 40 characters. | FR-PR-05 | Should | 1 | 7 | M3-02 |
| [ ] | **M3-12** | **Hand over leadership**<br>The lead or an administrator hands leadership to another team member. The former lead stays as a Member. | FR-PR-08 | Must | 3 | 7 | M3-09 |
| [ ] | **M3-13** | **Delete a project**<br>An administrator deletes a project only when rule BR-13 allows it. | FR-PR-12, BR-13 | Should | 2 | 8 | M3-02 |
| [ ] | **M3-14** | **Audit entries for projects**<br>Record project creation, status changes, deletion, team changes and handovers. | FR-AU-01 | Must | 2 | 8 | M1-08 |
| [ ] | **M3-15** | **Acceptance checks**<br>Write and run the checks for projects and teams. | SRS 8.4 | Must | 3 | 9 | None |
| [ ] | **M3-16** | **Operation descriptions**<br>Describe every operation built: its purpose, what it needs, its possible results and an example. | NFR-08 | Must | 2 | 9 | None |

---

### 4.4 Member 4: Join Requests, Suggestions and Reports

*Covers: FR-JR, FR-TS, FR-GR, rules BR-02, BR-06, BR-07 and BR-08*

**What you will learn.** Workflows with decisions, ranking with a scoring rule, and reports built from totals across many records.

#### Sprint 1, days 1 to 5

| Done | ID | Item | Covers | Pri | Pts | Day | Needs |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| [ ] | **M4-01** | **Join request table**<br>Design the join request table with its four statuses. | FR-JR-02 | Must | 2 | 2 | M3-01 |
| [ ] | **M4-02** | **Sample records**<br>Prepare at least 20 members, 15 skills and 6 projects that show every workflow. | NFR-09 | Must | 3 | 4 | M1-02, M2-03, M3-02 |
| [ ] | **M4-03** | **Send a request**<br>Request to join a Planned or Active project. Refuse a second pending request and a project the member already belongs to. | FR-JR-01, 06 | Must | 3 | 4 | M4-01, M3-02 |
| [ ] | **M4-04** | **Withdraw a request**<br>A member withdraws their own pending request. | FR-JR-04 | Must | 1 | 4 | M4-03 |
| [ ] | **M4-05** | **Approve or reject**<br>The lead or an administrator decides. Record who and when, allow a rejection note, and apply the 7-day wait after a rejection. | FR-JR-03, 07, BR-08 | Must | 4 | 5 | M4-03, M3-03 |

#### Sprint 2, days 6 to 10

| Done | ID | Item | Covers | Pri | Pts | Day | Needs |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| [ ] | **M4-06** | **Approval places the member**<br>Approval adds the member to the team in the same step. Refuse it when the team is full. | FR-JR-05 | Must | 4 | 6 | M4-05, M3-07 |
| [ ] | **M4-07** | **Request history**<br>A member sees their own requests. A lead sees all requests for their projects. | FR-JR-08 | Must | 2 | 6 | M4-03 |
| [ ] | **M4-08** | **Suggestion score**<br>Score each member for a project using the points in rule BR-06. | FR-TS-02, BR-02, 06 | Must | 3 | 7 | M2-06, M2-11, M3-04 |
| [ ] | **M4-09** | **Audit entries for requests**<br>Record every decision on a join request. | FR-AU-01 | Must | 1 | 7 | M4-05, M1-08 |
| [ ] | **M4-10** | **Close requests on completion**<br>When a project becomes Completed, close its pending requests with a note. | FR-JR-09 | Should | 2 | 7 | M4-05, M3-06 |
| [ ] | **M4-11** | **Ranked suggestions**<br>List members from the highest score. Leave out team members and deactivated members, mark pending requests, and show matched and missing skills. | FR-TS-01, 03, 04 | Must | 3 | 8 | M4-08 |
| [ ] | **M4-12** | **Project gap report**<br>List the required skills that no team member meets. Available to the lead and administrators. | FR-GR-01, 03 | Must | 3 | 8 | M3-04, M2-06 |
| [ ] | **M4-13** | **Community shortage report**<br>Rank skills by shortage using rule BR-07, with a filter by category. | FR-GR-02, 03, 04, BR-07 | Must | 3 | 9 | M4-12 |
| [ ] | **M4-14** | **Acceptance checks**<br>Write and run the checks for join requests, suggestions and reports. | SRS 8.5, 8.6 | Must | 3 | 9 | None |
| [ ] | **M4-15** | **Operation descriptions**<br>Describe every operation built: its purpose, what it needs, its possible results and an example. | NFR-08 | Must | 2 | 9 | None |

---

## 5. Hand-offs Between Members

These are the points where one member waits for another. The member who owns the earlier item tells the others as soon as it is finished.

| Waiting item | Needs | From | Day |
| :--- | :--- | :--- | :--- |
| M4-01 Join request table | M3-01 Project and team tables | Member 3 | 1 |
| M4-02 Sample records | M1-02 Registration | Member 1 | 2 |
| M2-03 Skill catalogue | M1-04 Role and ownership check | Member 1 | 3 |
| M2-05 Own profile | M1-04 Role and ownership check | Member 1 | 3 |
| M3-03 Edit a project | M1-04 Role and ownership check | Member 1 | 3 |
| M4-02 Sample records | M2-03 Skill catalogue | Member 2 | 3 |
| M4-02 Sample records | M3-02 Create a project | Member 3 | 3 |
| M4-03 Send a request | M3-02 Create a project | Member 3 | 3 |
| M3-04 Required skills | M2-03 Skill catalogue | Member 2 | 3 |
| M4-05 Approve or reject | M3-03 Edit a project | Member 3 | 4 |
| M4-08 Suggestion score | M2-06 Skills on a profile | Member 2 | 4 |
| M4-12 Project gap report | M2-06 Skills on a profile | Member 2 | 4 |
| M2-08 Deleting and deactivating skills | M3-04 Required skills | Member 3 | 5 |
| M4-08 Suggestion score | M3-04 Required skills | Member 3 | 5 |
| M4-09 Audit entries for requests | M1-08 Audit entries | Member 1 | 5 |
| M3-14 Audit entries for projects | M1-08 Audit entries | Member 1 | 5 |
| M4-12 Project gap report | M3-04 Required skills | Member 3 | 5 |
| M4-06 Approval places the member | M3-07 Team size rules | Member 3 | 6 |
| M4-10 Close requests on completion | M3-06 Status flow | Member 3 | 6 |
| M1-11 Delete a member | M3-12 Hand over leadership | Member 3 | 7 |
| M4-08 Suggestion score | M2-11 Endorse a skill | Member 2 | 7 |

---

## 6. Shared Items

*Every member takes part in these. The points are counted for each member.*

| Done | ID | Item | Covers | Pri | Pts | Day | Needs |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| [ ] | **T-01** | **Kickoff**<br>Read the specification together. Agree on naming, the standard form of an error message, the fixed test member and how to share work. | | Must | 1 | 1 | None |
| [ ] | **T-02** | **Cross-review**<br>Each member reviews the finished work of the next member, and Member 1 reviews the last. Findings are written down and fixed. | | Must | 2 | 9 | None |
| [ ] | **T-03** | **Whole-team run-through**<br>Walk through the whole-team checks in section 9 of the specification from start to finish on the sample records. | | Must | 2 | 9 | None |
| [ ] | **T-04** | **Demo and hand-in**<br>Demonstrate the finished system, hand in the documents and record what the team would change next. | | Must | 1 | 10 | None |

---

## 7. Milestones

- [ ] **Day 1:** Every member has designed their tables, and the team has agreed on names and the error form.
- [ ] **Day 3:** Sign-in works and the role check is available to every member.
- [ ] **Day 5:** Sprint 1 review. Every member shows their core records being created and listed.
- [ ] **Day 8:** Every item marked Must is finished.
- [ ] **Day 9:** All acceptance checks in section 8 of the specification have been run, and the cross-review is finished.
- [ ] **Day 10:** Demonstration and hand-in.

---

## 8. Definition of Done

*An item is ticked only when all of the following are true.*

- [ ] The behavior matches every requirement the item covers.
- [ ] Roles and ownership are checked, and wrong or missing input is refused with a clear message.
- [ ] The acceptance checks in the specification that relate to the item pass.
- [ ] The operation is described: its purpose, what it needs, its possible results and an example.
- [ ] Another member has looked at the work and agrees it is finished.
