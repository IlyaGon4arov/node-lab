# Формат ADR (MADR)

## Правила

- Одне рішення на файл
- Назву файлу має бути утворено за шаблоном `[NNN]-[use]-[name].md`.
- Статуси: `proposed`, `accepted`, `rejected`, `deprecated`.

## Шаблон

```md
---
status: proposed
date: РРРР-ММ-ДД
---

# Коротка назва рішення

## Context and Problem Statement

Контекст і яке питання треба вирішити.

## Decision Drivers

- Що впливає на вибір.

## Considered Options

- Варіант 1
- Варіант 2

## Decision Outcome

Обрано "Варіант 1", бо <обґрунтування>.

### Consequences

- Добре, бо <перевага>.
- Погано, бо <недолік>.

### Confirmation [optional]

Як перевірити, що рішення дотримано.
```
