import * as CollapsiblePrimitive from "@radix-ui/react-collapsible";

/**
 * Thin wrapper around the Radix Collapsible primitives. Radix measures the
 * content and exposes it as `--radix-collapsible-content-height`, which the
 * `collapsible-down` / `collapsible-up` keyframes animate — giving the
 * experience panels the same smooth, measured open/close as the reference.
 */
const Collapsible = CollapsiblePrimitive.Root;

const CollapsibleTrigger = CollapsiblePrimitive.CollapsibleTrigger;

const CollapsibleContent = CollapsiblePrimitive.CollapsibleContent;

export { Collapsible, CollapsibleTrigger, CollapsibleContent };
