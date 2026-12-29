# Benchmarks

No benchmarks exist yet. The reactive engine, compiler, and DOM renderer are placeholders, so any
numbers at this stage would be meaningless.

## Planned benchmarks

- Signal read/write throughput and effect propagation cost.
- Memo recomputation and equality short-circuiting.
- Direct DOM update micro-benchmarks: text node, attribute, class/style, list reconciliation.
- End-to-end startup and update timings for the example applications.

## TODO

- [ ] Choose a benchmark runner (not installed or configured yet).
- [ ] Add signal and scheduler benchmarks alongside `@tarsier/reactivity` (Phase 1).
- [ ] Add DOM update benchmarks alongside `@tarsier/runtime-dom` (Phase 1).
- [ ] Add a root script and CI job once benchmarks produce stable results.
