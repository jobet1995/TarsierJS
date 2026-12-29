// Component tree snapshots and registration registry for devtools panels.

/** A node in the inspected component tree. */
export interface ComponentTreeNode {
  readonly id: string;
  readonly name: string;
  readonly children: readonly ComponentTreeNode[];
}

/** Options accepted when registering a component with a registry. */
export interface ComponentRegistrationOptions {
  /** Stable id for the component node. A unique id is generated when omitted. */
  readonly id?: string;
  /** Parent component handle, id, or `null` to register a root component. */
  readonly parent?: ComponentNodeHandle | string | null;
  /** Alias for `parent` when a parent id is available. */
  readonly parentId?: string | null;
  /** Child components to register alongside this component. */
  readonly children?: readonly (string | NamedComponentOptions)[];
}

/** Handle returned when a component is registered. */
export interface ComponentNodeHandle {
  readonly id: string;
  readonly name: string;
  /** Registers a child component beneath this component. */
  addChild(
    name: string,
    options?: Omit<ComponentRegistrationOptions, 'parent' | 'parentId'>,
  ): ComponentNodeHandle;
  /** Alias for `addChild`. */
  registerChild(
    name: string,
    options?: Omit<ComponentRegistrationOptions, 'parent' | 'parentId'>,
  ): ComponentNodeHandle;
  /** Updates the component name. */
  update(options: { readonly name?: string }): void;
  /** Removes this component and its descendants from the registry. */
  unmount(): void;
  /** Alias for `unmount`. */
  dispose(): void;
}

/** Named options accepted by `registerComponent` and registries. */
export interface NamedComponentOptions extends ComponentRegistrationOptions {
  readonly name: string;
}

/** A component tree registry. */
export interface ComponentRegistry {
  register(
    name: string,
    options?: ComponentRegistrationOptions | ComponentNodeHandle | string | null,
  ): ComponentNodeHandle;
  register(options: NamedComponentOptions): ComponentNodeHandle;
  unregister(target: string | ComponentNodeHandle): void;
  getTree(): ComponentTreeNode | null;
  snapshot(): ComponentTreeNode | null;
  clear(): void;
  size(): number;
}

interface MutableComponentNode {
  readonly id: string;
  name: string;
  readonly childIds: string[];
}

function copyTree(nodes: ReadonlyMap<string, MutableComponentNode>, id: string): ComponentTreeNode {
  const node = nodes.get(id);
  if (node === undefined) {
    return { id, name: id, children: [] };
  }
  const children: ComponentTreeNode[] = [];
  for (const childId of node.childIds) {
    children.push(copyTree(nodes, childId));
  }
  return { id: node.id, name: node.name, children };
}

