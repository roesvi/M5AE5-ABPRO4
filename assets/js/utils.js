export const formatearMoneda = valor => `$${valor.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ".")}`;
