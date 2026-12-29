# Benchmarks

No benchmark results are checked in yet. The reactive engine, compiler, and DOM renderer are
implemented, but no reproducible benchmark runner has been configured, so performance is documented
as a design property rather than a measured claim.

## Planned benchmarks

- Signal read/write throughput and effect propagation cost.
- Memo recomputation and equality short-circuiting.
- Direct DOM update micro-benchmarks: text node, attribute, class/style, list reconciliation.
- End-to-end startup and update timings for the example applications.

## TODO

- [ ] Choose a benchmark runner (not installed or configured yet).
- [ ] Add signal and scheduler benchmarks alongside `@jobet1995/reactivity`.
- [ ] Add DOM update benchmarks alongside `@jobet1995/runtime-dom`.
- [ ] Add a root script and CI job once benchmarks produce stable results.
