---
title: Fine-grained reactivity without a virtual DOM
description: How Tarsier.js plans to update only the DOM nodes affected by state changes.
date: 2026-12-29
author: jobet
tags:
  - reactivity
  - architecture
draft: true
---

# Fine-grained reactivity without a virtual DOM

Tarsier.js is designed around fine-grained reactivity and direct DOM rendering. Instead of diffing
a virtual DOM tree, each DOM binding is meant to subscribe to the exact reactive state it reads.

## Planned behaviour

1. A binding reads a signal and records the dependency.
2. The signal changes and schedules only the affected observers.
3. The affected DOM node updates in place; sibling nodes are untouched.

> Reactive primitives and the DOM renderer are Phase 1 placeholders today.
