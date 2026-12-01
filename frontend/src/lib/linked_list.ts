export class ListNode<T> {
  prev: ListNode<T> | null = null;
  next: ListNode<T> | null = null;
  constructor(public value: T) {}
}

export class LinkedList<T> {
  head: ListNode<T> | null = null;
  tail: ListNode<T> | null = null;
  size = 0;

  static from<T>(items: T[]) {
    const list = new LinkedList<T>();
    for (const item of items) list.append(item);
    return list;
  }

  append(value: T) {
    const node = new ListNode(value);
    if (this.tail) {
      node.prev = this.tail;
      this.tail.next = node;
    } else this.head = node;
    this.tail = node;
    this.size += 1;
    return node;
  }

  insert_after(target: ListNode<T> | null, value: T) {
    if (!target) return this.append(value);
    const node = new ListNode(value);
    node.prev = target;
    node.next = target.next;
    if (target.next) target.next.prev = node;
    else this.tail = node;
    target.next = node;
    this.size += 1;
    return node;
  }

  remove(node: ListNode<T>) {
    if (node.prev) node.prev.next = node.next;
    else this.head = node.next;
    if (node.next) node.next.prev = node.prev;
    else this.tail = node.prev;
    node.prev = null;
    node.next = null;
    this.size -= 1;
  }

  move(node: ListNode<T>, direction: -1 | 1) {
    const other = direction === -1 ? node.prev : node.next;
    if (!other) return false;
    const [first, second] = direction === -1 ? [other, node] : [node, other];
    const before = first.prev;
    const after = second.next;
    second.prev = before;
    second.next = first;
    first.prev = second;
    first.next = after;
    if (before) before.next = second;
    else this.head = second;
    if (after) after.prev = first;
    else this.tail = first;
    return true;
  }

  find(predicate: (value: T) => boolean) {
    for (let node = this.head; node; node = node.next) if (predicate(node.value)) return node;
    return null;
  }

  to_array() {
    const items: T[] = [];
    for (let node = this.head; node; node = node.next) items.push(node.value);
    return items;
  }

  nodes() {
    const items: ListNode<T>[] = [];
    for (let node = this.head; node; node = node.next) items.push(node);
    return items;
  }
}
