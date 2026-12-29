// Public props types for headless UI primitives.
import type { ComponentChildren } from '@jobet1995/core';

/** Props for the headless `Dialog` primitive. */
export interface DialogProps {
  readonly open: boolean;
  readonly onOpenChange?: (open: boolean) => void;
  /** Id of the element labelling the dialog. */
  readonly labelledBy?: string;
  /** Id of the element describing the dialog. */
  readonly describedBy?: string;
  readonly children?: ComponentChildren;
}

/** Props for the headless `Menu` primitive. */
export interface MenuProps {
  readonly open: boolean;
  readonly onOpenChange?: (open: boolean) => void;
  readonly children?: ComponentChildren;
}

/** Props for the headless `Tabs` primitive. */
export interface TabsProps {
  readonly value: string;
  readonly onValueChange?: (value: string) => void;
  readonly children?: ComponentChildren;
}

/** Props for the headless `Tooltip` primitive. */
export interface TooltipProps {
  readonly content: ComponentChildren;
  readonly children?: ComponentChildren;
}

/** Props for the headless `Switch` primitive. */
export interface SwitchProps {
  readonly checked: boolean;
  readonly onCheckedChange?: (checked: boolean) => void;
  readonly disabled?: boolean;
  readonly labelledBy?: string;
}
