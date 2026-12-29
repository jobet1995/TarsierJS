// Project generator placeholder.
// TODO(Phase 3): copy and customise the selected template from
// `src/templates/<template>/` into `options.directory`.

/** Built-in project templates. */
export type ProjectTemplate = 'basic' | 'minimal' | 'router';

/** Options for `generateProject`. */
export interface ProjectGeneratorOptions {
  /** Package name for the generated project. */
  readonly name: string;
  /** Target directory for the generated project. */
  readonly directory: string;
  /** Template to scaffold. */
  readonly template: ProjectTemplate;
}

/**
 * Generates a new Tarsier.js project.
 *
 * @throws Error until the Phase 3 CLI is implemented.
 */
export function generateProject(options: ProjectGeneratorOptions): Promise<void> {
  void options;
  throw new Error('@tarsier/cli: project generation is not implemented yet.');
}
