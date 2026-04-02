const DEFAULT_PREFIX = "n";

export const generateNodeId = (prefix = DEFAULT_PREFIX): string => {
  const randomPart = Math.random().toString(36).slice(2, 10);
  return `${prefix}_${randomPart}`;
};
