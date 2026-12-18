// Keyboard helpers shared by the pages that also listen for digits and Enter.
// They exist because a window listener and a focused control both react to the
// same keystroke, which silently runs an action twice.

/** True when the key came from a field or a menu, which owns its own keys. */
export function fromField(event: KeyboardEvent): boolean {
  const target = event.target as HTMLElement | null
  return !!target && (/^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName) || target.isContentEditable)
}

/**
 * True when a focused button, link or summary would already turn Enter into a
 * click. Acting on Enter in the window listener too would advance two
 * questions, or bank a session twice, from one key press.
 */
export function fromPressable(event: KeyboardEvent): boolean {
  const target = event.target as HTMLElement | null
  return !!target && !!target.closest('button, a, [role="button"], summary')
}
