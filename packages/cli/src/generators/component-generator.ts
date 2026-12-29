// Component generator for `.trs` single-file components.
import path from 'node:path';
import { ensureDirectory, pathExists, writeTextFile } from '../utilities/file-system.js';

/** Options for `generateComponent`. */
export interface ComponentGeneratorOptions {
  /** Component name, expected in PascalCase. */
  readonly name: string;
  /** Directory that receives the generated component file. */
  readonly directory: string;
  /** Overwrite an existing component file. Defaults to false. */
  readonly force?: boolean;
}

const PASCAL_CASE = /^[A-Z][A-Za-z0-9]*$/;

function kebabCase(name: string): string {
  return name
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1-$2')
    .toLowerCase();
}

function componentSource(name: string): string {
  const className = kebabCase(name);
  return `export interface ${name}Props {
  readonly label?: string;
}

export default function ${name}(props: ${name}Props) {
  return <div class="${className}">{props.label ?? '${name}'}</div>;
}

@style
.${className} {
  display: block;
}
`;
}

/**
 * Generates a new Tarsier.js `.trs` component with typed props.
 */
export async function generateComponent(options: ComponentGeneratorOptions): Promise<void> {
  const name = options.name.trim();
  if (!PASCAL_CASE.test(name)) {
    throw new Error(
      `Invalid component name "${options.name}": expected PascalCase (for example "Counter").`,
    );
  }
  if (options.directory.trim().length === 0) {
    throw new Error('Component output directory must not be empty.');
  }

  const directory = path.resolve(options.directory);
  const filePath = path.join(directory, `${name}.trs`);
  if (await pathExists(filePath)) {
    if (options.force !== true) {
      throw new Error(
        `Cannot generate component "${name}": "${filePath}" already exists. Use --force to overwrite.`,
      );
    }
  }

  await ensureDirectory(directory);
  await writeTextFile(filePath, componentSource(name));
}
