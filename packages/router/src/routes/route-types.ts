// Route definition, location, and matching types.
import type { AnyComponent } from '@tarsierjs/core';

/** Query parameters attached to a route location. */
export type QueryParams = Readonly<Record<string, string>>;

/** A string path or a structured location accepted by the router. */
export type RouteLocation =
  | string
  | {
      readonly path: string;
      readonly query?: QueryParams;
    };

/** A single route record. Nested routes are declared through `children`. */
export interface RouteRecord {
  /** Path pattern, for example `"/users/:id"`. */
  readonly path: string;
  /** Optional name used for programmatic navigation. */
  readonly name?: string;
  /** Component rendered when the route matches. */
  readonly component?: AnyComponent;
  /** Redirect target for routes that do not render a component. */
  readonly redirect?: string;
  /** Child routes matched relative to this route's path. */
  readonly children?: readonly RouteRecord[];
}

/** Result of matching a location against the route table. */
export interface RouteMatch {
  readonly route: RouteRecord;
  readonly path: string;
  readonly params: Readonly<Record<string, string>>;
  readonly query: QueryParams;
}
