<!-- Written by Euron Code after each task. It is rewritten automatically: put your own rules in
     another file in .euron/rules/. -->

# Learned in this project

- Tests: `cd /Users/suveshpandey/Developer/euron/open-source/sales-crm && npm run build 2>&1 | tail -3; echo "BUILD_EXIT=$?" && n…` works here (passed 1x, last 2026-12-18). Use it to verify changes.
- Tests: `cd /Users/suveshpandey/Developer/euron/open-source/sales-crm && npm run build 2>&1; echo "BUILD_EXIT=$?"; npm test 2>&1…` works here (passed 1x, last 2026-12-18). Use it to verify changes.
- Build: `npm run build --workspace backend 2>&1 | tail -1; npm run dev --workspace backend & sleep 4 curl -s localhost:4000/api/…` works here (passed 3x, last 2026-12-18). Use it to verify changes.
- Build: `cd /Users/suveshpandey/Developer/euron/open-source/sales-crm && npm run build 2>&1 | tail -12` works here (passed 1x, last 2026-12-18). Use it to verify changes.

## Security (Euron Code's quick scan, .euron/security/assessment.md)
- This code base has had: sql built from a string (SEC020). Use parameterised queries (placeholders + parameters), never f-strings, % or + in SQL. Do not add more; fix the existing ones when you touch those files.
