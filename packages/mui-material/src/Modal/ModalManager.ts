import ownerWindow from '@mui/utils/ownerWindow';
import ownerDocument from '@mui/utils/ownerDocument';
import getScrollbarSize from '@mui/utils/getScrollbarSize';

export interface ManagedModalProps {
  disableScrollLock?: boolean | undefined;
}

// Is a vertical scrollbar displayed?
function isOverflowing(container: Element): boolean {
  const doc = ownerDocument(container);

  if (container === doc.body || container === doc.documentElement) {
    return ownerWindow(container).innerWidth > doc.documentElement.clientWidth;
  }

  return container.scrollHeight > container.clientHeight;
}

export function ariaHidden(element: Element, hide: boolean): void {
  if (hide) {
    element.setAttribute('aria-hidden', 'true');
  } else {
    element.removeAttribute('aria-hidden');
  }
}

function getPaddingRight(element: Element): number {
  return parseFloat(ownerWindow(element).getComputedStyle(element).paddingRight) || 0;
}

function isAriaHiddenForbiddenOnElement(element: Element): boolean {
  // The forbidden HTML tags are the ones from ARIA specification that
  // can be children of body and can't have aria-hidden attribute.
  // cf. https://www.w3.org/TR/html-aria/#docconformance
  const forbiddenTagNames = [
    'TEMPLATE',
    'SCRIPT',
    'STYLE',
    'LINK',
    'MAP',
    'META',
    'NOSCRIPT',
    'PICTURE',
    'COL',
    'COLGROUP',
    'PARAM',
    'SLOT',
    'SOURCE',
    'TRACK',
  ];
  const isForbiddenTagName = forbiddenTagNames.includes(element.tagName);
  const isInputHidden = element.tagName === 'INPUT' && element.getAttribute('type') === 'hidden';
  return isForbiddenTagName || isInputHidden;
}

// The chain of elements from `node` up to (but not including) `container`
// that should not be aria-hidden.
function getKeepChain(node: Element, container: Element): Set<Element> {
  const chain = new Set<Element>();
  let current: Element | null = node;

  while (current && current !== container) {
    chain.add(current);
    current = current.parentElement;
  }

  return current === container ? chain : new Set<Element>();
}

// Walk down from `parent` collecting everything that should be aria-hidden.
// An element on the keep chain is stepped through rather than hidden, so the
// modal's own ancestors stay readable while their other children get hidden.
function collectHiddenTargets(
  parent: Element,
  keep: Element,
  keepChain: Set<Element>,
  out: Set<Element>,
): void {
  [].forEach.call(parent.children, (element: Element) => {
    if (element === keep || isAriaHiddenForbiddenOnElement(element)) {
      return;
    }

    if (keepChain.has(element)) {
      collectHiddenTargets(element, keep, keepChain, out);
      return;
    }

    out.add(element);
  });
}

/**
 * Hides every element of the container from assistive technology except the
 * topmost modal and the ancestors it sits inside, and unhides what no longer
 * needs hiding. Elements that were already `aria-hidden` before the manager
 * touched them are left untouched.
 */
function syncAriaHidden(containerInfo: Container): void {
  const { container, modals } = containerInfo;
  const top = modals[modals.length - 1];
  const keep = top.modalRef;

  const next = new Set<Element>();
  collectHiddenTargets(container, keep, getKeepChain(keep, container), next);

  next.forEach((element) => {
    if (!containerInfo.hiddenSet.has(element) && element.getAttribute('aria-hidden') === 'true') {
      next.delete(element);
    }
  });

  // Hands the accessibility tree back to a parent dialog when a nested one closes.
  containerInfo.hiddenSet.forEach((element) => {
    if (!next.has(element)) {
      ariaHidden(element, false);
    }
  });
  next.forEach((element) => ariaHidden(element, true));

  if (keep) {
    ariaHidden(keep, false);
  }

  containerInfo.hiddenSet = next;
}

function getScrollContainer(container: HTMLElement): HTMLElement {
  if (container.parentNode instanceof DocumentFragment) {
    return ownerDocument(container).body;
  }

  // Support html overflow-y: scroll for scroll stability between pages
  // https://css-tricks.com/snippets/css/force-vertical-scrollbar/
  const parent = container.parentElement;
  return parent?.nodeName === 'HTML' &&
    ownerWindow(container).getComputedStyle(parent).overflowY === 'scroll'
    ? parent
    : container;
}

interface SharedStyles {
  count: number;
  restore: () => void;
}

// Apply the styles once and restore them when the last container releases them.
function acquireStyles<Key>(styles: Map<Key, SharedStyles>, key: Key, apply: () => () => void) {
  let entry = styles.get(key);
  if (!entry) {
    entry = { count: 0, restore: apply() };
    styles.set(key, entry);
  }
  entry.count += 1;

  return () => {
    entry.count -= 1;
    if (entry.count === 0) {
      styles.delete(key);
      entry.restore();
    }
  };
}

function addScrollbarPadding(element: HTMLElement | SVGElement, scrollbarSize: number) {
  const { paddingRight } = element.style;
  element.style.paddingRight = `${getPaddingRight(element) + scrollbarSize}px`;
  return () => {
    element.style.paddingRight = paddingRight;
  };
}

