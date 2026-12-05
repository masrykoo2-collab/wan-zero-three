const classNames = new Proxy({} as Record<string, string>, {
  get: (_target, name: string | symbol) => typeof name === "string" ? name : undefined,
});

export default classNames;
