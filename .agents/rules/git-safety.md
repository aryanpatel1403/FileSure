---
trigger: model_decision
description: Git branch naming, Conventional Commits, and safety guardrails. Load before creating branches, committing, or running git operations.
---

# FileSure CIN Checker — Git Safety Rules

## 1. Branch Policy
- Use feature branches for non-trivial work: `feat/<scope>-<short-desc>`, `fix/<scope>-<short-desc>`, `docs/<short-desc>`, `test/<short-desc>`.
- Avoid committing directly to `main` once CI/release branches are active.

## 2. Commit Message Format (Conventional Commits)
```text
type(scope): short imperative description
```
- **Types:** `feat`, `fix`, `refactor`, `test`, `docs`, `chore`, `perf`, `style`, `ci`
- **Scopes:** `cin-engine`, `ui`, `worker`, `store`, `export`, `e2e`, `docs`, `deps`, `ci`, `ai`

Example: `feat(cin-engine): validate all 47 MCA RoC codes and report badRanges`

## 3. Protected Operations (Require Explicit Approval)
- `git push --force` / `--force-with-lease` → **DENY without approval**
- `git reset --hard` → **ASK first**
- `git rebase` on shared branch → **ASK first**

## 4. Pre-Commit Gate
Confirm before committing:
1. `npm run typecheck` passes (0 errors)
2. `npm run lint` passes (0 warnings)
3. `npm run test` passes (all unit + property suites)
4. `npm run build` passes when touching UI, config, or exports
