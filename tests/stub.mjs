global.document = {
  createElement() {
    return {
      getContext() {
        return new Proxy(
          {},
          { get: (t, k) => (k === 'createRadialGradient' ? () => ({ addColorStop() {} }) : () => {}) },
        )
      },
    }
  },
}