function createRegistry(): ComponentRegistry {
  const nodes = new Map<string, MutableComponentNode>();
  const roots: string[] = [];
  let counter = 0;

  const detach = (id: string): void => {
    const rootIndex = roots.indexOf(id);
    if (rootIndex >= 0) roots.splice(rootIndex, 1);
    for (const node of nodes.values()) {
      const childIndex = node.childIds.indexOf(id);
      if (childIndex >= 0) node.childIds.splice(childIndex, 1);
    }
  };

  const remove = (id: string): void => {
    const node = nodes.get(id);
    if (node === undefined) return;
    for (const childId of [...node.childIds]) {
      remove(childId);
    }
    detach(id);
    nodes.delete(id);
  };

  const createHandle = (id: string): ComponentNodeHandle => {
    const handle: ComponentNodeHandle = {
      get id(): string {
        return id;
      },
      get name(): string {
        return nodes.get(id)?.name ?? id;
      },
      addChild(name, options) {
        return register(name, { ...options, parent: handle });
      },
      registerChild(name, options) {
        return register(name, { ...options, parent: handle });
      },
      update(updateOptions) {
        const node = nodes.get(id);
        if (node === undefined) return;
        if (updateOptions.name !== undefined) node.name = updateOptions.name;
      },
      unmount() {
        remove(id);
      },
      dispose() {
        remove(id);
      },
    };
    return handle;
  };

  const register = (
    nameOrOptions: string | NamedComponentOptions,
    maybeOptions?: ComponentRegistrationOptions | ComponentNodeHandle | string | null,
  ): ComponentNodeHandle => {
    let options: ComponentRegistrationOptions & { readonly name?: string };
    if (typeof nameOrOptions === 'string') {
      let normalized: ComponentRegistrationOptions;
      if (typeof maybeOptions === 'string') {
        normalized = { parent: maybeOptions };
      } else if (
        maybeOptions !== undefined &&
        maybeOptions !== null &&
        typeof maybeOptions === 'object' &&
        'addChild' in maybeOptions &&
        'unmount' in maybeOptions
      ) {
        normalized = { parent: maybeOptions };
      } else {
        normalized = (maybeOptions as ComponentRegistrationOptions | undefined) ?? {};
      }
      options = { ...normalized, name: nameOrOptions };
    } else {
      options = nameOrOptions;
    }
    const name = options.name ?? 'Anonymous';
    counter += 1;
    const baseId = options.id ?? `component-${counter}`;
    const id = options.id !== undefined || !nodes.has(baseId) ? baseId : `${baseId}-${counter}`;

    let parentId: string | null = null;
    if (typeof options.parent === 'string') {
      parentId = options.parent;
    } else if (options.parent !== undefined && options.parent !== null) {
      parentId = options.parent.id;
    } else if (options.parentId !== undefined) {
      parentId = options.parentId;
    }

    const existing = nodes.get(id);
    if (existing !== undefined) {
      existing.name = name;
    } else {
      nodes.set(id, { id, name, childIds: [] });
    }

    if (parentId !== null && nodes.has(parentId)) {
      const parent = nodes.get(parentId);
      if (parent !== undefined && !parent.childIds.includes(id)) {
        parent.childIds.push(id);
      }
      const rootIndex = roots.indexOf(id);
      if (rootIndex >= 0) roots.splice(rootIndex, 1);
    } else if (!roots.includes(id)) {
      roots.push(id);
    }

    const handle = createHandle(id);
    if (options.children !== undefined) {
      for (const child of options.children) {
        if (typeof child === 'string') {
          register(child, { parent: handle });
        } else {
          register({ ...child, parent: handle });
        }
      }
    }
    return handle;
  };

  const getTree = (): ComponentTreeNode | null => {
    const activeRoots = roots.filter((id) => nodes.has(id));
    if (activeRoots.length === 0) return null;
    if (activeRoots.length === 1) {
      const rootId = activeRoots[0];
      if (rootId !== undefined) return copyTree(nodes, rootId);
    }
    return {
      id: 'root',
      name: 'Root',
      children: activeRoots.map((id) => copyTree(nodes, id)),
    };
  };

  const registry: ComponentRegistry = {
    register,
    unregister(target) {
      const id = typeof target === 'string' ? target : target.id;
      remove(id);
    },
    getTree,
    snapshot: getTree,
    clear() {
      nodes.clear();
      roots.length = 0;
    },
    size() {
      return nodes.size;
    },
  };
  return registry;
}

const defaultRegistry = createRegistry();

/** Creates an isolated component registry (useful for tests and custom inspectors). */
export function createComponentRegistry(): ComponentRegistry {
  return createRegistry();
}

/** Returns the process-wide component registry used by `getComponentTree`. */
export function getComponentRegistry(): ComponentRegistry {
  return defaultRegistry;
}

/**
 * Registers a component in the default registry and returns a lifecycle handle.
 */
export function registerComponent(
  name: string,
  options?: ComponentRegistrationOptions | ComponentNodeHandle | string | null,
): ComponentNodeHandle;
export function registerComponent(options: NamedComponentOptions): ComponentNodeHandle;
export function registerComponent(
  nameOrOptions: string | NamedComponentOptions,
  options?: ComponentRegistrationOptions | ComponentNodeHandle | string | null,
): ComponentNodeHandle {
  if (typeof nameOrOptions === 'string') {
    return defaultRegistry.register(nameOrOptions, options);
  }
  return defaultRegistry.register(nameOrOptions);
}

/** Unregisters a component (and its descendants) from the default registry. */
export function unregisterComponent(target: string | ComponentNodeHandle): void {
  defaultRegistry.unregister(target);
}

/**
 * Returns the current component tree, or `null` when nothing is registered.
 */
export function getComponentTree(registry?: ComponentRegistry): ComponentTreeNode | null {
  return (registry ?? defaultRegistry).getTree();
}

/** Clears every component from the default registry. */
export function clearComponentTree(): void {
  defaultRegistry.clear();
}

/** Alias for `clearComponentTree`. */
export function resetComponentTree(): void {
  clearComponentTree();
}
