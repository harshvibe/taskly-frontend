// Joins class names, skipping anything falsy: cn('a', cond && 'b') -> 'a b'
export const cn = (...parts) => parts.filter(Boolean).join(' ')
