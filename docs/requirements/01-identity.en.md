# Identity & Membership

Who is who inside a Club and what each role may do.

## Requirements

- The system **MUST** bind one LINE group to one **Club** and scope all Sessions and Rank to it.
  The same person in two LINE groups holds two independent standings.
- The system **MUST** create a **Member** automatically the first time a LINE user interacts with
  the bot — no registration, **no verification of any kind**.
- Any Member **MUST** be able to create a Session (the Organizer name-and-phone gate from earlier
  drafts is dropped).
- Whoever creates a Session **MUST** become that Session's **Host**.
- Full edit rights **MUST** be tied to the Host of that specific Session — another Member **MUST
  NOT** edit a Session they did not create (beyond their own roster entries).
- The Host **MAY** promote a Member who has **already signed up** to **Admin** (co-manager) of
  that Session, and **MAY** revoke it — appointing/revoking Admins **MUST** be Host-only.
- An **Admin** **MUST** be able to run the Session operationally like the Host: edit the roster,
  tap "Start", confirm court count, set matchmaking conditions, enter scores, manage expenses,
  end the Session — but **MUST NOT** appoint/revoke other Admins, cancel the Session, or transfer
  Host (Host-reserved).
- On Session creation, the Host **MUST** automatically become the first Admin.
- Every Session **MUST** keep **≥ 1 Admin** at all times — the system **MUST** prevent removing
  the last one.
- A **Guest** **MUST NOT** be an Admin — Admins are signed-up Members with a LINE identity.
- The Host **MAY** withdraw their own roster entry (not play) while remaining Host with full
  rights.
- A **Guest** **MUST NOT** have any Rank and **MUST** appear only on the Scoreboard of the
  Session they played in.
- The system **SHOULD** fetch and display each Member's LINE display name and avatar.
- The system **MAY** support claiming a Guest into a Member later — *v2*.

## Roles and rights

| Role | LINE identity | Create Session | Edit Session | Club Rank |
|---|---|---|---|---|
| **Member** | yes | yes | own entries only | yes |
| **Admin** (per-Session) | yes (signed up) | yes | run the Session (not appoint/revoke Admin, cancel, transfer Host) | yes |
| **Host** (per-Session) | yes | — | everything on their own Session | yes |
| **Guest** | none | no | — | no |