function padFixedElements(doc: Document, scrollbarSize: number) {
  const fixedElements = doc.querySelectorAll<HTMLElement | SVGElement>('.mui-fixed');
  const restore = Array.from(fixedElements, (element) =>
    addScrollbarPadding(element, scrollbarSize),
  );
  return () => restore.forEach((reset) => reset());
}

function lockScroll(scrollContainer: HTMLElement, fixedPaddings: Map<Document, SharedStyles>) {
  const { style } = scrollContainer;
  const { overflow, overflowX, overflowY } = style;
  let restorePadding: (() => void) | undefined;
  let restoreFixedPadding: (() => void) | undefined;

  if (isOverflowing(scrollContainer)) {
    // Measure the scrollbar before hiding it.
    const scrollbarSize = getScrollbarSize(ownerWindow(scrollContainer));
    restorePadding = addScrollbarPadding(scrollContainer, scrollbarSize);

    // A hidden scrollbar can share existing padding, but must not start a zero-width lock.
    const doc = ownerDocument(scrollContainer);
    if (scrollbarSize > 0 || fixedPaddings.has(doc)) {
      restoreFixedPadding = acquireStyles(fixedPaddings, doc, () =>
        padFixedElements(doc, scrollbarSize),
      );
    }
  }

  // Block scrolling even without a scrollbar. A mobile keyboard can shrink the viewport.
  style.overflow = 'hidden';

  return () => {
    style.overflow = overflow;
    style.overflowX = overflowX;
    style.overflowY = overflowY;
    restorePadding?.();
    restoreFixedPadding?.();
  };
}

interface Modal {
  mount: Element;
  modalRef: Element;
}

interface Container {
  container: HTMLElement;
  hiddenSet: Set<Element>;
  modals: Modal[];
  restore: null | (() => void);
}

/**
 * @ignore - do not document.
 *
 * Proper state management for containers and the modals in those containers.
 * Simplified, but inspired by react-overlay's ModalManager class.
 * Used by the Modal to ensure proper styling of containers.
 */
export class ModalManager {
  private containers: Container[] = [];

  private modals: Modal[] = [];

  // Different portal containers can lock the same element, for example in a shadow root.
  private scrollLocks = new Map<HTMLElement, SharedStyles>();

  // All scroll containers in a document share the padding of its .mui-fixed elements.
  private fixedPaddings = new Map<Document, SharedStyles>();

  add(modal: Modal, container: HTMLElement): number {
    let modalIndex = this.modals.indexOf(modal);
    if (modalIndex !== -1) {
      return modalIndex;
    }

    modalIndex = this.modals.length;
    this.modals.push(modal);

    // If the modal we are adding is already in the DOM.
    if (modal.modalRef) {
      ariaHidden(modal.modalRef, false);
    }

    const containerIndex = this.containers.findIndex((item) => item.container === container);

    if (containerIndex !== -1) {
      this.containers[containerIndex].modals.push(modal);
      syncAriaHidden(this.containers[containerIndex]);
      return modalIndex;
    }

    const containerInfo: Container = {
      modals: [modal],
      container,
      restore: null,
      hiddenSet: new Set(),
    };
    this.containers.push(containerInfo);
    syncAriaHidden(containerInfo);

    return modalIndex;
  }

  mount(modal: Modal, props: ManagedModalProps): void {
    const containerIndex = this.containers.findIndex((item) => item.modals.includes(modal));
    const containerInfo = this.containers[containerIndex];

    if (containerInfo.restore) {
      return;
    }

    // The first modal decides the lock for this container until the last modal closes.
    if (props.disableScrollLock) {
      containerInfo.restore = () => {};
      return;
    }

    const scrollContainer = getScrollContainer(containerInfo.container);
    containerInfo.restore = acquireStyles(this.scrollLocks, scrollContainer, () =>
      lockScroll(scrollContainer, this.fixedPaddings),
    );
  }

  remove(modal: Modal, ariaHiddenState = true): number {
    const modalIndex = this.modals.indexOf(modal);

    if (modalIndex === -1) {
      return modalIndex;
    }

    const containerIndex = this.containers.findIndex((item) => item.modals.includes(modal));
    const containerInfo = this.containers[containerIndex];

    containerInfo.modals.splice(containerInfo.modals.indexOf(modal), 1);
    this.modals.splice(modalIndex, 1);

    // If that was the last modal in a container, clean up the container.
    if (containerInfo.modals.length === 0) {
      // The modal might be closed before it had the chance to be mounted in the DOM.
      if (containerInfo.restore) {
        containerInfo.restore();
      }

      if (modal.modalRef) {
        // In case the modal wasn't in the DOM yet.
        ariaHidden(modal.modalRef, ariaHiddenState);
      }

      containerInfo.hiddenSet.forEach((element) => ariaHidden(element, false));
      containerInfo.hiddenSet.clear();
      this.containers.splice(containerIndex, 1);
    } else {
      syncAriaHidden(containerInfo);

      if (modal.modalRef) {
        ariaHidden(modal.modalRef, ariaHiddenState);
      }
    }

    return modalIndex;
  }

  isTopModal(modal: Modal): boolean {
    return this.modals.length > 0 && this.modals[this.modals.length - 1] === modal;
  }
}
