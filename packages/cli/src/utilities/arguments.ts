// Small argument parser used by CLI commands.

/** Configuration describing which flags a command accepts. */
export interface ArgumentParserConfig {
  /** Flags that consume a value, without leading dashes. */
  readonly valueFlags?: readonly string[];
  /** Boolean flags, without leading dashes. */
  readonly booleanFlags?: readonly string[];
  /** Short or alternate flag name to canonical name mapping. */
  readonly aliases?: Readonly<Record<string, string>>;
}

/** Parsed CLI arguments. */
export interface ParsedArguments {
  readonly positionals: readonly string[];
  readonly values: ReadonlyMap<string, string>;
  readonly booleans: ReadonlySet<string>;
}

/** Parses command arguments, rejecting unknown options with a clear error. */
export function parseArguments(
  args: readonly string[],
  config: ArgumentParserConfig = {},
): ParsedArguments {
  const valueFlags = new Set(config.valueFlags ?? []);
  const booleanFlags = new Set(config.booleanFlags ?? []);
  const aliases = config.aliases ?? {};
  const positionals: string[] = [];
  const values = new Map<string, string>();
  const booleans = new Set<string>();

  for (let index = 0; index < args.length; index += 1) {
    const argument = args[index];
    if (argument === undefined) continue;

    if (argument === '--') {
      for (let rest = index + 1; rest < args.length; rest += 1) {
        const positional = args[rest];
        if (positional !== undefined) positionals.push(positional);
      }
      break;
    }

    if (argument.startsWith('-') && argument !== '-') {
      let rawName: string;
      let inlineValue: string | undefined;
      if (argument.startsWith('--')) {
        const equalsIndex = argument.indexOf('=');
        if (equalsIndex >= 0) {
          rawName = argument.slice(2, equalsIndex);
          inlineValue = argument.slice(equalsIndex + 1);
        } else {
          rawName = argument.slice(2);
        }
      } else {
        const equalsIndex = argument.indexOf('=');
        if (equalsIndex >= 0) {
          rawName = argument.slice(1, equalsIndex);
          inlineValue = argument.slice(equalsIndex + 1);
        } else {
          rawName = argument.slice(1);
        }
      }
      const name = aliases[rawName] ?? rawName;
      if (booleanFlags.has(name)) {
        if (inlineValue !== undefined) {
          booleans.add(name);
          if (inlineValue === 'false' || inlineValue === '0') booleans.delete(name);
        } else {
          booleans.add(name);
        }
        continue;
      }
      if (valueFlags.has(name)) {
        if (inlineValue !== undefined) {
          values.set(name, inlineValue);
          continue;
        }
        const next = args[index + 1];
        if (next === undefined || (next.startsWith('-') && next.length > 1)) {
          throw new Error(`Option "--${name}" requires a value.`);
        }
        values.set(name, next);
        index += 1;
        continue;
      }
      throw new Error(`Unknown option "${argument}".`);
    }

    positionals.push(argument);
  }

  return { positionals, values, booleans };
}

/** Parses a port number option. */
export function parsePort(value: string | undefined): number | undefined {
  if (value === undefined) return undefined;
  if (!/^\d+$/.test(value)) {
    throw new Error(`Invalid port "${value}": expected an integer between 1 and 65535.`);
  }
  const port = Number(value);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error(`Invalid port "${value}": expected an integer between 1 and 65535.`);
  }
  return port;
}
