// Public event binding types.

/** Handler invoked when a DOM event fires. */
export type DomEventHandler<TEvent extends Event = Event> = (event: TEvent) => void;

/** A listener, a list of listeners, or an empty value. */
export type EventListenerValue<TEvent extends Event = Event> =
  DomEventHandler<TEvent> | readonly DomEventHandler<TEvent>[] | null | undefined;
