function getPriorityScore(source) {
  const map = {
    EMERGENCY: 5,
    PAID_PRIORITY: 4,
    FOLLOW_UP: 3,
    ONLINE: 2,
    WALK_IN: 1
  };
  return map[source] || 1;
}

export { getPriorityScore };
