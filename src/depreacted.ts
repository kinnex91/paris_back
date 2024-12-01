function deprecated(
    target: any,
    propertyKey: string,
    descriptor: PropertyDescriptor
  ) {
    const originalMethod = descriptor.value;
    descriptor.value = function (...args: any[]) {
      console.warn(`⚠️ La méthode ${propertyKey} est dépréciée.`);
      return originalMethod.apply(this, args);
    };
  }