---
page: loans
---

# Extend a loan

A member wants to keep an overdue book longer. This must never break: every further day costs the member a
fee (source: user). Start signed in as the test member, on the freshly loaded page.

## Setup and reset

- **Needs:** an overdue loan that was not extended yet. The test member has one every morning (source: user).
- **Reset:** nobody can take an extension back, but the test system is reset every night. So the workflow can
  run once a day (source: user).

## Steps

1. Load the page. It is called "My loans", and the table "Current loans" shows the member's loans (source:
   visible UI).
2. Find the overdue loan in the table "Current loans" (route: heading level 2, then table navigation down the
   "Due" column). On each row the person can tell the due date, whether the loan is overdue and which
   book it is (source: user).
3. Activate "Extend" in that row (route: table navigation along the row; Tab route: next control, from the
   field "Search my loans" on). "Extended until" with the date two weeks from today appears in the row, and the
   person can tell which book it belongs to (source: spec "Loans", section 2). Nobody must miss it: it is the
   only confirmation. The person goes on at the same row, not back at the top of the page (source: user).
4. Reload the page. The loan's "Due" cell shows the new date, and the loan is no longer overdue (source: spec
   "Loans", section 2).

## Pass criteria

- The member can tell which loan is overdue, extends it, and learns the new date without searching for it.
- The new date is still there after a reload, and no other loan has changed.
- Keyboard and screen reader: the member reaches the table in a few moves, does the whole task with the keyboard
  alone, and stays in the table after extending.
