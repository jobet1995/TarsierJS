// Internal runtime surface shared by @jobet1995/runtime-dom and
// @jobet1995/server-renderer. Not part of the documented public API.
export { Fragment } from '../jsx-runtime/fragment.js';
export {
  TARSIER_ELEMENT_TYPE,
  createElementDescriptor,
  createFragmentDescriptor,
  isFragmentType,
  isRuntimeElement,
} from './elements.js';
export type { RuntimeElement, RuntimeElementType } from './elements.js';
export {
  createComponentScope,
  getActiveComponentScope,
  getContextProviderInfo,
  readContextValue,
  registerContextProvider,
  registerMountHook,
  runWithComponentScope,
} from './component-context.js';
export type { ComponentScopeState, ContextProviderInfo } from './component-context.js';
