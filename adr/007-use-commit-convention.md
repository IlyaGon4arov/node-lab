---
status: accepted
date: 2026-12-16
---

# Використовувати Commit Convention

## Context and Problem Statement

Висунута вимогу до регулювання стилю написання коментарів комітів. Як регулювати правила?

## Decision Drivers

- Автоматичність
- Підтримка правил
- Можливість інтеграції у CI/CD процес

## Considered Options

- Сommitlint
- Свій regex-крипт

## Decision Outcome

Обрано "Сommitlint", бо це автоматична утиліта для перевірки комітів

### Consequences

- Добре, бо автоматизовано
- Добре, бо підтримка влаштованих правил
