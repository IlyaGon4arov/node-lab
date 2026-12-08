# Формат ADR (MADR)

## Правила

- Одне рішення — один файл: `docs/adr/NNNN-назва.md`
- Назву файлу має бути утворено за шаблоном `[NNN]-[name].md`.
- Статуси: `proposed`, `accepted`, `rejected`, `deprecated`, `superseded by ADR-NNNN`.

## Шаблон

```md
---
status: proposed
date: РРРР-ММ-ДД
---

# Коротка назва рішення

## Context and Problem Statement

Яка ситуація і яке питання треба вирішити.

## Decision Drivers

- Що впливає на вибір.

## Considered Options

- Варіант 1
- Варіант 2

## Decision Outcome

Chosen option: "Варіант 1", because <обґрунтування>.

### Consequences

- Good, because <перевага>.
- Bad, because <недолік>.

### Confirmation

Як перевірити, що рішення дотримано.
```
