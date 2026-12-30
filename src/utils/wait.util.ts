const wait = <T extends number>(ms: T) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms));

export { wait };
