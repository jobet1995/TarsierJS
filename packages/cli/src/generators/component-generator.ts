// Component generator placeholder.
// TODO(Phase 3): write a new `.trs` single-file component (or `.tsx`
// component) with typed props into `options.directory`.

/** Options for `generateComponent`. */
export interface ComponentGeneratorOptions {
  /** Component name, expected in PascalCase. */
  readonly name: string;
  /** Directory that receives the generated component file. */
  readonly directory: string;
}

/**
 * Generates a new Tarsier.js component file.
 *
 * @throws Error until the Phase 3 CLI is implemented.
 */
export function generateComponent(options: ComponentGeneratorOptions): Promise<void> {
  void options;
  throw new Error('@tarsier/cli: component generation is not implemented yet.');
}
